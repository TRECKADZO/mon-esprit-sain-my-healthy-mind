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
    let payload;
    try {
      payload = await req.json();
    } catch (parseError) {
      return Response.json({ 
        error: 'Invalid JSON payload',
        details: parseError.message
      }, { status: 400 });
    }

    const { organization_id, organization_name, role, department_id, invited_name } = payload;

    console.log('Received payload:', { organization_id, organization_name, role, department_id, invited_name });

    // Validation des champs requis
    if (!organization_id) {
      return Response.json({ error: 'Missing organization_id' }, { status: 400 });
    }
    if (!organization_name) {
      return Response.json({ error: 'Missing organization_name' }, { status: 400 });
    }
    if (!role) {
      return Response.json({ error: 'Missing role' }, { status: 400 });
    }

    // Authorization: only an admin of this organization (or an app admin) may invite members
    const organizations = await base44.asServiceRole.entities.Organization.filter({ id: organization_id });
    const organization = organizations && organizations[0];

    if (!organization) {
      return Response.json({ error: 'Organization not found' }, { status: 404 });
    }

    const isOrgAdmin =
      user.role === 'admin' ||
      organization.admin_email === user.email ||
      organization.created_by_id === user.id;

    if (!isOrgAdmin) {
      return Response.json({ error: 'Only organization admins can create invitations' }, { status: 403 });
    }

    // Générer un token unique
    const token = crypto.randomUUID();
    
    // Calculer la date d'expiration (30 jours)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const invitationData = {
      token,
      organization_id,
      organization_name,
      role,
      department_id: department_id || null,
      invited_name: invited_name || null,
      expires_at: expiresAt.toISOString(),
      used: false
    };

    console.log('Creating invitation with data:', invitationData);

    // Créer le lien d'invitation avec le service role
    const invitation = await base44.asServiceRole.entities.EmployeeInvitationLink.create(invitationData);

    console.log('Invitation link created successfully:', invitation);

    // Générer l'URL complète
    const origin = req.headers.get('origin') || req.headers.get('referer')?.split('#')[0] || 'https://monespritsain.com';
    const inviteUrl = `${origin}/#/InviteSignup?token=${token}`;

    return Response.json({
      success: true,
      invitation,
      token,
      invite_url: inviteUrl
    });

  } catch (error) {
    console.error('Error creating invitation link:', error);
    console.error('Error stack:', error.stack);
    return Response.json({ 
      error: error.message || 'Failed to create invitation link',
      details: error.toString(),
      stack: error.stack
    }, { status: 500 });
  }
});