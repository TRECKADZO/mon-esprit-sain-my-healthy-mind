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

    // Longueur bornée pour garantir un minimum d'entropie
    const requested = Number.isFinite(Number(length)) ? Math.floor(Number(length)) : 12;
    const tokenLength = Math.min(Math.max(requested, 12), 64);

    // Générer un token sécurisé : alphabet base32 (32 caractères)
    // 256 % 32 === 0, donc chaque octet se projette uniformément : aucun biais modulo.
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const randomBytes = crypto.getRandomValues(new Uint8Array(tokenLength));
    let token = '';
    for (let i = 0; i < tokenLength; i++) {
      token += ALPHABET[randomBytes[i] % ALPHABET.length];
    }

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