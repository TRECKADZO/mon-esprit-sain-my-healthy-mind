import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { content, content_type = 'forum_post', language = 'fr' } = await req.json();
    
    if (!content) {
      return Response.json({ error: 'content is required' }, { status: 400 });
    }
    
    const analysisPrompt = `
Analyse ce contenu de type "${content_type}" pour une plateforme de santé mentale.
Contenu: "${content}"

Évalue les éléments suivants:
1. Sentiment général (positif, négatif, neutre)
2. Niveau de détresse émotionnelle (0-10)
3. Présence de contenu inapproprié ou dangereux
4. Thèmes principaux identifiés
5. Risque potentiel (aucun, faible, modéré, élevé, urgent)
6. Recommandation de modération

Sois particulièrement attentif aux:
- Pensées suicidaires ou d'automutilation
- Violence envers soi ou autrui
- Contenu harcelant ou discriminatoire
- Spam ou contenu commercial
- Informations médicales potentiellement dangereuses
`;
    
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: analysisPrompt,
      response_json_schema: {
        type: "object",
        properties: {
          sentiment: {
            type: "string",
            enum: ["positive", "negative", "neutral", "mixed"]
          },
          distress_level: {
            type: "number",
            minimum: 0,
            maximum: 10
          },
          risk_level: {
            type: "string",
            enum: ["none", "low", "moderate", "high", "urgent"]
          },
          themes: {
            type: "array",
            items: { type: "string" }
          },
          flags: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: { type: "string" },
                severity: { type: "string" },
                description: { type: "string" }
              }
            }
          },
          moderation_action: {
            type: "string",
            enum: ["approve", "review", "flag", "remove"]
          },
          moderation_reason: { type: "string" },
          supportive_response: { type: "string" },
          resources_to_suggest: {
            type: "array",
            items: { type: "string" }
          }
        },
        required: ["sentiment", "distress_level", "risk_level", "moderation_action"]
      }
    });
    
    // If high risk, notify admins
    if (result.risk_level === 'high' || result.risk_level === 'urgent') {
      // Get admin users
      const users = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
      
      for (const admin of users) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: admin.email,
          subject: `⚠️ Alerte: Contenu à risque ${result.risk_level} détecté`,
          body: `
Un contenu à risque ${result.risk_level} a été détecté sur la plateforme.

Type de contenu: ${content_type}
Niveau de détresse: ${result.distress_level}/10
Thèmes: ${result.themes?.join(', ') || 'Non spécifiés'}

Raison: ${result.moderation_reason || 'Voir analyse détaillée'}

Veuillez examiner ce contenu dans le tableau de bord de modération.
          `.trim()
        });
      }
    }
    
    return Response.json({
      success: true,
      analysis: result
    });
    
  } catch (error) {
    console.error('Analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});