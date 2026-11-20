import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { consumeAiQuota } from '../../shared/aiQuota.ts';

/**
 * Point d'entrée unique des appels IA de l'application (voir src/api/base44Client.js).
 * Protégé par : compte connecté obligatoire, plafond horaire par compte,
 * et modèles coûteux réservés aux administrateurs.
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      prompt,
      response_json_schema = null,
      file_urls = null,
      add_context_from_internet = false,
      model = null
    } = await req.json().catch(() => ({}));

    if (!prompt || typeof prompt !== 'string') {
      return Response.json({ error: 'prompt is required' }, { status: 400 });
    }

    // Basic abuse prevention: cap prompt length
    if (prompt.length > 20000) {
      return Response.json({ error: 'Prompt too long' }, { status: 400 });
    }

    // Plafond horaire : empêche un compte isolé d'épuiser les crédits IA de l'app
    const quota = await consumeAiQuota(base44, user);
    if (!quota.allowed) {
      return Response.json({
        error: "Limite d'utilisation de l'assistant atteinte. Réessayez dans une heure.",
        limit: quota.max
      }, { status: 429 });
    }

    const llmParams: Record<string, any> = { prompt };
    if (response_json_schema) llmParams.response_json_schema = response_json_schema;
    if (file_urls) llmParams.file_urls = file_urls;
    if (add_context_from_internet) llmParams.add_context_from_internet = add_context_from_internet;
    // Les modèles coûteux restent réservés aux administrateurs
    if (model && (model === 'automatic' || user.role === 'admin')) llmParams.model = model;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM(llmParams);

    // Return raw result so client callers need no response-handling changes
    return Response.json(result);
  } catch (error) {
    console.error('generateAiInsight error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}