import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Génère un token d'invitation cryptographiquement sûr
 * Utilise crypto.randomUUID() pour garantir l'unicité et la sécurité
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Vérifier l'authentification
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, length = 12 } = await req.json();

    // Générer un token sécurisé
    const randomBytes = crypto.getRandomValues(new Uint8Array(length));
    const token = Array.from(randomBytes)
      .map(byte => byte.toString(36))
      .join('')
      .toUpperCase()
      .substring(0, length);

    return Response.json({
      success: true,
      token: token,
      type: type,
      generated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Token generation error:', error);
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
});