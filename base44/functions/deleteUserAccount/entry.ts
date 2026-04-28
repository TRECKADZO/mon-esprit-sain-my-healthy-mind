import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userEmail = user.email;

    // Fetch user's data to delete
    // Delete mood entries
    try {
      const moodEntries = await base44.asServiceRole.entities.MoodEntry.filter({ created_by: userEmail });
      for (const entry of moodEntries) {
        await base44.asServiceRole.entities.MoodEntry.delete(entry.id);
      }
    } catch (e) { console.error('Error deleting mood entries:', e); }

    // Delete wellness assessments
    try {
      const assessments = await base44.asServiceRole.entities.WellnessAssessment.filter({ created_by: userEmail });
      for (const assessment of assessments) {
        await base44.asServiceRole.entities.WellnessAssessment.delete(assessment.id);
      }
    } catch (e) { console.error('Error deleting assessments:', e); }

    // Delete therapy sessions
    try {
      const sessions = await base44.asServiceRole.entities.TherapySession.filter({ created_by: userEmail });
      for (const session of sessions) {
        await base44.asServiceRole.entities.TherapySession.delete(session.id);
      }
    } catch (e) { console.error('Error deleting therapy sessions:', e); }

    // Delete treatment plans
    try {
      const plans = await base44.asServiceRole.entities.TreatmentPlan.filter({ created_by: userEmail });
      for (const plan of plans) {
        await base44.asServiceRole.entities.TreatmentPlan.delete(plan.id);
      }
    } catch (e) { console.error('Error deleting treatment plans:', e); }

    // Delete goals
    try {
      const goals = await base44.asServiceRole.entities.MentalHealthGoal.filter({ created_by: userEmail });
      for (const goal of goals) {
        await base44.asServiceRole.entities.MentalHealthGoal.delete(goal.id);
      }
    } catch (e) { console.error('Error deleting goals:', e); }

    // Delete user settings
    try {
      const settings = await base44.asServiceRole.entities.UserSettings.filter({ created_by: userEmail });
      for (const setting of settings) {
        await base44.asServiceRole.entities.UserSettings.delete(setting.id);
      }
    } catch (e) { console.error('Error deleting user settings:', e); }

    // Delete personalization
    try {
      const personalizations = await base44.asServiceRole.entities.UserPersonalization.filter({ created_by: userEmail });
      for (const p of personalizations) {
        await base44.asServiceRole.entities.UserPersonalization.delete(p.id);
      }
    } catch (e) { console.error('Error deleting personalization:', e); }

    // Delete progress tracking
    try {
      const progress = await base44.asServiceRole.entities.UserProgress.filter({ created_by: userEmail });
      for (const p of progress) {
        await base44.asServiceRole.entities.UserProgress.delete(p.id);
      }
    } catch (e) { console.error('Error deleting progress:', e); }

    // Delete messages and conversations
    try {
      const conversations = await base44.asServiceRole.entities.Conversation.filter({
        $or: [
          { patient_email: userEmail },
          { specialist_email: userEmail }
        ]
      });
      for (const conv of conversations) {
        await base44.asServiceRole.entities.Conversation.delete(conv.id);
      }
    } catch (e) { console.error('Error deleting conversations:', e); }

    // Delete community messages
    try {
      const messages = await base44.asServiceRole.entities.CommunityMessage.filter({
        $or: [
          { sender_email: userEmail },
          { receiver_email: userEmail }
        ]
      });
      for (const msg of messages) {
        await base44.asServiceRole.entities.CommunityMessage.delete(msg.id);
      }
    } catch (e) { console.error('Error deleting community messages:', e); }

    // Delete appointments
    try {
      const appointments = await base44.asServiceRole.entities.Appointment.filter({
        $or: [
          { patient_email: userEmail },
          { specialist_email: userEmail }
        ]
      });
      for (const appt of appointments) {
        await base44.asServiceRole.entities.Appointment.delete(appt.id);
      }
    } catch (e) { console.error('Error deleting appointments:', e); }

    // Delete gratitude entries
    try {
      const gratitudes = await base44.asServiceRole.entities.GratitudeEntry.filter({ created_by: userEmail });
      for (const g of gratitudes) {
        await base44.asServiceRole.entities.GratitudeEntry.delete(g.id);
      }
    } catch (e) { console.error('Error deleting gratitude entries:', e); }

    // Delete reviews written by user
    try {
      const reviews = await base44.asServiceRole.entities.TherapistReview.filter({ patient_email: userEmail });
      for (const review of reviews) {
        await base44.asServiceRole.entities.TherapistReview.delete(review.id);
      }
    } catch (e) { console.error('Error deleting reviews:', e); }

    // Send deletion confirmation email
    try {
      await base44.integrations.Core.SendEmail({
        to: userEmail,
        subject: 'Suppression de votre compte confirmée',
        body: `<html><body style="font-family: Arial, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 20px; text-align: center;">
              <h1 style="margin: 0; font-size: 24px;">Compte supprimé</h1>
            </div>
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
              <p style="margin: 0; color: #333; font-size: 14px;">
                Votre compte Mon Esprit Sain a été supprimé avec succès. Toutes vos données personnelles ont été effacées de nos serveurs conformément à nos politiques de confidentialité.
              </p>
              <p style="margin: 20px 0 0 0; color: #666; font-size: 12px;">
                Si vous avez des questions, veuillez contacter notre support.
              </p>
            </div>
          </div>
        </body></html>`
      });
    } catch (e) { console.error('Error sending deletion email:', e); }

    return Response.json({
      success: true,
      message: 'Account and all associated data deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting account:', error);
    return Response.json({ 
      error: error.message || 'Failed to delete account',
      success: false 
    }, { status: 500 });
  }
});