import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    // Authentifier l'utilisateur
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Récupérer les données du payload
    const payload = await req.json();
    const { organization_id, organization_name, role, department_id, invited_name } = payload;

    // Validation des champs requis
    if (!organization_id || !organization_name || !role) {
      return Response.json({ 
        error: 'Missing required fields: organization_id, organization_name, role' 
      }, { status: 400 });
    }

    // Générer un token unique
    const token = crypto.randomUUID();
    
    // Calculer la date d'expiration (30 jours)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // Créer le lien d'invitation avec le service role pour éviter les problèmes RLS
    const invitation = await base44.asServiceRole.entities.EmployeeInvitationLink.create({
      token,
      organization_id,
      organization_name,
      role,
      department_id: department_id || null,
      invited_name: invited_name || null,
      expires_at: expiresAt.toISOString(),
      used: false
    });

    console.log('Invitation link created:', invitation);

    // Générer l'URL complète
    const origin = req.headers.get('origin') || req.headers.get('referer')?.split('#')[0] || 'https://app.base44.com';
    const inviteUrl = `${origin}/#/InviteSignup?token=${token}`;

    return Response.json({
      success: true,
      invitation,
      token,
      invite_url: inviteUrl
    });

  } catch (error) {
    console.error('Error creating invitation link:', error);
    return Response.json({ 
      error: error.message || 'Failed to create invitation link',
      details: error.toString()
    }, { status: 500 });
  }
});