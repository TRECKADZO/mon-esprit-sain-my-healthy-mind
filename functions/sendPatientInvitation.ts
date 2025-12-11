import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.2';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.profile_type !== 'specialist') {
      return Response.json({ error: 'Unauthorized - Specialist only' }, { status: 401 });
    }

    const { patientEmail, patientName, message, invitationCode, language = 'fr' } = await req.json();

    if (!patientEmail || !invitationCode) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get therapist info
    const therapists = await base44.entities.Therapist.filter({ user_email: user.email });
    const therapist = therapists[0];

    const therapistName = therapist?.full_name || user.full_name || 'Votre thérapeute';
    const therapistTitle = therapist?.[`title_${language}`] || therapist?.profession_type || 'Professionnel de santé';

    const invitationLink = `${Deno.env.get('BASE_URL') || 'https://app.monespritsain.com'}/#/AcceptInvitation?code=${invitationCode}`;

    const translations = {
      fr: {
        subject: `${therapistName} vous invite sur MonEspritSain`,
        greeting: `Bonjour${patientName ? ' ' + patientName : ''},`,
        intro: `<strong>${therapistName}</strong> (${therapistTitle}) vous invite à le/la rejoindre sur la plateforme MonEspritSain pour un suivi personnalisé de votre bien-être mental.`,
        personalMessage: message ? `<div style="background: #f8f9fa; border-left: 4px solid #7DD3C0; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; font-style: italic; color: #555;">"${message}"</p>
          <p style="margin: 10px 0 0 0; font-size: 14px; color: #999;">— ${therapistName}</p>
        </div>` : '',
        benefits: `<h3>Avec MonEspritSain, vous pourrez :</h3>
<ul>
  <li>📊 Suivre votre humeur et votre bien-être au quotidien</li>
  <li>💬 Échanger en toute sécurité avec votre thérapeute</li>
  <li>📅 Gérer vos rendez-vous facilement</li>
  <li>📚 Accéder à des ressources personnalisées</li>
  <li>🎯 Définir et suivre vos objectifs thérapeutiques</li>
</ul>`,
        cta: 'Accepter l\'invitation',
        footer: `Si vous avez des questions, vous pouvez contacter directement ${therapistName}.<br><br>À bientôt,<br>L'équipe MonEspritSain`,
        confidentiality: '🔒 Vos échanges sont entièrement confidentiels et sécurisés (chiffrement de bout en bout).'
      },
      en: {
        subject: `${therapistName} invites you to MonEspritSain`,
        greeting: `Hello${patientName ? ' ' + patientName : ''},`,
        intro: `<strong>${therapistName}</strong> (${therapistTitle}) invites you to join them on the MonEspritSain platform for personalized mental wellness support.`,
        personalMessage: message ? `<div style="background: #f8f9fa; border-left: 4px solid #7DD3C0; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; font-style: italic; color: #555;">"${message}"</p>
          <p style="margin: 10px 0 0 0; font-size: 14px; color: #999;">— ${therapistName}</p>
        </div>` : '',
        benefits: `<h3>With MonEspritSain, you can:</h3>
<ul>
  <li>📊 Track your mood and wellness daily</li>
  <li>💬 Communicate securely with your therapist</li>
  <li>📅 Manage your appointments easily</li>
  <li>📚 Access personalized resources</li>
  <li>🎯 Set and track your therapeutic goals</li>
</ul>`,
        cta: 'Accept invitation',
        footer: `If you have any questions, you can contact ${therapistName} directly.<br><br>See you soon,<br>The MonEspritSain team`,
        confidentiality: '🔒 Your exchanges are completely confidential and secure (end-to-end encryption).'
      }
    };

    const t = translations[language] || translations.fr;

    const { data, error } = await resend.emails.send({
      from: 'MonEspritSain <noreply@monespritsain.com>',
      to: [patientEmail],
      subject: t.subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #A78BFA 0%, #7DD3C0 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">💜 MonEspritSain</h1>
            <p style="color: white; margin: 10px 0 0 0; opacity: 0.95;">Votre suivi thérapeutique personnalisé</p>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <p style="font-size: 16px;">${t.greeting}</p>
            
            <p style="font-size: 16px; margin: 20px 0;">${t.intro}</p>
            
            ${t.personalMessage}
            
            ${t.benefits}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${invitationLink}" style="display: inline-block; background: linear-gradient(135deg, #A78BFA 0%, #7DD3C0 100%); color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                ${t.cta}
              </a>
            </div>
            
            <div style="background: #f8f9fa; border-left: 4px solid #A78BFA; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; font-size: 14px;">${t.confidentiality}</p>
            </div>
            
            <p style="font-size: 14px; color: #666; margin-top: 30px;">${t.footer}</p>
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
      message: 'Patient invitation email sent successfully'
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});