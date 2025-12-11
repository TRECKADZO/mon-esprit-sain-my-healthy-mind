import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend@4.0.2';

// Force redeploy - fixed domain name
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { employeeEmail, employeeName, organizationName, invitationLink, departmentName, language = 'fr' } = await req.json();

    if (!employeeEmail || !organizationName || !invitationLink) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return Response.json({ error: 'RESEND_API_KEY not configured' }, { status: 500 });
    }

    const resend = new Resend(resendApiKey);

    const translations = {
      fr: {
        subject: `Invitation à rejoindre ${organizationName} sur MonEspritSain`,
        greeting: `Bonjour${employeeName ? ' ' + employeeName : ''},`,
        intro: `Vous avez été invité(e) à rejoindre <strong>${organizationName}</strong> sur la plateforme MonEspritSain, votre programme de bien-être mental en entreprise.`,
        department: departmentName ? `Vous rejoindrez le département : <strong>${departmentName}</strong>` : '',
        benefits: `<h3>Ce que vous offre MonEspritSain :</h3>
<ul>
  <li>✅ Évaluations de bien-être confidentielles</li>
  <li>✅ Suivi de votre humeur et de vos émotions</li>
  <li>✅ Accès à des ressources et exercices</li>
  <li>✅ Consultations avec des professionnels</li>
  <li>✅ Données 100% anonymisées et sécurisées</li>
</ul>`,
        cta: 'Rejoindre mon organisation',
        footer: `Si vous avez des questions, n'hésitez pas à contacter votre équipe RH.<br><br>Cordialement,<br>L'équipe MonEspritSain`,
        confidentiality: '🔒 Vos données sont strictement confidentielles et protégées par le RGPD.'
      },
      en: {
        subject: `Invitation to join ${organizationName} on MonEspritSain`,
        greeting: `Hello${employeeName ? ' ' + employeeName : ''},`,
        intro: `You have been invited to join <strong>${organizationName}</strong> on the MonEspritSain platform, your corporate mental wellness program.`,
        department: departmentName ? `You will join the department: <strong>${departmentName}</strong>` : '',
        benefits: `<h3>What MonEspritSain offers you:</h3>
<ul>
  <li>✅ Confidential wellness assessments</li>
  <li>✅ Track your mood and emotions</li>
  <li>✅ Access to resources and exercises</li>
  <li>✅ Consultations with professionals</li>
  <li>✅ 100% anonymized and secure data</li>
</ul>`,
        cta: 'Join my organization',
        footer: `If you have any questions, please contact your HR team.<br><br>Best regards,<br>The MonEspritSain team`,
        confidentiality: '🔒 Your data is strictly confidential and protected by GDPR.'
      }
    };

    const t = translations[language] || translations.fr;

    const { data, error } = await resend.emails.send({
      from: 'MonEspritSain <invitations@monespritsain.com>',
      to: [employeeEmail],
      subject: t.subject,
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
            <p style="color: white; margin: 10px 0 0 0; opacity: 0.95;">Votre bien-être mental au travail</p>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <p style="font-size: 16px;">${t.greeting}</p>
            
            <p style="font-size: 16px; margin: 20px 0;">${t.intro}</p>
            
            ${t.department ? `<p style="font-size: 16px; margin: 20px 0;">${t.department}</p>` : ''}
            
            ${t.benefits}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${invitationLink}" style="display: inline-block; background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%); color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                ${t.cta}
              </a>
            </div>
            
            <div style="background: #f8f9fa; border-left: 4px solid #6B9BD1; padding: 15px; margin: 20px 0; border-radius: 4px;">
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
      return Response.json({ error: 'Failed to send email', details: error }, { status: 500 });
    }

    return Response.json({ 
      success: true, 
      messageId: data.id,
      message: 'Invitation email sent successfully'
    });

  } catch (error) {
    console.error('Error sending invitation:', error);
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});