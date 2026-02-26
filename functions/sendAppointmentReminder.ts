import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify this is an authenticated request (admin or system)
    try {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        return Response.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
      }
    } catch (error) {
      return Response.json({ error: 'Unauthorized: Authentication required' }, { status: 401 });
    }
    
    // Get appointments in the next 24 hours that need reminders
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    const appointments = await base44.asServiceRole.entities.Appointment.filter({
      status: 'confirmed'
    });
    
    const upcomingAppointments = appointments.filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate > now && aptDate <= tomorrow;
    });
    
    const results = [];
    
    for (const appointment of upcomingAppointments) {
      // Check if reminder already sent
      const existingReminders = await base44.asServiceRole.entities.AppointmentReminder.filter({
        appointment_id: appointment.id,
        reminder_type: '24h'
      });
      
      if (existingReminders.length > 0) continue;
      
      const aptDate = new Date(appointment.appointment_date);
      const formattedDate = aptDate.toLocaleDateString('fr-FR', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long' 
      });
      const formattedTime = aptDate.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      
      // Send email to patient
      if (appointment.patient_email) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: appointment.patient_email,
          subject: `Rappel: Votre consultation demain à ${formattedTime}`,
          body: `
Bonjour ${appointment.patient_name || ''},

Ceci est un rappel pour votre consultation prévue demain:

📅 Date: ${formattedDate}
🕐 Heure: ${formattedTime}
👨‍⚕️ Avec: ${appointment.specialist_name}
📍 Type: ${appointment.session_type === 'video' ? 'Vidéo-consultation' : appointment.session_type === 'phone' ? 'Appel téléphonique' : 'En présentiel'}

${appointment.session_type === 'video' ? 'Connectez-vous quelques minutes avant l\'heure prévue pour tester votre caméra et microphone.' : ''}

À bientôt,
L'équipe MonEspritSain
          `.trim()
        });
      }
      
      // Send email to specialist
      if (appointment.specialist_email) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: appointment.specialist_email,
          subject: `Rappel: Consultation avec ${appointment.patient_name} demain`,
          body: `
Bonjour,

Rappel de votre consultation prévue demain:

📅 Date: ${formattedDate}
🕐 Heure: ${formattedTime}
👤 Patient: ${appointment.patient_name}
📍 Type: ${appointment.session_type === 'video' ? 'Vidéo-consultation' : appointment.session_type === 'phone' ? 'Appel téléphonique' : 'En présentiel'}

Cordialement,
L'équipe MonEspritSain
          `.trim()
        });
      }
      
      // Record that reminder was sent
      await base44.asServiceRole.entities.AppointmentReminder.create({
        appointment_id: appointment.id,
        reminder_type: '24h',
        sent_at: new Date().toISOString(),
        patient_email: appointment.patient_email,
        specialist_email: appointment.specialist_email
      });
      
      results.push({
        appointment_id: appointment.id,
        patient: appointment.patient_email,
        specialist: appointment.specialist_email,
        status: 'sent'
      });
    }
    
    return Response.json({ 
      success: true, 
      reminders_sent: results.length,
      details: results 
    });
    
  } catch (error) {
    console.error('Reminder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});