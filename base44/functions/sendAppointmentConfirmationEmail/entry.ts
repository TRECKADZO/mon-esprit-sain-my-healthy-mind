import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      appointment_id,
      patient_email,
      therapist_email,
      date,
      time,
    } = await req.json();

    if (!appointment_id || !patient_email || !therapist_email || !date || !time) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Fetch therapist details
    const therapists = await base44.asServiceRole.entities.Therapist.filter({
      user_email: therapist_email
    });
    const therapist = therapists[0];

    // Fetch appointment
    const appointments = await base44.asServiceRole.entities.Appointment.filter({
      id: appointment_id
    });
    const appointment = appointments[0];

    if (!appointment || !therapist) {
      return Response.json({ error: 'Appointment or therapist not found' }, { status: 404 });
    }

    // Format date and time
    const dateObj = new Date(date);
    const formattedDate = dateObj.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Send confirmation email
    const emailBody = `
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
              <h1 style="margin: 0; font-size: 24px;">✓ Séance réservée avec succès!</h1>
              <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">Confirmation de votre rendez-vous thérapeutique</p>
            </div>

            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <h2 style="margin: 0 0 20px 0; color: #333; font-size: 18px;">Détails de votre réservation</h2>
              
              <div style="margin-bottom: 15px;">
                <p style="margin: 0 0 5px 0; color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Thérapeute</p>
                <p style="margin: 0; font-size: 16px; font-weight: bold; color: #333;">${therapist.full_name}</p>
                <p style="margin: 5px 0 0 0; color: #666; font-size: 13px;">${therapist.title_fr || therapist.profession_type}</p>
              </div>

              <div style="margin-bottom: 15px;">
                <p style="margin: 0 0 5px 0; color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Date et heure</p>
                <p style="margin: 0; font-size: 16px; font-weight: bold; color: #333;">📅 ${formattedDate}</p>
                <p style="margin: 5px 0 0 0; font-size: 16px; font-weight: bold; color: #667eea;">⏰ ${time}</p>
              </div>

              <div style="margin-bottom: 15px;">
                <p style="margin: 0 0 5px 0; color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Type de séance</p>
                <p style="margin: 0; font-size: 14px; color: #333; font-weight: 500;">
                  ${appointment.session_type === 'video' ? '📹 Visioconférence' : 
                    appointment.session_type === 'phone' ? '☎️ Téléphone' : 
                    appointment.session_type === 'chat' ? '💬 Chat' : '🏢 En personne'}
                </p>
              </div>

              <div style="border-top: 1px solid #ddd; padding-top: 15px; margin-top: 15px;">
                <p style="margin: 0 0 5px 0; color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Numéro de référence</p>
                <p style="margin: 0; font-size: 14px; color: #667eea; font-family: monospace; font-weight: bold;">#${appointment_id}</p>
              </div>
            </div>

            <div style="background: #e8f4f8; padding: 15px; border-left: 4px solid #17a2b8; border-radius: 4px; margin-bottom: 20px;">
              <p style="margin: 0; font-size: 14px; color: #155a6e;">
                <strong>💡 Conseil :</strong> Veuillez vous connecter 5-10 minutes avant votre rendez-vous pour vous préparer.
              </p>
            </div>

            <div style="text-align: center; padding: 20px; border-top: 1px solid #ddd;">
              <p style="margin: 0 0 10px 0; color: #666; font-size: 13px;">Besoin d'aide ? Contactez notre support</p>
              <p style="margin: 0; color: #999; font-size: 12px;">© 2026 Mon Esprit Sain - Tous droits réservés</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await base44.integrations.Core.SendEmail({
      to: patient_email,
      subject: `✓ Confirmation: Séance avec ${therapist.full_name} - ${formattedDate} à ${time}`,
      body: emailBody
    });

    // Also send a notification to therapist
    const therapistEmailBody = `
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
              <h1 style="margin: 0; font-size: 24px;">Nouveau rendez-vous confirmé</h1>
            </div>

            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
              <p style="margin: 0 0 10px 0;"><strong>${appointment.patient_name}</strong> a réservé une séance.</p>
              <p style="margin: 0; font-size: 14px; color: #666;">📅 ${formattedDate} à ${time}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await base44.integrations.Core.SendEmail({
      to: therapist_email,
      subject: `Nouveau rendez-vous: ${appointment.patient_name} - ${formattedDate}`,
      body: therapistEmailBody
    });

    return Response.json({ 
      success: true, 
      message: 'Confirmation emails sent successfully',
      appointment_id 
    });

  } catch (error) {
    console.error('Error sending confirmation email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});