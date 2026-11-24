import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.0';
import { escapeHtml } from '../../shared/htmlEscape.ts';
import { ensureInviteCode } from '../../shared/patientInviteCode.ts';
import { consumeEmailQuota } from '../../shared/emailRateLimit.ts';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    // 1. Authentifier l'utilisateur
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parser le payload
    const { patientEmail, patientName: rawPatientName, therapistName: rawTherapistName, message: rawMessage } = await req.json();

    console.log('Received payload:', { patientEmail, patientName: rawPatientName, therapistName: rawTherapistName, message: rawMessage });

    if (!patientEmail) {
      return Response.json({ success: false, error: 'patientEmail is required' }, { status: 400 });
    }
    if (!rawTherapistName) {
      return Response.json({ success: false, error: 'therapistName is required' }, { status: 400 });
    }

    // Validate the recipient address
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail)) {
      return Response.json({ success: false, error: 'Invalid patientEmail' }, { status: 400 });
    }

    // Authorization: the caller must hold a server-side therapist profile
    const therapistProfiles = await base44.asServiceRole.entities.Therapist.filter({ user_email: user.email });
    const therapistRecord = therapistProfiles && therapistProfiles[0];

    if (!therapistRecord) {
      return Response.json({ success: false, error: 'Only registered specialists can invite patients' }, { status: 403 });
    }

    // Anti-relais : un profil thérapeute peut être créé par n'importe quel
    // utilisateur. Seuls les profils vérifiés par l'équipe peuvent écrire à des
    // adresses externes.
    if (therapistRecord.is_verified !== true && user.role !== 'admin') {
      return Response.json({
        success: false,
        error: 'Votre profil doit être vérifié avant de pouvoir inviter des patients.'
      }, { status: 403 });
    }

    // Rate limit: max 10 invitations per specialist per 24h (anti-spam relay)
    const invitationQuota = await consumeEmailQuota(base44, {
      key: user.email,
      action: 'patient_invitation',
      max: 10,
      windowMinutes: 1440
    });
    if (!invitationQuota.allowed) {
      return Response.json({
        success: false,
        error: 'Limite d\'invitations atteinte pour aujourd\'hui. Réessayez demain.'
      }, { status: 429 });
    }

    // Use the name on the specialist's profile rather than a caller-supplied one
    const therapistDisplayName = therapistRecord.full_name || '';
    if (!therapistDisplayName) {
      return Response.json({ success: false, error: 'Therapist profile is missing a name' }, { status: 400 });
    }

    // Escape user-supplied values to prevent HTML injection in email body
    const patientName = rawPatientName ? escapeHtml(rawPatientName) : null;
    const therapistName = escapeHtml(therapistDisplayName);
    const message = rawMessage ? escapeHtml(rawMessage) : null;

    // 3. Récupérer ou créer l'invitation permanente du thérapeute
    console.log('Step 3: Looking for existing invitations for therapist:', user.email);
    
    let invitation;
    const existingInvitations = await base44.asServiceRole.entities.PatientInvitation.filter({
      therapist_email: user.email
    });

    console.log('Existing invitations found:', existingInvitations.length);
    if (existingInvitations.length > 0) {
      console.log('Existing invitations details:', JSON.stringify(existingInvitations));
    }

    if (existingInvitations.length > 0) {
      invitation = existingInvitations[0];
      console.log('Using existing invitation:', JSON.stringify(invitation));
    } else {
      // Créer une nouvelle invitation permanente
      const newToken = crypto.randomUUID();
      console.log('Creating new invitation with token:', newToken);
      console.log('Creating with data:', {
        therapist_email: user.email,
        therapist_name: therapistDisplayName,
        invitation_token: newToken
      });
      
      invitation = await base44.asServiceRole.entities.PatientInvitation.create({
        therapist_email: user.email,
        therapist_name: therapistDisplayName,
        invitation_token: newToken
      });
      
      console.log('Created invitation SUCCESS:', JSON.stringify(invitation));
      
      // Vérifier que l'invitation a bien été créée
      const verifyInvitation = await base44.asServiceRole.entities.PatientInvitation.filter({
        invitation_token: newToken
      });
      console.log('Verification - invitation found in DB:', verifyInvitation.length > 0);
    }

    invitation = await ensureInviteCode(base44, invitation);
    const inviteCode = invitation.code;
    const token = invitation.invitation_token;
    console.log('Final token to use:', token);
    console.log('Final invitation object:', JSON.stringify(invitation));

    // 4. Générer le lien
    const invitationLink = `https://monespritsain.com/#/AcceptInvitation?token=${token}`;

    console.log('Sending email to:', patientEmail);
    console.log('Invitation link:', invitationLink);

    // 5. Envoyer l'email via Resend
    const { data, error } = await resend.emails.send({
      from: 'MonEspritSain <invitations@monespritsain.com>',
      to: [patientEmail],
      subject: `${therapistDisplayName.replace(/[\r\n]+/g, ' ')} vous invite à rejoindre MonEspritSain`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%);
              padding: 40px 30px;
              text-align: center;
            }
            .header h1 {
              color: white;
              margin: 0;
              font-size: 28px;
              font-weight: 700;
            }
            .content {
              padding: 40px 30px;
            }
            .greeting {
              font-size: 18px;
              color: #1a1a1a;
              margin-bottom: 20px;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%);
              color: white !important;
              padding: 16px 40px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: 600;
              font-size: 16px;
              margin: 30px 0;
              box-shadow: 0 4px 12px rgba(107, 155, 209, 0.3);
            }
            .message-box {
              background: #f8f9fa;
              padding: 20px;
              border-radius: 8px;
              margin: 25px 0;
              border-left: 4px solid #6B9BD1;
            }
            .footer {
              text-align: center;
              padding: 30px;
              background: #f8f9fa;
              color: #666;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>💙 MonEspritSain</h1>
            </div>
            
            <div class="content">
              <div class="greeting">
                Bonjour${patientName ? ` ${patientName}` : ''} ! 👋
              </div>
              
              <p style="font-size: 16px; line-height: 1.8;">
                <strong>${therapistName}</strong> vous invite à le/la rejoindre sur <strong>MonEspritSain</strong>, une plateforme de bien-être mental.
              </p>
              
              ${message ? `<div class="message-box">
                <p style="margin: 0; font-style: italic;">"${message}"</p>
              </div>` : ''}
              
              <p style="font-size: 16px; margin: 25px 0;">
                MonEspritSain vous permet de :
              </p>
              
              <ul style="line-height: 2;">
                <li>📊 Suivre votre bien-être au quotidien</li>
                <li>💬 Communiquer avec votre thérapeute</li>
                <li>🎯 Définir et atteindre vos objectifs</li>
                <li>📚 Accéder à des ressources validées</li>
              </ul>
              
              <div style="text-align: center; margin: 25px 0; padding: 20px; background: #eef6ff; border-radius: 8px;">
                <p style="margin: 0 0 8px 0; font-size: 14px; color: #333;">
                  <strong>Votre code spécialiste :</strong>
                </p>
                <p style="margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #1a1a1a;">
                  ${inviteCode}
                </p>
                <p style="margin: 8px 0 0 0; font-size: 13px; color: #555;">
                  Saisissez ce code dans votre profil, rubrique « Mon spécialiste ».
                </p>
              </div>

              <div style="text-align: center; margin: 30px 0;">
                <a href="${invitationLink}" class="button">
                  ✨ Accepter l'invitation
                </a>
              </div>
              
              <div style="text-align: center; margin: 20px 0; padding: 20px; background: #f0f8ff; border-radius: 8px;">
                <p style="margin: 0 0 10px 0; font-size: 14px; color: #333;">
                  <strong>Ou copiez ce lien dans votre navigateur :</strong>
                </p>
                <p style="margin: 0; word-break: break-all;">
                  <a href="${invitationLink}" style="color: #6B9BD1; text-decoration: underline; font-size: 13px;">
                    ${invitationLink}
                  </a>
                </p>
              </div>
              
              <p style="color: #666; font-size: 14px; margin-top: 20px; text-align: center;">
                Si vous n'avez pas de compte, vous pourrez en créer un en cliquant sur le lien ci-dessus.
              </p>
            </div>
            
            <div class="footer">
              <p style="margin: 0 0 10px 0;"><strong>MonEspritSain</strong></p>
              <p style="margin: 0; font-size: 12px; color: #999;">
                Cet email a été envoyé par ${therapistName}
              </p>
              <p style="margin: 10px 0 0 0; font-size: 12px; color: #999;">
                © 2025 MonEspritSain. Tous droits réservés.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return Response.json({ 
        success: false,
        error: 'Failed to send email',
        details: error 
      }, { status: 500 });
    }

    console.log('Email sent successfully:', data);

    return Response.json({ 
      success: true,
      invitation_id: invitation.id,
      token: token,
      invitation_link: invitationLink,
      code: inviteCode,
      email_id: data.id,
      sent_to: patientEmail
    });

  } catch (error) {
    console.error('Critical error:', error);
    return Response.json({ 
      success: false,
      error: error.message,
      details: error.toString()
    }, { status: 500 });
  }
});