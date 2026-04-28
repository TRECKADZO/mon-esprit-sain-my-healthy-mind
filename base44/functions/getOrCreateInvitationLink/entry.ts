import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    // 1. Authentifier l'utilisateur
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parser le payload
    const { therapistName } = await req.json();

    if (!therapistName) {
      return Response.json({ error: 'therapistName is required' }, { status: 400 });
    }

    // 3. Vérifier si le thérapeute a déjà un lien d'invitation
    const existingInvitations = await base44.asServiceRole.entities.PatientInvitation.filter({
      therapist_email: user.email
    });

    let invitation;
    let token;

    if (existingInvitations.length > 0) {
      // Utiliser l'invitation existante
      invitation = existingInvitations[0];
      token = invitation.invitation_token;
    } else {
      // Créer une nouvelle invitation
      token = crypto.randomUUID();
      
      invitation = await base44.asServiceRole.entities.PatientInvitation.create({
        therapist_email: user.email,
        therapist_name: therapistName,
        invitation_token: token
      });
    }

    // 4. Générer le lien
    const invitationLink = `https://monespritsain.com/#/AcceptInvitation?token=${token}`;

    // 5. Retourner le succès avec le lien
    return Response.json({
      success: true,
      invitationId: invitation.id,
      token: token,
      invitationLink: invitationLink
    });

  } catch (error) {
    console.error('Critical error:', error);
    return Response.json({
      error: error.message,
      details: error.toString()
    }, { status: 500 });
  }
});