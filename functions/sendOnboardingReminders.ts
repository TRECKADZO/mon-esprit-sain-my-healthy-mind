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

    // Get all pending/in-progress onboardings
    const onboardings = await base44.asServiceRole.entities.EmployeeOnboarding.list();
    const incomplete = onboardings.filter(o => 
      o.status !== 'completed' && o.welcome_message_sent
    );

    let remindersSent = 0;

    for (const onboarding of incomplete) {
      // Check if it's been more than 3 days since start
      const daysSinceStart = Math.floor(
        (Date.now() - new Date(onboarding.start_date).getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceStart >= 3 && daysSinceStart % 3 === 0) {
        const org = await base44.asServiceRole.entities.Organization.filter({ 
          id: onboarding.organization_id 
        }).then(orgs => orgs[0]);

        if (!org) continue;

        const incompleteTasks = onboarding.checklist_items?.filter(i => !i.completed).length || 0;
        const incompleteModules = onboarding.training_modules?.filter(m => !m.completed).length || 0;

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: onboarding.user_email,
          subject: `Rappel : Complétez votre intégration chez ${org.company_name}`,
          body: `Bonjour ${onboarding.user_name},\n\nVous avez commencé votre parcours d'intégration chez ${org.company_name} il y a ${daysSinceStart} jours.\n\nVotre progression : ${onboarding.completion_percentage}%\n\nIl vous reste :\n- ${incompleteTasks} tâches à compléter\n- ${incompleteModules} modules de formation\n\nContinuez votre parcours : ${Deno.env.get('BASE44_APP_URL') || 'https://app.base44.com'}/EmployeeOnboarding\n\nÀ bientôt,\nL'équipe Mon Esprit Sain`
        });

        remindersSent++;
      }
    }

    return Response.json({ 
      success: true, 
      reminders_sent: remindersSent,
      onboardings_checked: incomplete.length
    });

  } catch (error) {
    console.error('Reminder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});