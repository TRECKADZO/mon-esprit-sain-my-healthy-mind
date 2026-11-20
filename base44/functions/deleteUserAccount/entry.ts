import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email } = await req.json();

    // Verify the email matches the authenticated user
    if (email !== user.email) {
      return Response.json({ error: 'Email mismatch' }, { status: 403 });
    }

    // Cascade delete: records owned by the account
    const ownedEntities = [
      'UserSettings',
      'MoodEntry',
      'WellnessAssessment',
      'TherapySession',
      'MentalHealthGoal',
      'UserProgress',
      'GratitudeEntry',
      'UserPersonalization',
      'TreatmentPlan',
      'ThoughtRecord',
      'PanicSession',
      'Habit',
      'HabitCheckIn',
      'MoodPattern',
      'PushSubscription',
      'UserEncryptionKey',
      'ForumPost',
      'ForumComment'
    ];

    // Cascade delete: records linked to the account by email
    const emailLinkedEntities = [
      { name: 'ProgramSessionLog', field: 'user_email' },
      { name: 'UserProgramEnrollment', field: 'user_email' },
      { name: 'PatientTherapistLink', field: 'patient_email' },
      { name: 'Therapist', field: 'user_email' },
      { name: 'Appointment', field: 'patient_email' },
      { name: 'Appointment', field: 'specialist_email' },
      { name: 'Message', field: 'sender_email' },
      { name: 'Message', field: 'recipient_email' },
      { name: 'Conversation', field: 'patient_email' },
      { name: 'Conversation', field: 'specialist_email' }
    ];

    await Promise.all(ownedEntities.map(async (entityName) => {
      try {
        await base44.asServiceRole.entities[entityName].deleteMany({ created_by_id: user.id });
      } catch (error) {
        console.error(`Error deleting ${entityName}:`, error);
      }
    }));

    await Promise.all(emailLinkedEntities.map(async ({ name, field }) => {
      try {
        await base44.asServiceRole.entities[name].deleteMany({ [field]: user.email });
      } catch (error) {
        console.error(`Error deleting ${name} by ${field}:`, error);
      }
    }));

    // Send notification email to admin
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: 'infos@e-medicare.co',
        subject: 'Account Deletion Request - Completed',
        from_name: 'Mon Esprit Sain',
        body: `User account deletion completed:\n\nEmail: ${user.email}\nName: ${user.full_name}\nDate: ${new Date().toISOString()}\n\nAll user data has been removed from the system.`
      });
    } catch (emailError) {
      console.error('Error sending notification email:', emailError);
    }

    return Response.json({ 
      success: true,
      message: 'Account data deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting account:', error);
    return Response.json({ 
      error: error.message || 'Failed to delete account'
    }, { status: 500 });
  }
});