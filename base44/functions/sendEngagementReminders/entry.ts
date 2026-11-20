import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin only' }, { status: 403 });
    }

    // Fetch all active organization members (employees)
    const employees = await base44.entities.OrganizationMember.list();
    const activeEmployees = employees.filter(e => e.status === 'active');

    // Fetch push subscriptions
    const subscriptions = await base44.entities.PushSubscription.list();
    const subscriptionMap = new Map(subscriptions.map(s => [s.user_email, s]));

    // Fetch user settings for preferences
    const allSettings = await base44.entities.UserSettings.list();
    const settingsMap = new Map(allSettings.map(s => [s.created_by, s]));

    // Fetch recent challenges and wellness content
    const challenges = await base44.entities.CompanyChallenge.list('-created_date', 50);
    const activeChallenge = challenges.find(c => {
      if (!c.end_date) return false;
      const endDate = new Date(c.end_date);
      return endDate > new Date();
    });

    // Wellness tips library
    const wellnessTips = [
      { fr: "Prenez 5 minutes pour respirer profondément", en: "Take 5 minutes for deep breathing" },
      { fr: "Une courte marche peut améliorer votre bien-être", en: "A short walk improves wellness" },
      { fr: "Hydratez-vous régulièrement", en: "Stay hydrated throughout the day" },
      { fr: "Prenez une pause loin de l'écran", en: "Take a screen break now" },
      { fr: "Connectez-vous avec un collègue", en: "Connect with a colleague" },
      { fr: "Journalisez vos pensées positives", en: "Journal about something positive" }
    ];

    let sentCount = 0;

    // Send reminders to each employee
    for (const employee of activeEmployees) {
      const settings = settingsMap.get(employee.user_email);
      const subscription = subscriptionMap.get(employee.user_email);

      // Skip if no subscription or reminders disabled
      if (!subscription || (settings?.mood_reminders === false)) continue;

      // Determine language preference
      const language = settings?.language || 'fr';

      // Build notification payload
      let notificationPayload = {
        title: language === 'fr' ? '🌱 Bien-être' : '🌱 Wellness',
        body: '',
        tag: 'engagement-reminder'
      };

      // Rotate between different reminder types
      const reminderType = Math.floor(Math.random() * 4);

      if (reminderType === 0 && activeChallenge) {
        // Challenge reminder
        notificationPayload.body = language === 'fr' 
          ? `Rejoignez le défi: ${activeChallenge.name}`
          : `Join challenge: ${activeChallenge.name}`;
        notificationPayload.tag = 'challenge-reminder';
      } else if (reminderType === 1) {
        // Wellness tip
        const tip = wellnessTips[Math.floor(Math.random() * wellnessTips.length)];
        notificationPayload.body = tip[language];
        notificationPayload.tag = 'wellness-tip';
      } else if (reminderType === 2) {
        // Mood check-in
        notificationPayload.body = language === 'fr'
          ? 'Comment vous sentez-vous aujourd\'hui?'
          : 'How are you feeling today?';
        notificationPayload.tag = 'mood-checkin';
      } else {
        // Engagement reminder
        notificationPayload.body = language === 'fr'
          ? 'Participez à votre bien-être'
          : 'Engage in your wellness journey';
        notificationPayload.tag = 'engagement-general';
      }

      // Send the push notification
      try {
        await base44.asServiceRole.integrations.Core.SendWebPush({
          subscription: {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth
            }
          },
          payload: notificationPayload
        });
        sentCount++;
      } catch (error) {
        // Log but don't stop for individual failures
        console.error(`Failed to send push to ${employee.user_email}:`, error.message);
      }
    }

    return Response.json({
      success: true,
      sentCount,
      totalEmployees: activeEmployees.length,
      message: `Sent ${sentCount} engagement reminders`
    });
  } catch (error) {
    console.error('Error in sendEngagementReminders:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});