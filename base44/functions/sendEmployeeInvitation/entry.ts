import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.0';
import { escapeHtml } from '../../shared/htmlEscape.ts';
import { consumeEmailQuota } from '../../shared/emailRateLimit.ts';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { organization_id, organization_name: rawOrgName, role: rawRole, department_id: rawDept, invited_name: rawInvitedName, invited_email } = await req.json();

    if (!organization_id || !rawOrgName || !invited_email || !rawRole) {
      return Response.json({ 
        error: 'Missing required fields: organization_id, organization_name, invited_email, role' 
      }, { status: 400 });
    }

    // Validate the recipient address
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invited_email)) {
      return Response.json({ error: 'Invalid invited_email' }, { status: 400 });
    }

    // Authorization: only an admin of this organization (or an app admin) may invite employees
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
      return Response.json({ error: 'Only organization admins can send invitations' }, { status: 403 });
    }

    // Anti-relais : toute personne peut créer sa propre organisation, donc
    // l'invitation vers une adresse externe exige un abonnement réellement
    // actif. Les admins de l'application restent autorisés.
    const hasActiveSubscription =
      organization.status === 'active' && !!organization.subscription_starts_at;

    if (user.role !== 'admin' && !hasActiveSubscription) {
      return Response.json({
        error: 'Employee invitations require an active organization subscription'
      }, { status: 403 });
    }

    // Rate limit: max 50 employee invitations per admin per 24h
    const invitationQuota = await consumeEmailQuota(base44, {
      key: user.email,
      action: 'employee_invitation',
      max: 50,
      windowMinutes: 1440
    });
    if (!invitationQuota.allowed) {
      return Response.json({ error: 'Invitation limit reached. Please try again tomorrow.' }, { status: 429 });
    }

    // L'identité affichée est celle de l'organisation enregistrée, jamais un nom
    // fourni par l'appelant (empêche l'usurpation de marque dans l'email).
    const serverOrgName = organization.company_name || rawOrgName;

    // Escape user-supplied values to prevent HTML injection in email body
    const organization_name = escapeHtml(serverOrgName);
    const role = escapeHtml(rawRole);
    const department_id = rawDept ? escapeHtml(rawDept) : null;
    const invited_name = rawInvitedName ? escapeHtml(rawInvitedName) : null;

    // Generate unique token
    const token = crypto.randomUUID();
    
    // Set expiration to 30 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // Create invitation in database using service role
    const invitation = await base44.asServiceRole.entities.EmployeeInvitationLink.create({
      token: token,
      organization_id: organization_id,
      organization_name: serverOrgName,
      role: rawRole,
      department_id: rawDept || null,
      invited_name: rawInvitedName || null,
      expires_at: expiresAt.toISOString(),
      used: false
    });

    // Create magic link
    const inviteUrl = `${req.headers.get('origin') || 'https://monespritsain.com'}/#/InviteSignup?token=${token}`;

    // Send email via Resend
    const { data, error } = await resend.emails.send({
      from: 'MonEspritSain <invitations@monespritsain.com>',
      to: [invited_email],
      subject: `Invitation à rejoindre ${serverOrgName.replace(/[\r\n]+/g, ' ')} sur MonEspritSain`,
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
            .button:hover {
              opacity: 0.9;
            }
            .info-box {
              background: #f8f9fa;
              padding: 20px;
              border-radius: 8px;
              margin: 25px 0;
              border-left: 4px solid #6B9BD1;
            }
            .benefits {
              margin: 25px 0;
            }
            .benefits li {
              margin: 12px 0;
              padding-left: 10px;
            }
            .footer {
              text-align: center;
              padding: 30px;
              background: #f8f9fa;
              color: #666;
              font-size: 14px;
            }
            .note {
              background: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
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
                Bonjour${invited_name ? ` ${invited_name}` : ''} ! 👋
              </div>
              
              <p style="font-size: 16px; line-height: 1.8;">
                <strong>${organization_name}</strong> vous invite à rejoindre son programme de bien-être mental sur <strong>MonEspritSain</strong>.
              </p>
              
              <div class="info-box">
                <p style="margin: 0;"><strong>🎯 Rôle:</strong> ${role}</p>
                ${department_id ? `<p style="margin: 10px 0 0 0;"><strong>📂 Département:</strong> ${department_id}</p>` : ''}
              </div>
              
              <p style="font-size: 16px; margin: 25px 0;">
                <strong>MonEspritSain</strong> est votre plateforme complète de bien-être mental :
              </p>
              
              <ul class="benefits">
                <li>📊 <strong>Suivez votre bien-être</strong> au quotidien</li>
                <li>🧘 <strong>Accédez à des ressources</strong> validées scientifiquement</li>
                <li>💬 <strong>Consultez des professionnels</strong> certifiés</li>
                <li>🎯 <strong>Atteignez vos objectifs</strong> de santé mentale</li>
                <li>🏆 <strong>Relevez des défis</strong> avec vos collègues</li>
              </ul>
              
              <div style="text-align: center;">
                <a href="${inviteUrl}" class="button">
                  ✨ Accepter l'invitation
                </a>
              </div>
              
              <div class="note">
                ⏰ <strong>Important:</strong> Ce lien d'invitation est valide pendant 30 jours.
              </div>
              
              <p style="color: #666; font-size: 14px; margin-top: 30px;">
                Si vous n'avez pas encore de compte, vous pourrez en créer un facilement en cliquant sur le bouton ci-dessus.
              </p>
            </div>
            
            <div class="footer">
              <p style="margin: 0 0 10px 0;"><strong>MonEspritSain</strong></p>
              <p style="margin: 0; font-size: 12px; color: #999;">
                Cet email a été envoyé par ${organization_name}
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
      // Delete the invitation if email failed
      await base44.asServiceRole.entities.EmployeeInvitationLink.delete(invitation.id);
      return Response.json({ 
        success: false,
        error: 'Failed to send email',
        details: error 
      }, { status: 500 });
    }

    console.log('Email sent successfully:', data);

    return Response.json({ 
      success: true,
      invitation: invitation,
      token: token,
      invite_url: inviteUrl,
      email_id: data.id,
      sent_to: invited_email
    });

  } catch (error) {
    console.error('Error in sendEmployeeInvitation:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});