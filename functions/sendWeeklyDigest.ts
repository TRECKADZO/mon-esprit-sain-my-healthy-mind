import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // This function can be called by a scheduler (cron) or manually
    const { user_email, language = 'fr' } = await req.json();
    
    let users;
    if (user_email) {
      // Single user digest
      const user = await base44.auth.me();
      if (!user || user.email !== user_email) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }
      users = [user];
    } else {
      // Batch digest for all users (admin only)
      const requestUser = await base44.auth.me();
      if (!requestUser || requestUser.role !== 'admin') {
        return Response.json({ error: 'Admin access required for batch digest' }, { status: 403 });
      }
      users = await base44.asServiceRole.entities.User.list();
    }
    
    const results = [];
    
    for (const user of users) {
      try {
        // Check user settings for digest preference
        const settings = await base44.asServiceRole.entities.UserSettings.filter({
          created_by: user.email
        });
        
        if (settings.length > 0 && settings[0].wellness_tips === false) {
          continue; // User opted out of tips/digests
        }
        
        const userLang = settings[0]?.language || language;
        
        // Get user's data from the past week
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        const [moodEntries, assessments, goals, sessions] = await Promise.all([
          base44.asServiceRole.entities.MoodEntry.filter({ created_by: user.email }, '-date', 30),
          base44.asServiceRole.entities.WellnessAssessment.filter({ created_by: user.email }, '-date', 10),
          base44.asServiceRole.entities.MentalHealthGoal.filter({ created_by: user.email, status: 'active' }),
          base44.asServiceRole.entities.TherapySession.filter({ created_by: user.email }, '-session_date', 5)
        ]);
        
        // Filter to this week
        const weekMoods = moodEntries.filter(m => new Date(m.date) >= oneWeekAgo);
        const weekAssessments = assessments.filter(a => new Date(a.date) >= oneWeekAgo);
        
        // Skip if no activity
        if (weekMoods.length === 0 && weekAssessments.length === 0) {
          continue;
        }
        
        // Calculate stats
        const moodCounts = {};
        let totalIntensity = 0;
        weekMoods.forEach(m => {
          moodCounts[m.primary_mood] = (moodCounts[m.primary_mood] || 0) + 1;
          totalIntensity += m.overall_intensity || 5;
        });
        
        const avgIntensity = weekMoods.length > 0 ? (totalIntensity / weekMoods.length).toFixed(1) : 'N/A';
        const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
        
        const moodLabels = {
          fr: { joyful: 'Joyeux', happy: 'Heureux', calm: 'Calme', neutral: 'Neutre', anxious: 'Anxieux', sad: 'Triste', stressed: 'Stressé', angry: 'En colère' },
          en: { joyful: 'Joyful', happy: 'Happy', calm: 'Calm', neutral: 'Neutral', anxious: 'Anxious', sad: 'Sad', stressed: 'Stressed', angry: 'Angry' }
        };
        
        // Generate personalized tip
        const tipPrompt = userLang === 'fr' 
          ? `Génère un conseil de bien-être personnalisé court (max 50 mots) pour quelqu'un dont l'humeur dominante cette semaine était "${dominantMood ? moodLabels.fr[dominantMood[0]] : 'neutre'}" avec une intensité moyenne de ${avgIntensity}/10.`
          : `Generate a short personalized wellness tip (max 50 words) for someone whose dominant mood this week was "${dominantMood ? moodLabels.en[dominantMood[0]] : 'neutral'}" with an average intensity of ${avgIntensity}/10.`;
        
        const tipResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt: tipPrompt,
          response_json_schema: {
            type: "object",
            properties: {
              tip: { type: "string" }
            },
            required: ["tip"]
          }
        });
        
        // Build email content
        const emailSubject = userLang === 'fr' 
          ? `📊 Votre résumé bien-être de la semaine`
          : `📊 Your weekly wellness summary`;
        
        const emailBody = userLang === 'fr' ? `
Bonjour ${user.full_name || ''}!

Voici votre résumé de bien-être pour la semaine écoulée:

📅 ACTIVITÉ
• ${weekMoods.length} entrées dans votre journal d'humeur
• ${weekAssessments.length} évaluation(s) complétée(s)
• ${goals.length} objectif(s) actif(s)

😊 HUMEUR
• Humeur dominante: ${dominantMood ? moodLabels.fr[dominantMood[0]] : 'Non disponible'}
• Intensité moyenne: ${avgIntensity}/10

💡 CONSEIL DE LA SEMAINE
${tipResult.tip}

${goals.length > 0 ? `🎯 VOS OBJECTIFS EN COURS
${goals.map(g => `• ${g.title}: ${g.progress_percentage || 0}% complété`).join('\n')}` : ''}

Continuez à prendre soin de vous!

À bientôt,
L'équipe MonEspritSain
        `.trim() : `
Hello ${user.full_name || ''}!

Here's your wellness summary for the past week:

📅 ACTIVITY
• ${weekMoods.length} mood journal entries
• ${weekAssessments.length} assessment(s) completed
• ${goals.length} active goal(s)

😊 MOOD
• Dominant mood: ${dominantMood ? moodLabels.en[dominantMood[0]] : 'Not available'}
• Average intensity: ${avgIntensity}/10

💡 TIP OF THE WEEK
${tipResult.tip}

${goals.length > 0 ? `🎯 YOUR ACTIVE GOALS
${goals.map(g => `• ${g.title}: ${g.progress_percentage || 0}% complete`).join('\n')}` : ''}

Keep taking care of yourself!

Best,
The MonEspritSain Team
        `.trim();
        
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: emailSubject,
          body: emailBody
        });
        
        results.push({
          email: user.email,
          status: 'sent',
          mood_entries: weekMoods.length,
          assessments: weekAssessments.length
        });
        
      } catch (userError) {
        console.error(`Error processing user ${user.email}:`, userError);
        results.push({
          email: user.email,
          status: 'error',
          error: userError.message
        });
      }
    }
    
    return Response.json({
      success: true,
      processed: results.length,
      sent: results.filter(r => r.status === 'sent').length,
      errors: results.filter(r => r.status === 'error').length,
      details: results
    });
    
  } catch (error) {
    console.error('Weekly digest error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});