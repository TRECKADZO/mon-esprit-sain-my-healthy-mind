import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { consumeQuota } from '../../shared/requestQuota.ts';

const MAX_BODY_BYTES = 256 * 1024;
const MAX_EVENTS = 50;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Comparaison à temps constant : la signature ne doit pas être devinable caractère par caractère
function timingSafeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const enc = new TextEncoder();
  const left = enc.encode(a);
  const right = enc.encode(b);
  let diff = left.length ^ right.length;
  const len = Math.max(left.length, right.length);
  for (let i = 0; i < len; i += 1) {
    diff |= (left[i] || 0) ^ (right[i] || 0);
  }
  return diff === 0;
}

/**
 * Webhook RHIS entrant : appelé par le fournisseur RH, sans session utilisateur.
 * Authenticité vérifiée par le secret propre à l'intégration avant tout accès aux données.
 */
export default async function (req) {
  const startTime = Date.now();
  const base44 = createClientFromRequest(req);

  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const rawBody = await req.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return Response.json({ error: 'Payload too large' }, { status: 413 });
    }

    const signature = (req.headers.get('x-webhook-signature') || '').trim();
    const provider = (req.headers.get('x-hris-provider') || '').trim();

    // Réponse identique pour toutes les erreurs d'authenticité : pas d'énumération de fournisseurs
    if (!signature || !provider) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const integrations = await base44.asServiceRole.entities.HRISIntegration.list();
    const candidates = (integrations || []).filter(
      (i) => i.provider === provider && i.sync_enabled && i.is_active && i.webhook_secret,
    );
    const integration = candidates.find((i) => timingSafeEqual(signature, i.webhook_secret));

    if (!integration) {
      console.warn('HRIS webhook rejected', { provider });
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Limite de débit par intégration (protection contre le rejeu et l'emballement)
    const quota = await consumeQuota(base44, {
      key: `hris:${integration.id}`,
      action: 'hris_webhook',
      max: 120,
      windowMinutes: 60,
    });
    if (!quota.allowed) {
      return Response.json({ error: 'Too many requests' }, { status: 429 });
    }

    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return Response.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const events = Array.isArray(payload?.events) ? payload.events : [payload];
    if (events.length > MAX_EVENTS) {
      return Response.json({ error: 'Too many events' }, { status: 413 });
    }

    const syncStats = {
      new_employees: 0,
      updated_employees: 0,
      terminated_employees: 0,
    };

    for (const event of events) {
      await processHRISEvent(base44, integration, event, syncStats);
    }

    await base44.asServiceRole.entities.HRISIntegration.update(integration.id, {
      last_sync_date: new Date().toISOString(),
      last_sync_status: 'success',
      sync_stats: {
        total_synced:
          (integration.sync_stats?.total_synced || 0) +
          syncStats.new_employees +
          syncStats.updated_employees,
        new_employees: (integration.sync_stats?.new_employees || 0) + syncStats.new_employees,
        updated_employees: (integration.sync_stats?.updated_employees || 0) + syncStats.updated_employees,
        terminated_employees:
          (integration.sync_stats?.terminated_employees || 0) + syncStats.terminated_employees,
      },
    });

    await base44.asServiceRole.entities.HRISSyncLog.create({
      organization_id: integration.organization_id,
      integration_id: integration.id,
      sync_type: 'webhook',
      status: 'success',
      employees_synced:
        syncStats.new_employees + syncStats.updated_employees + syncStats.terminated_employees,
      new_employees: syncStats.new_employees,
      updated_employees: syncStats.updated_employees,
      terminated_employees: syncStats.terminated_employees,
      duration_ms: Date.now() - startTime,
      details: { events: events.length },
    });

    return Response.json({
      success: true,
      processed: events.length,
      stats: syncStats,
    });
  } catch (error) {
    console.error('HRIS webhook error:', error);
    return Response.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

async function processHRISEvent(base44, integration, event, stats) {
  const eventType = event?.type || event?.event_type;
  const employeeData = event?.employee || event?.data;

  if (!employeeData || typeof employeeData !== 'object') return;

  const email = typeof employeeData.email === 'string' ? employeeData.email.trim().toLowerCase() : '';
  if (!EMAIL_RE.test(email)) return;

  const members = await base44.asServiceRole.entities.OrganizationMember.list();
  const existingMember = members.find(
    (m) =>
      m.organization_id === integration.organization_id &&
      typeof m.user_email === 'string' &&
      m.user_email.toLowerCase() === email,
  );

  switch (eventType) {
    case 'employee.hired':
    case 'employee.created': {
      if (existingMember) break;

      const newMember = await base44.asServiceRole.entities.OrganizationMember.create({
        organization_id: integration.organization_id,
        user_email: email,
        user_name:
          employeeData.name || `${employeeData.first_name || ''} ${employeeData.last_name || ''}`.trim() || email,
        department: employeeData.department,
        job_title: employeeData.job_title || employeeData.title,
        joined_date: employeeData.start_date || new Date().toISOString(),
        status: 'active',
      });

      const onboardings = await base44.asServiceRole.entities.EmployeeOnboarding.list();
      const hasOnboarding = onboardings.find(
        (o) =>
          o.organization_id === integration.organization_id &&
          typeof o.user_email === 'string' &&
          o.user_email.toLowerCase() === email,
      );

      if (!hasOnboarding) {
        await createDefaultOnboarding(base44, integration, newMember);
      }

      stats.new_employees += 1;
      break;
    }

    case 'employee.updated':
      if (existingMember) {
        await base44.asServiceRole.entities.OrganizationMember.update(existingMember.id, {
          user_name: employeeData.name || existingMember.user_name,
          department: employeeData.department || existingMember.department,
          job_title: employeeData.job_title || employeeData.title || existingMember.job_title,
        });
        stats.updated_employees += 1;
      }
      break;

    case 'employee.terminated':
    case 'employee.deleted':
      if (existingMember) {
        await base44.asServiceRole.entities.OrganizationMember.update(existingMember.id, {
          status: 'left',
        });
        stats.terminated_employees += 1;
      }
      break;
  }
}

async function createDefaultOnboarding(base44, integration, member) {
  const defaultChecklist = [
    {
      id: '1',
      title: 'Compléter votre profil',
      description: 'Ajoutez vos informations personnelles',
      completed: false,
    },
    {
      id: '2',
      title: 'Passer votre première évaluation',
      description: 'Évaluez votre bien-être initial',
      completed: false,
    },
  ];

  const trainingModules = [
    {
      id: '1',
      title: 'Introduction au bien-être mental',
      description: "Comprendre l'importance de la santé mentale",
      duration: 15,
      completed: false,
      progress: 0,
    },
  ];

  await base44.asServiceRole.entities.EmployeeOnboarding.create({
    organization_id: integration.organization_id,
    user_email: member.user_email,
    user_name: member.user_name,
    department: member.department,
    start_date: member.joined_date,
    checklist_items: defaultChecklist,
    training_modules: trainingModules,
    welcome_message_sent: false,
    completion_percentage: 0,
    status: 'pending',
  });
}