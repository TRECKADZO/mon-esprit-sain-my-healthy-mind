import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.2';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { to, subject, message } = await req.json();

    const { data, error } = await resend.emails.send({
      from: 'MonEspritSain <noreply@monespritsain.com>',
      to: [to],
      subject: subject || 'Test Email - MonEspritSain',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">💙 MonEspritSain</h1>
            <p style="color: white; margin: 10px 0 0 0; opacity: 0.95;">Test Email</p>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h2 style="color: #333; margin-top: 0;">✅ Email de test envoyé avec succès !</h2>
            
            <p style="font-size: 16px; margin: 20px 0;">
              ${message || 'Ceci est un email de test envoyé depuis la plateforme MonEspritSain.'}
            </p>
            
            <div style="background: #f8f9fa; border-left: 4px solid #6B9BD1; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; font-size: 14px;">
                <strong>Envoyé par:</strong> ${user.email}<br>
                <strong>Date:</strong> ${new Date().toLocaleString('fr-FR')}<br>
                <strong>Expéditeur:</strong> noreply@monespritsain.com
              </p>
            </div>
            
            <p style="font-size: 14px; color: #666; margin-top: 30px;">
              Si vous recevez cet email, cela signifie que l'intégration Resend fonctionne correctement ! 🎉<br><br>
              Cordialement,<br>
              L'équipe MonEspritSain
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
            <p>© ${new Date().getFullYear()} MonEspritSain. Tous droits réservés.</p>
          </div>
        </body>
        </html>
      `
    });

    if (error) {
      console.error('Resend error:', error);
      return Response.json({ error: 'Failed to send email', details: error.message }, { status: 500 });
    }

    return Response.json({ 
      success: true, 
      messageId: data.id,
      message: 'Test email sent successfully'
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});