import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.0';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    // 1. Authentifier l'utilisateur
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parser le payload
    const { patientEmail, patientName, therapistName, message } = await req.json();

    if (!patientEmail) {
      return Response.json({ error: 'patientEmail is required' }, { status: 400 });
    }
    if (!therapistName) {
      return Response.json({ error: 'therapistName is required' }, { status: 400 });
    }

    // 3. Générer token et expiration
    const token = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // 4. Créer l'invitation EN PREMIER (avec service role pour éviter RLS)
    const invitation = await base44.asServiceRole.entities.PatientInvitation.create({
      therapist_email: user.email,
      therapist_name: therapistName,
      patient_email: patientEmail,
      patient_name: patientName || null,
      status: 'pending',
      invitation_code: token,
      expires_at: expiresAt.toISOString(),
      message: message || null
    });

    // 5. Générer le lien
    const invitationLink = `https://monespritsain.com/#/AcceptInvitation?token=${token}`;

    // 6. Envoyer l'email (si ça échoue, on retourne quand même le lien)
    let emailSent = false;
    let emailError = null;

    try {
      await resend.emails.send({
        from: 'Mon Esprit Sain <invitations@monespritsain.com>',
        to: [patientEmail],
        subject: `${therapistName} vous invite à rejoindre Mon Esprit Sain`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>💙 Mon Esprit Sain</h1>
                <p>Invitation à rejoindre votre thérapeute</p>
              </div>
              <div class="content">
                <h2>Bonjour${patientName ? ' ' + patientName : ''} 👋</h2>
                <p><strong>${therapistName}</strong> vous invite à le/la rejoindre sur Mon Esprit Sain.</p>
                ${message ? `<p style="background: white; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0;"><em>"${message}"</em></p>` : ''}
                <p style="text-align: center;">
                  <a href="${invitationLink}" class="button">Accepter l'invitation</a>
                </p>
                <p style="font-size: 12px; color: #666;">Cette invitation expire dans 7 jours.</p>
              </div>
            </div>
          </body>
          </html>
        `
      });
      emailSent = true;
    } catch (emailErr) {
      console.error('Email error (non-fatal):', emailErr);
      emailError = emailErr.message;
    }

    // 7. Retourner le succès avec le lien (même si l'email a échoué)
    return Response.json({
      success: true,
      invitationId: invitation.id,
      token: token,
      invitationLink: invitationLink,
      emailSent: emailSent,
      emailError: emailError
    });

  } catch (error) {
    console.error('Critical error:', error);
    return Response.json({
      error: error.message,
      details: error.toString()
    }, { status: 500 });
  }
});