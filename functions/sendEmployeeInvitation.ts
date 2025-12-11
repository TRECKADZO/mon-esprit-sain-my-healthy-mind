import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.0';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { employeeEmail, organizationId, organizationName, departmentName } = await req.json();

    if (!employeeEmail || !organizationId || !organizationName) {
      return Response.json({ 
        error: 'Missing required fields' 
      }, { status: 400 });
    }

    // Generate unique token (UUID)
    const token = crypto.randomUUID();
    
    // Set expiration to 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Create invitation in database
    const invitation = await base44.asServiceRole.entities.EmployeeInvitation.create({
      organization_id: organizationId,
      organization_name: organizationName,
      employee_email: employeeEmail,
      department: departmentName || null,
      invitation_code: token,
      status: 'pending',
      expires_at: expiresAt.toISOString()
    });

    // Create magic link with token
    const invitationLink = `https://monespritsain.com/#/Invite?token=${token}`;

    // Send email via Resend
    const { data, error } = await resend.emails.send({
      from: 'Mon Esprit Sain <invitations@monespritsain.com>',
      to: [employeeEmail],
      subject: `Invitation à rejoindre ${organizationName} sur Mon Esprit Sain`,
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
            }
            .header {
              background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%);
              padding: 30px;
              text-align: center;
              border-radius: 12px 12px 0 0;
            }
            .header h1 {
              color: white;
              margin: 0;
              font-size: 24px;
            }
            .content {
              background: white;
              padding: 30px;
              border: 1px solid #e0e0e0;
              border-top: none;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%);
              color: white;
              padding: 14px 32px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: 600;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e0e0e0;
              color: #666;
              font-size: 14px;
            }
            .info-box {
              background: #f8f9fa;
              padding: 15px;
              border-radius: 8px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🌟 Mon Esprit Sain</h1>
          </div>
          <div class="content">
            <h2>Vous êtes invité(e) à rejoindre ${organizationName}</h2>
            
            <p>Bonjour,</p>
            
            <p><strong>${organizationName}</strong> vous invite à rejoindre son programme de bien-être mental sur Mon Esprit Sain.</p>
            
            ${departmentName ? `<div class="info-box">
              <strong>Département:</strong> ${departmentName}
            </div>` : ''}
            
            <p>Mon Esprit Sain est une plateforme complète qui vous permet de:</p>
            <ul>
              <li>📊 Suivre votre bien-être mental</li>
              <li>🧘 Accéder à des ressources de santé mentale</li>
              <li>💬 Consulter des professionnels</li>
              <li>🎯 Définir et atteindre vos objectifs de bien-être</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${invitationLink}" class="button">
                Accepter l'invitation
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px; margin-top: 20px;">
              <strong>Note:</strong> Ce lien d'invitation est valide pendant 30 jours.
            </p>
            
            <p style="color: #666; font-size: 14px;">
              Si vous n'avez pas de compte, vous pourrez en créer un en cliquant sur le lien ci-dessus.
            </p>
          </div>
          
          <div class="footer">
            <p>© 2025 Mon Esprit Sain. Tous droits réservés.</p>
            <p style="font-size: 12px; color: #999;">
              Cet email a été envoyé par ${organizationName} via Mon Esprit Sain
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      // Delete the invitation if email failed
      await base44.asServiceRole.entities.EmployeeInvitation.delete(invitation.id);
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
    console.error('Error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});