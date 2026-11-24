import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

// Cellule CSV sûre : neutralise les formules (=, +, -, @, tabulation, retour
// chariot) et échappe les guillemets, pour qu'une valeur saisie par
// l'utilisateur ne s'exécute pas à l'ouverture du fichier dans un tableur.
function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { format = 'json', include_all = true, language = 'fr' } = await req.json();
    
    // Fetch all user data
    const [
      moodEntries,
      assessments,
      goals,
      sessions,
      treatmentPlans,
      settings,
      progress
    ] = await Promise.all([
      base44.entities.MoodEntry.list('-date'),
      base44.entities.WellnessAssessment.list('-date'),
      base44.entities.MentalHealthGoal.list('-created_date'),
      base44.entities.TherapySession.list('-session_date'),
      base44.entities.TreatmentPlan.list('-created_date'),
      base44.entities.UserSettings.list(),
      base44.entities.UserProgress.list()
    ]);
    
    const exportData = {
      export_info: {
        user_email: user.email,
        user_name: user.full_name,
        export_date: new Date().toISOString(),
        app: 'MonEspritSain'
      },
      mood_journal: {
        total_entries: moodEntries.length,
        entries: moodEntries.map(entry => ({
          date: entry.date,
          primary_mood: entry.primary_mood,
          emotions: entry.emotions,
          intensity: entry.overall_intensity,
          sleep_hours: entry.sleep_hours,
          sleep_quality: entry.sleep_quality,
          energy_level: entry.energy_level,
          activities: entry.activities,
          triggers: entry.triggers,
          notes: entry.notes,
          daily_summary: entry.daily_summary
        }))
      },
      assessments: {
        total: assessments.length,
        records: assessments.map(a => ({
          date: a.date,
          type: a.assessment_type,
          score: a.total_score,
          severity: a.severity_level,
          recommendations: a.recommendations
        }))
      },
      goals: {
        total: goals.length,
        active: goals.filter(g => g.status === 'active').length,
        completed: goals.filter(g => g.status === 'completed').length,
        records: goals.map(g => ({
          title: g.title,
          description: g.description,
          category: g.category,
          status: g.status,
          progress: g.progress_percentage,
          start_date: g.start_date,
          target_date: g.target_date,
          milestones: g.milestones,
          subtasks: g.subtasks
        }))
      },
      therapy_sessions: {
        total: sessions.length,
        records: sessions.map(s => ({
          date: s.session_date,
          type: s.session_type,
          status: s.status,
          duration: s.duration_minutes,
          therapist: s.therapist_name,
          notes: s.notes
        }))
      },
      treatment_plans: treatmentPlans.map(p => ({
        title: p.title,
        status: p.status,
        start_date: p.start_date,
        goals: p.goals,
        activities: p.activities
      })),
      progress: progress[0] ? {
        total_points: progress[0].total_points,
        level: progress[0].level,
        badges: progress[0].badges,
        current_streak: progress[0].current_streak,
        longest_streak: progress[0].longest_streak,
        assessments_completed: progress[0].assessments_completed,
        sessions_attended: progress[0].sessions_attended,
        goals_achieved: progress[0].goals_achieved
      } : null,
      settings: settings[0] ? {
        language: settings[0].language,
        mood_reminders: settings[0].mood_reminders,
        reminder_time: settings[0].reminder_time,
        wellness_tips: settings[0].wellness_tips
      } : null
    };
    
    if (format === 'json') {
      return new Response(JSON.stringify(exportData, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename=mes-donnees-${new Date().toISOString().split('T')[0]}.json`
        }
      });
    }
    
    // CSV format - flatten data
    if (format === 'csv') {
      let csv = '';
      
      // Mood entries CSV
      csv += 'JOURNAL D\'HUMEUR\n';
      csv += 'Date,Humeur,Intensité,Sommeil (h),Qualité sommeil,Énergie,Activités,Déclencheurs\n';
      moodEntries.forEach(entry => {
        csv += [
          csvCell(entry.date),
          csvCell(entry.primary_mood),
          csvCell(entry.overall_intensity),
          csvCell(entry.sleep_hours),
          csvCell(entry.sleep_quality),
          csvCell(entry.energy_level),
          csvCell((entry.activities || []).join('; ')),
          csvCell((entry.triggers || []).join('; '))
        ].join(',') + '\n';
      });
      
      csv += '\nÉVALUATIONS\n';
      csv += 'Date,Type,Score,Sévérité\n';
      assessments.forEach(a => {
        csv += [
          csvCell(a.date),
          csvCell(a.assessment_type),
          csvCell(a.total_score),
          csvCell(a.severity_level)
        ].join(',') + '\n';
      });
      
      csv += '\nOBJECTIFS\n';
      csv += 'Titre,Catégorie,Statut,Progression,Date début,Date cible\n';
      goals.forEach(g => {
        csv += [
          csvCell(g.title),
          csvCell(g.category),
          csvCell(g.status),
          csvCell(`${g.progress_percentage || 0}%`),
          csvCell(g.start_date),
          csvCell(g.target_date)
        ].join(',') + '\n';
      });
      
      csv += '\nSESSIONS\n';
      csv += 'Date,Type,Statut,Durée,Thérapeute\n';
      sessions.forEach(s => {
        csv += [
          csvCell(s.session_date),
          csvCell(s.session_type),
          csvCell(s.status),
          csvCell(s.duration_minutes),
          csvCell(s.therapist_name)
        ].join(',') + '\n';
      });
      
      return new Response(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename=mes-donnees-${new Date().toISOString().split('T')[0]}.csv`
        }
      });
    }
    
    return Response.json({ error: 'Unsupported format' }, { status: 400 });
    
  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});