import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Checking badges for user:', user.email);

    // Get user progress
    let userProgress = await base44.entities.UserProgress.list();
    userProgress = userProgress.find(p => p.created_by === user.email);

    if (!userProgress) {
      console.log('No user progress found, creating one...');
      userProgress = await base44.entities.UserProgress.create({
        total_points: 0,
        level: 1,
        badges: [],
        current_streak: 0,
        longest_streak: 0,
        assessments_completed: 0,
        sessions_attended: 0,
        goals_achieved: 0
      });
    }

    const earnedBadgeIds = (userProgress.badges || []).map(b => b.id);
    const newBadges = [];
    let totalPoints = userProgress.total_points || 0;

    // Get user data
    const moodEntries = await base44.entities.MoodEntry.filter({ created_by: user.email });
    const assessments = await base44.entities.WellnessAssessment.filter({ created_by: user.email });
    const sessions = await base44.entities.TherapySession.filter({ created_by: user.email });
    const goals = await base44.entities.MentalHealthGoal.filter({ created_by: user.email });
    const treatmentPlans = await base44.entities.TreatmentPlan.filter({ created_by: user.email });

    console.log('User stats:', {
      moodEntries: moodEntries.length,
      assessments: assessments.length,
      sessions: sessions.length,
      goals: goals.length,
      treatmentPlans: treatmentPlans.length
    });

    // Badge definitions
    const badgeChecks = [
      {
        id: 'first_mood_entry',
        name_fr: 'Premier Pas',
        name_en: 'First Step',
        description_fr: "Enregistrez votre première entrée d'humeur",
        description_en: 'Record your first mood entry',
        icon: 'Heart',
        points: 10,
        condition: () => moodEntries.length >= 1
      },
      {
        id: 'streak_7',
        name_fr: 'Semaine Engagée',
        name_en: 'Engaged Week',
        description_fr: "7 jours consécutifs d'enregistrement d'humeur",
        description_en: '7 consecutive days of mood tracking',
        icon: 'Calendar',
        points: 50,
        condition: () => userProgress.current_streak >= 7
      },
      {
        id: 'first_assessment',
        name_fr: 'Auto-Évaluation',
        name_en: 'Self-Assessment',
        description_fr: 'Complétez votre première auto-évaluation',
        description_en: 'Complete your first self-assessment',
        icon: 'Brain',
        points: 20,
        condition: () => assessments.length >= 1
      },
      {
        id: 'therapy_starter',
        name_fr: 'Démarrage Thérapie',
        name_en: 'Therapy Start',
        description_fr: 'Assistez à votre première séance de thérapie',
        description_en: 'Attend your first therapy session',
        icon: 'Star',
        points: 30,
        condition: () => sessions.filter(s => s.status === 'completed').length >= 1
      },
      {
        id: 'goal_setter',
        name_fr: 'Objectif Posé',
        name_en: 'Goal Setter',
        description_fr: 'Créez votre premier objectif',
        description_en: 'Create your first goal',
        icon: 'Target',
        points: 15,
        condition: () => goals.length >= 1
      },
      {
        id: 'plan_creator',
        name_fr: "Plan d'Action",
        name_en: 'Action Plan',
        description_fr: 'Générez votre premier plan de traitement',
        description_en: 'Generate your first treatment plan',
        icon: 'Zap',
        points: 25,
        condition: () => treatmentPlans.length >= 1
      }
    ];

    // Check each badge
    for (const badge of badgeChecks) {
      if (!earnedBadgeIds.includes(badge.id) && badge.condition()) {
        console.log(`Awarding badge: ${badge.id}`);
        newBadges.push({
          id: badge.id,
          name: badge.name_fr,
          description: badge.description_fr,
          icon: badge.icon,
          earned_date: new Date().toISOString()
        });
        totalPoints += badge.points;
      }
    }

    // Update user progress if new badges earned
    if (newBadges.length > 0) {
      const updatedBadges = [...(userProgress.badges || []), ...newBadges];
      const newLevel = Math.floor(totalPoints / 50) + 1;

      await base44.entities.UserProgress.update(userProgress.id, {
        badges: updatedBadges,
        total_points: totalPoints,
        level: newLevel,
        assessments_completed: assessments.length,
        sessions_attended: sessions.filter(s => s.status === 'completed').length,
        goals_achieved: goals.filter(g => g.status === 'completed').length
      });

      console.log(`Awarded ${newBadges.length} new badges!`);

      return Response.json({
        success: true,
        new_badges: newBadges,
        total_badges: updatedBadges.length,
        total_points: totalPoints,
        level: newLevel
      });
    }

    console.log('No new badges to award');

    return Response.json({
      success: true,
      new_badges: [],
      total_badges: (userProgress.badges || []).length,
      total_points: totalPoints,
      level: userProgress.level || 1
    });

  } catch (error) {
    console.error('Error in awardBadges:', error);
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
});