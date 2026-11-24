import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { validateSafeUrl } from '../../shared/ssrfProtection.ts';
import { isAdminTwoFactorVerified, twoFactorRequiredResponse } from '../../shared/adminTwoFactor.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify webhook signature or admin authentication
    const webhookSignature = req.headers.get('x-webhook-signature');
    const webhookSecret = Deno.env.get('HRIS_WEBHOOK_SECRET');
    
    // First try webhook authentication
    let isValidWebhook = false;
    if (webhookSignature && webhookSecret) {
      const body = await req.text();
      const expectedSignature = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(webhookSecret + body)
      );
      const expectedHex = Array.from(new Uint8Array(expectedSignature))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
      isValidWebhook = webhookSignature === expectedHex;
    }
    
    // If not valid webhook, require admin authentication
    if (!isValidWebhook) {
      try {
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
          return Response.json({ error: 'Unauthorized: Admin access or valid webhook signature required' }, { status: 403 });
        }
        // Le second facteur est exigé côté serveur, pas seulement dans le navigateur
        if (!(await isAdminTwoFactorVerified(base44, user))) {
          return twoFactorRequiredResponse();
        }
      } catch (error) {
        return Response.json({ error: 'Unauthorized: Authentication required' }, { status: 401 });
      }
    }
    
    const { integration_id } = JSON.parse(await req.text());

    if (!integration_id) {
      return Response.json({ error: 'integration_id required' }, { status: 400 });
    }

    const startTime = Date.now();

    // Get integration
    const integration = await base44.asServiceRole.entities.HRISIntegration.filter({ 
      id: integration_id 
    }).then(results => results[0]);

    if (!integration) {
      return Response.json({ error: 'Integration not found' }, { status: 404 });
    }

    // Get API key from environment. Noms de secrets littéraux (déclarés côté plateforme) :
    // aucune construction dynamique de nom de variable d'environnement.
    const hrisApiKeys = {
      bamboohr: Deno.env.get('HRIS_BAMBOOHR_API_KEY'),
      workday: Deno.env.get('HRIS_WORKDAY_API_KEY'),
      adp: Deno.env.get('HRIS_ADP_API_KEY'),
      gusto: Deno.env.get('HRIS_GUSTO_API_KEY'),
      rippling: Deno.env.get('HRIS_RIPPLING_API_KEY'),
    };
    const apiKey = hrisApiKeys[integration.provider];
    
    if (!apiKey) {
      throw new Error(`API key not configured for ${integration.provider}`);
    }

    // Fetch employees from HRIS
    const employees = await fetchEmployeesFromHRIS(integration, apiKey);

    const syncStats = {
      new_employees: 0,
      updated_employees: 0,
      terminated_employees: 0
    };

    // Get existing members
    const members = await base44.asServiceRole.entities.OrganizationMember.list();
    const orgMembers = members.filter(m => m.organization_id === integration.organization_id);

    // Sync employees
    for (const emp of employees) {
      const existing = orgMembers.find(m => m.user_email === emp.email);

      if (!existing) {
        // Create new member
        await base44.asServiceRole.entities.OrganizationMember.create({
          organization_id: integration.organization_id,
          user_email: emp.email,
          user_name: emp.name,
          department: emp.department,
          job_title: emp.job_title,
          joined_date: emp.start_date || new Date().toISOString(),
          status: emp.status === 'active' ? 'active' : 'inactive'
        });
        syncStats.new_employees++;
      } else {
        // Update existing member
        await base44.asServiceRole.entities.OrganizationMember.update(existing.id, {
          user_name: emp.name,
          department: emp.department,
          job_title: emp.job_title,
          status: emp.status === 'active' ? 'active' : 'left'
        });
        syncStats.updated_employees++;
      }
    }

    // Update integration
    await base44.asServiceRole.entities.HRISIntegration.update(integration.id, {
      last_sync_date: new Date().toISOString(),
      last_sync_status: 'success',
      sync_stats: {
        total_synced: employees.length,
        new_employees: syncStats.new_employees,
        updated_employees: syncStats.updated_employees,
        terminated_employees: syncStats.terminated_employees
      }
    });

    // Create sync log
    await base44.asServiceRole.entities.HRISSyncLog.create({
      organization_id: integration.organization_id,
      integration_id: integration.id,
      sync_type: 'full',
      status: 'success',
      employees_synced: employees.length,
      new_employees: syncStats.new_employees,
      updated_employees: syncStats.updated_employees,
      terminated_employees: syncStats.terminated_employees,
      duration_ms: Date.now() - startTime
    });

    return Response.json({ 
      success: true, 
      stats: syncStats 
    });

  } catch (error) {
    console.error('HRIS sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

const HRIS_ALLOWED_DOMAINS: Record<string, string[]> = {
  bamboohr: ["bamboohr.com"],
  workday: ["workday.com"],
  adp: ["adp.com"],
  gusto: ["gusto.com"],
  rippling: ["rippling.com"],
};

async function fetchEmployeesFromHRIS(integration, apiKey) {
  const { provider, api_endpoint } = integration;
  const headers = getHeadersForProvider(provider, apiKey);

  // SSRF protection: validate URL and enforce provider domain allowlist
  const allowedDomains = HRIS_ALLOWED_DOMAINS[provider] || [];
  validateSafeUrl(api_endpoint, allowedDomains);

  const response = await fetch(api_endpoint, { headers });
  
  if (!response.ok) {
    throw new Error(`HRIS API error: ${response.statusText}`);
  }

  const data = await response.json();
  return normalizeEmployeeData(provider, data);
}

function getHeadersForProvider(provider, apiKey) {
  const commonHeaders = { 'Content-Type': 'application/json' };

  switch (provider) {
    case 'bamboohr':
      return { ...commonHeaders, 'Authorization': `Basic ${btoa(apiKey + ':x')}` };
    case 'workday':
      return { ...commonHeaders, 'Authorization': `Bearer ${apiKey}` };
    case 'adp':
    case 'gusto':
    case 'rippling':
      return { ...commonHeaders, 'Authorization': `Bearer ${apiKey}` };
    default:
      return { ...commonHeaders, 'Authorization': `Bearer ${apiKey}` };
  }
}

function normalizeEmployeeData(provider, data) {
  let employees = [];

  switch (provider) {
    case 'bamboohr':
      employees = data.employees || [];
      return employees.map(e => ({
        email: e.workEmail,
        name: `${e.firstName} ${e.lastName}`,
        department: e.department,
        job_title: e.jobTitle,
        start_date: e.hireDate,
        status: e.employmentStatus === 'Active' ? 'active' : 'inactive'
      }));

    case 'workday':
      employees = data.workers || [];
      return employees.map(e => ({
        email: e.email,
        name: e.name,
        department: e.organizationData?.department,
        job_title: e.jobProfile?.title,
        start_date: e.hireDate,
        status: e.status === 'Active' ? 'active' : 'inactive'
      }));

    default:
      employees = data.employees || data.data || [];
      return employees.map(e => ({
        email: e.email || e.work_email,
        name: e.name || `${e.first_name} ${e.last_name}`,
        department: e.department,
        job_title: e.job_title || e.title,
        start_date: e.start_date || e.hire_date,
        status: e.status || 'active'
      }));
  }
}