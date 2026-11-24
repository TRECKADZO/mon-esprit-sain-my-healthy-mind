import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { validateSafeUrl } from '../../shared/ssrfProtection.ts';
import { isAdminTwoFactorVerified, twoFactorRequiredResponse } from '../../shared/adminTwoFactor.ts';

const SYSTEMS = {
  openelis: { testPath: "/ws/rest/v1/labtest?limit=1" },
  msupply: { testPath: "/api/v1/sync/outbound?limit=1" },
  pacs: { testPath: "/dicom-web/studies?limit=1" },
  sih_national: { testPath: "/fhir/Patient?_count=1" },
  dpi_national: { testPath: "/fhir/Patient?_count=1" },
  cnam_cmu: { testPath: "/api/eligibility/ping" },
  sante_civ: { testPath: "/api/health" }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    // Le second facteur est exigé côté serveur, pas seulement dans le navigateur
    if (!(await isAdminTwoFactorVerified(base44, user))) return twoFactorRequiredResponse();

    const body = await req.json();
    const { system_key } = body;

    if (!system_key || !SYSTEMS[system_key]) {
      return Response.json({ error: 'system_key invalide' }, { status: 400 });
    }

    const configs = await base44.asServiceRole.entities.HealthSystemIntegration.list();
    const config = configs.find((c) => c.system_key === system_key);

    if (!config || !config.base_url) {
      return Response.json({
        status: 'pending',
        message: 'Configuration manquante. Renseignez l\'URL de base et la clé API.'
      });
    }

    try {
      const result = await testConnection(config, system_key);
      await base44.asServiceRole.entities.HealthSystemIntegration.update(config.id, {
        status: 'connected',
        last_tested_at: result.testedAt,
        last_error: ''
      });
      return Response.json({
        status: 'connected',
        code: result.code,
        message: 'Connexion réussie'
      });
    } catch (err) {
      await base44.asServiceRole.entities.HealthSystemIntegration.update(config.id, {
        status: 'error',
        last_tested_at: new Date().toISOString(),
        last_error: String(err.message || err).slice(0, 500)
      });
      return Response.json({ status: 'error', message: String(err.message || err) });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function testConnection(config, systemKey) {
  const sys = SYSTEMS[systemKey];
  const baseUrl = config.base_url.replace(/\/+$/, '');
  let url = baseUrl + sys.testPath;
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };

  switch (config.auth_type || 'bearer') {
    case 'bearer':
      if (config.api_key) headers['Authorization'] = `Bearer ${config.api_key}`;
      break;
    case 'basic':
      if (config.username) {
        const cred = btoa(`${config.username}:${config.password || ''}`);
        headers['Authorization'] = `Basic ${cred}`;
      }
      break;
    case 'api_key_header':
      if (config.api_key) headers['X-API-Key'] = config.api_key;
      break;
    case 'api_key_query':
      if (config.api_key) {
        url += (url.includes('?') ? '&' : '?') + 'api_key=' + encodeURIComponent(config.api_key);
      }
      break;
    case 'none':
    default:
      break;
  }

  // SSRF protection: validate URL before fetching
  validateSafeUrl(url);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  const response = await fetch(url, {
    method: 'GET',
    headers,
    signal: controller.signal
  });
  clearTimeout(timeout);

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status}${text ? ': ' + text.slice(0, 150) : ''}`);
  }

  return { code: response.status, testedAt: new Date().toISOString() };
}