import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.0';
import { consumeEmailQuota, getClientIp } from '../../shared/emailRateLimit.ts';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email } = await req.json();

    if (!email || typeof email !== 'string') {
      return Response.json({ error: 'Email requis' }, { status: 400 });
    }

    // Verify the email corresponds to a registered user before sending.
    // Return success silently if no account exists (prevents user enumeration).
    const existingUsers = await base44.asServiceRole.entities.User.filter({ email });
    if (existingUsers.length === 0) {
      return Response.json({
        success: true,
        message: 'Si un compte existe pour cette adresse, un email de réinitialisation a été envoyé.'
      });
    }

    // Limitation de débit : 10 demandes par IP / heure et 3 emails par adresse / heure
    // (empêche le bombardement de boîtes mail et l'épuisement du quota d'envoi)
    const clientIp = getClientIp(req);
    const ipQuota = await consumeEmailQuota(base44, {
      key: `ip:${clientIp}`,
      action: 'password_reset',
      max: 10,
      windowMinutes: 60
    });
    const emailQuota = ipQuota.allowed
      ? await consumeEmailQuota(base44, {
          key: `reset:${email.toLowerCase()}`,
          action: 'password_reset',
          max: 3,
          windowMinutes: 60
        })
      : { allowed: false };

    if (!ipQuota.allowed || !emailQuota.allowed) {
      return Response.json({
        success: true,
        message: 'Si un compte existe pour cette adresse, un email de réinitialisation a été envoyé.'
      });
    }

    // Generate unique token
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    // Store token
    await base44.asServiceRole.entities.PasswordResetToken.create({
      user_email: email,
      token: token,
      expires_at: expiresAt.toISOString(),
      used: false
    });

    // Generate reset link
    const appUrl = Deno.env.get('BASE44_APP_URL') || 'https://app.base44.com';
    const resetLink = `${appUrl}/ResetPassword?token=${token}`;

    // Send email via Resend
    const emailResponse = await resend.emails.send({
      from: 'Mon Esprit Sain <no-reply@monespritsain.com>',
      to: email,
      subject: 'Réinitialisation de votre mot de passe',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Réinitialisation de mot de passe</title>
          </head>
          <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
              <tr>
                <td align="center">
                  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
                    
                    <!-- Header with gradient -->
                    <tr>
                      <td style="background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%); padding: 40px 30px; text-align: center;">
                        <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                          🔐 Réinitialisation de mot de passe
                        </h1>
                      </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                      <td style="padding: 40px 30px;">
                        <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                          Bonjour,
                        </p>
                        <p style="margin: 0 0 30px; color: #374151; font-size: 16px; line-height: 1.6;">
                          Vous avez demandé à réinitialiser votre mot de passe pour votre compte <strong>Mon Esprit Sain</strong>.
                        </p>
                        
                        <!-- CTA Button -->
                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td align="center" style="padding: 20px 0;">
                              <a href="${resetLink}" style="display: inline-block; background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-size: 18px; font-weight: 600; box-shadow: 0 4px 12px rgba(107, 155, 209, 0.3);">
                                Réinitialiser mon mot de passe
                              </a>
                            </td>
                          </tr>
                        </table>
                        
                        <p style="margin: 30px 0 20px; color: #6b7280; font-size: 14px; line-height: 1.6;">
                          Ou copiez et collez ce lien dans votre navigateur :
                        </p>
                        <p style="margin: 0 0 30px; padding: 15px; background-color: #f9fafb; border-radius: 8px; color: #4b5563; font-size: 13px; word-break: break-all; border-left: 4px solid #6B9BD1;">
                          ${resetLink}
                        </p>
                        
                        <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                          Ce lien est valide pendant <strong>24 heures</strong>.
                        </p>
                        
                        <!-- Warning box -->
                        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 8px; margin: 30px 0;">
                          <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                            ⚠️ <strong>Important :</strong> Si vous n'avez pas demandé cette réinitialisation, ignorez cet email. Votre mot de passe restera inchangé.
                          </p>
                        </div>
                      </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                      <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                        <p style="margin: 0 0 10px; color: #6b7280; font-size: 14px;">
                          Besoin d'aide ? Contactez-nous
                        </p>
                        <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                          © 2025 Mon Esprit Sain. Tous droits réservés.
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    });

    if (emailResponse.error) {
      console.error('Resend error:', emailResponse.error);
      return Response.json({ error: 'Erreur lors de l\'envoi de l\'email' }, { status: 500 });
    }

    return Response.json({ 
      success: true, 
      message: 'Email de réinitialisation envoyé avec succès',
      emailId: emailResponse.data.id 
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});