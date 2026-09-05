import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { audio_url, language = 'fr' } = await req.json();
    
    if (!audio_url) {
      return Response.json({ error: 'audio_url is required' }, { status: 400 });
    }
    
    // Use LLM to transcribe audio
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Transcris ce fichier audio en texte. La langue est le ${language === 'fr' ? 'français' : 'anglais'}. 
      Retourne uniquement la transcription exacte, sans commentaire ni formatage supplémentaire.
      Si l'audio n'est pas compréhensible, retourne un message d'erreur approprié.`,
      file_urls: [audio_url],
      response_json_schema: {
        type: "object",
        properties: {
          transcription: { type: "string", description: "Le texte transcrit" },
          confidence: { type: "number", description: "Niveau de confiance de 0 à 1" },
          error: { type: "string", description: "Message d'erreur si applicable" }
        },
        required: ["transcription"]
      }
    });
    
    return Response.json({
      success: true,
      transcription: result.transcription,
      confidence: result.confidence || 0.9,
      error: result.error || null
    });
    
  } catch (error) {
    console.error('Transcription error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});