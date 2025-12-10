import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const startTime = Date.now();

    // Get webhook signature for validation
    const signature = req.headers.get('x-webhook-signature');
    const provider = req.headers.get('x-hris-provider');
    
    const payload = await req.json();

    // Find matching integration
    const integrations = await base44.asServiceRole.entities.HRISIntegration.list();
    const integration = integrations.find(i => 
      i.provider === provider && i.sync_enabled && i.is_active
    );

    if (!integration) {
      return Response.json({ error: 'Integration not found' }, { status: 404 });
    }

    // Validate webhook signature
    if (signature !== integration.webhook_secret) {
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const syncStats = {
      new_employees: 0,
      updated_employees: 0,
      terminated_employees: 0
    };

    // Process webhook events
    const events = Array.isArray(payload.events) ? payload.events : [payload];
    
    for (const event of events) {
      await processHRISEvent(base44, integration, event, syncStats);
    }

    // Update integration
    await base44.asServiceRole.entities.HRISIntegration.update(integration.id, {
      last_sync_date: new Date().toISOString(),
      last_sync_status: 'success',
      sync_stats: {
        total_synced: (integration.sync_stats?.total_synced || 0) + syncStats.new_employees + syncStats.updated_employees,
        new_employees: (integration.sync_stats?.new_employees || 0) + syncStats.new_employees,
        updated_employees: (integration.sync_stats?.updated_employees || 0) + syncStats.updated_employees,
        terminated_employees: (integration.sync_stats?.terminated_employees || 0) + syncStats.terminated_employees
      }
    });

    // Create sync log
    await base44.asServiceRole.entities.HRISSyncLog.create({
      organization_id: integration.organization_id,
      integration_id: integration.id,
      sync_type: 'webhook',
      status: 'success',
      employees_synced: syncStats.new_employees + syncStats.updated_employees + syncStats.terminated_employees,
      new_employees: syncStats.new_employees,
      updated_employees: syncStats.updated_employees,
      terminated_employees: syncStats.terminated_employees,
      duration_ms: Date.now() - startTime,
      details: { events: events.length }
    });

    return Response.json({ 
      success: true, 
      processed: events.length,
      stats: syncStats
    });

  } catch (error) {
    console.error('HRIS webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function processHRISEvent(base44, integration, event, stats) {
  const eventType = event.type || event.event_type;
  const employeeData = event.employee || event.data;

  if (!employeeData) return;

  // Get existing members
  const members = await base44.asServiceRole.entities.OrganizationMember.list();
  const existingMember = members.find(m => 
    m.organization_id === integration.organization_id &&
    m.user_email === employeeData.email
  );

  switch (eventType) {
    case 'employee.hired':
    case 'employee.created':
      if (!existingMember) {
        // Create new member
        const newMember = await base44.asServiceRole.entities.OrganizationMember.create({
          organization_id: integration.organization_id,
          user_email: employeeData.email,
          user_name: employeeData.name || `${employeeData.first_name} ${employeeData.last_name}`,
          department: employeeData.department,
          job_title: employeeData.job_title || employeeData.title,
          joined_date: employeeData.start_date || new Date().toISOString(),
          status: 'active'
        });

        // Create onboarding
        const onboardings = await base44.asServiceRole.entities.EmployeeOnboarding.list();
        const hasOnboarding = onboardings.find(o => 
          o.organization_id === integration.organization_id && 
          o.user_email === employeeData.email
        );

        if (!hasOnboarding) {
          await createDefaultOnboarding(base44, integration, newMember);
        }

        stats.new_employees++;
      }
      break;

    case 'employee.updated':
      if (existingMember) {
        await base44.asServiceRole.entities.OrganizationMember.update(existingMember.id, {
          user_name: employeeData.name || existingMember.user_name,
          department: employeeData.department || existingMember.department,
          job_title: employeeData.job_title || employeeData.title || existingMember.job_title
        });
        stats.updated_employees++;
      }
      break;

    case 'employee.terminated':
    case 'employee.deleted':
      if (existingMember) {
        await base44.asServiceRole.entities.OrganizationMember.update(existingMember.id, {
          status: 'left'
        });
        stats.terminated_employees++;
      }
      break;
  }
}

async function createDefaultOnboarding(base44, integration, member) {
  const defaultChecklist = [
    {
      id: "1",
      title: "Compléter votre profil",
      description: "Ajoutez vos informations personnelles",
      completed: false
    },
    {
      id: "2",
      title: "Passer votre première évaluation",
      description: "Évaluez votre bien-être initial",
      completed: false
    }
  ];

  const trainingModules = [
    {
      id: "1",
      title: "Introduction au bien-être mental",
      description: "Comprendre l'importance de la santé mentale",
      duration: 15,
      completed: false,
      progress: 0
    }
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
    status: 'pending'
  });
}