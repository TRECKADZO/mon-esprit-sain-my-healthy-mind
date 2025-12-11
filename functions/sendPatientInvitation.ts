import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.0';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let payload;
    try {
      payload = await req.json();
    } catch (parseError) {
      return Response.json({ 
        error: 'Invalid JSON',
        details: parseError.message 
      }, { status: 400 });
    }

    const { patientEmail, patientName, therapistName, message } = payload;

    console.log('Received payload:', { patientEmail, patientName, therapistName, message });

    if (!patientEmail || !therapistName) {
      return Response.json({ 
        error: 'Missing required fields: patientEmail and therapistName' 
      }, { status: 400 });
    }

    // Generate unique token (UUID)
    const token = crypto.randomUUID();
    
    // Set expiration to 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitationData = {
      therapist_email: user.email,
      therapist_name: therapistName,
      patient_email: patientEmail,
      patient_name: patientName || null,
      status: 'pending',
      invitation_code: token,
      expires_at: expiresAt.toISOString(),
      message: message || null
    };

    console.log('Creating invitation with data:', invitationData);

    // Create invitation in database
    const invitation = await base44.asServiceRole.entities.PatientInvitation.create(invitationData);

    console.log('Invitation created:', invitation);

    // Create magic link with token
    const origin = req.headers.get('origin') || req.headers.get('referer')?.split('#')[0] || 'https://monespritsain.com';
    const invitationLink = `${origin}/#/AcceptInvitation?token=${token}`;
    
    console.log('Invitation link:', invitationLink);

    // Email content
    const emailHtml = `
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
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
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
            <p><strong>${therapistName}</strong> vous invite à le/la rejoindre sur Mon Esprit Sain pour commencer votre suivi thérapeutique.</p>
            ${message ? `<p style="background: white; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0;"><em>"${message}"</em></p>` : ''}
            <p>Mon Esprit Sain est une plateforme de bien-être mental qui vous permet de :</p>
            <ul>
              <li>✅ Communiquer facilement avec votre thérapeute</li>
              <li>📊 Suivre vos progrès</li>
              <li>📝 Tenir un journal de bien-être</li>
              <li>📚 Accéder à des ressources personnalisées</li>
            </ul>
            <p style="text-align: center;">
              <a href="${invitationLink}" class="button">Accepter l'invitation</a>
            </p>
            <p style="font-size: 12px; color: #666;">Cette invitation expire dans 7 jours.</p>
          </div>
          <div class="footer">
            <p>© 2025 Mon Esprit Sain - Plateforme de bien-être mental</p>
            <p>Cet email a été envoyé par ${therapistName}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email via Resend
    const { data, error } = await resend.emails.send({
      from: 'Mon Esprit Sain <invitations@monespritsain.com>',
      to: [patientEmail],
      subject: `${therapistName} vous invite à rejoindre Mon Esprit Sain`,
      html: emailHtml
    });

    if (error) {
      console.error('Resend error:', error);
      // Delete the invitation if email failed
      await base44.asServiceRole.entities.PatientInvitation.delete(invitation.id);
      return Response.json({ 
        error: 'Failed to send email',
        details: error 
      }, { status: 500 });
    }

    return Response.json({ 
      success: true,
      messageId: data.id,
      invitationId: invitation.id,
      token: token
    });

  } catch (error) {
    console.error('Error sending invitation:', error);
    return Response.json({ 
      error: 'Internal server error',
      message: error.message,
      stack: error.stack
    }, { status: 500 });
  }
});