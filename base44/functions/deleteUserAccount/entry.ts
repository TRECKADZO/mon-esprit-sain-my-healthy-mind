import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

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

    // Delete all user data from entities
    const entitiesToClean = [
      'UserSettings',
      'MoodEntry',
      'WellnessAssessment',
      'TherapySession',
      'MentalHealthGoal',
      'UserProgress',
      'GratitudeEntry',
      'UserPersonalization',
      'ForumPost',
      'ForumComment',
      'Message',
      'Conversation',
      'TreatmentPlan',
      'PatientTherapistLink'
    ];

    const deletePromises = entitiesToClean.map(async (entityName) => {
      try {
        const records = await base44.asServiceRole.entities[entityName].filter({ 
          created_by: user.email 
        });
        
        const deleteOps = records.map(record => 
          base44.asServiceRole.entities[entityName].delete(record.id)
        );
        
        await Promise.all(deleteOps);
      } catch (error) {
        console.error(`Error deleting ${entityName}:`, error);
      }
    });

    await Promise.all(deletePromises);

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