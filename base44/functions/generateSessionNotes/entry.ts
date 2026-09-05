import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Verify user is a specialist
    if (user.profile_type !== 'specialist') {
      return Response.json({ error: 'Only specialists can generate session notes' }, { status: 403 });
    }
    
    const { 
      patient_email, 
      session_date, 
      session_type,
      key_points = [],
      mood_observed,
      topics_discussed = [],
      language = 'fr'
    } = await req.json();
    
    if (!patient_email) {
      return Response.json({ error: 'patient_email is required' }, { status: 400 });
    }
    
    // IDOR protection: verify the specialist is actively linked to this patient
    const patientLinks = await base44.entities.PatientTherapistLink.filter({
      therapist_email: user.email,
      patient_email: patient_email,
      status: 'active'
    });

    if (!patientLinks || patientLinks.length === 0) {
      return Response.json({ error: 'You are not authorized to access this patient\'s data' }, { status: 403 });
    }
    
    // Get patient's recent data
    const [moodEntries, assessments, previousSessions, goals] = await Promise.all([
      base44.asServiceRole.entities.MoodEntry.filter({ created_by: patient_email }, '-date', 10),
      base44.asServiceRole.entities.WellnessAssessment.filter({ created_by: patient_email }, '-date', 5),
      base44.asServiceRole.entities.TherapySession.filter({ created_by: patient_email }, '-session_date', 5),
      base44.asServiceRole.entities.MentalHealthGoal.filter({ created_by: patient_email, status: 'active' })
    ]);
    
    // Build context
    let patientContext = '';
    
    if (moodEntries.length > 0) {
      const moodTrend = moodEntries.map(m => `${m.date}: ${m.primary_mood} (${m.overall_intensity}/10)`).join(', ');
      patientContext += `Historique d'humeur récent: ${moodTrend}\n`;
    }
    
    if (assessments.length > 0) {
      const assessmentSummary = assessments.map(a => `${a.assessment_type}: ${a.total_score} (${a.severity_level})`).join(', ');
      patientContext += `Évaluations récentes: ${assessmentSummary}\n`;
    }
    
    if (goals.length > 0) {
      patientContext += `Objectifs actifs: ${goals.map(g => `${g.title} (${g.progress_percentage}%)`).join(', ')}\n`;
    }
    
    const prompt = language === 'fr' ? `
Tu es un assistant pour un professionnel de santé mentale. Génère des notes de session structurées et professionnelles.

Contexte du patient:
${patientContext || 'Pas de données historiques disponibles.'}

Informations de la session:
- Date: ${session_date || 'Non spécifiée'}
- Type: ${session_type || 'Non spécifié'}
- Humeur observée: ${mood_observed || 'Non spécifiée'}
- Points clés: ${key_points.length > 0 ? key_points.join(', ') : 'Non spécifiés'}
- Thèmes abordés: ${topics_discussed.length > 0 ? topics_discussed.join(', ') : 'Non spécifiés'}

Génère des notes de session professionnelles incluant:
1. Résumé de la session
2. Observations cliniques
3. Progrès par rapport aux objectifs
4. Points d'attention
5. Plan pour la prochaine session
6. Recommandations pour le patient
` : `
You are an assistant for a mental health professional. Generate structured, professional session notes.

Patient context:
${patientContext || 'No historical data available.'}

Session information:
- Date: ${session_date || 'Not specified'}
- Type: ${session_type || 'Not specified'}
- Observed mood: ${mood_observed || 'Not specified'}
- Key points: ${key_points.length > 0 ? key_points.join(', ') : 'Not specified'}
- Topics discussed: ${topics_discussed.length > 0 ? topics_discussed.join(', ') : 'Not specified'}

Generate professional session notes including:
1. Session summary
2. Clinical observations
3. Progress toward goals
4. Areas of concern
5. Plan for next session
6. Recommendations for patient
`;
    
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          session_summary: { type: "string" },
          clinical_observations: { type: "string" },
          progress_assessment: { type: "string" },
          areas_of_concern: {
            type: "array",
            items: { type: "string" }
          },
          next_session_plan: { type: "string" },
          patient_recommendations: {
            type: "array",
            items: { type: "string" }
          },
          follow_up_tasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                task: { type: "string" },
                priority: { type: "string" },
                due: { type: "string" }
              }
            }
          },
          risk_assessment: {
            type: "object",
            properties: {
              level: { type: "string", enum: ["low", "moderate", "high"] },
              notes: { type: "string" }
            }
          }
        },
        required: ["session_summary", "clinical_observations"]
      }
    });
    
    return Response.json({
      success: true,
      notes: result,
      generated_at: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Session notes generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});