import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { Resend } from 'npm:resend@4.0.0';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  try {
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Generate validation token
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24h

    // Store token
    await base44.asServiceRole.entities.EmailValidationToken.create({
      user_email: user.email,
      token: token,
      expires_at: expiresAt,
      validated: false
    });

    // Send email
    const validationUrl = `${req.headers.get('origin')}/#/ValidateEmail?token=${token}`;
    
    await resend.emails.send({
      from: 'Mon Esprit Sain <noreply@monesspritsain.com>',
      to: user.email,
      subject: 'Validez votre adresse email - Mon Esprit Sain',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Validez votre adresse email</h2>
          <p>Bonjour ${user.full_name},</p>
          <p>Cliquez sur le lien ci-dessous pour valider votre adresse email :</p>
          <p style="margin: 30px 0;">
            <a href="${validationUrl}" style="background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
              Valider mon email
            </a>
          </p>
          <p style="color: #666; font-size: 14px;">Ce lien expire dans 24 heures.</p>
        </div>
      `
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error sending validation email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});