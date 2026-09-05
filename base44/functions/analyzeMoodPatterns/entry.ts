import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { days = 30, language = 'fr' } = await req.json();
    
    // Fetch mood entries
    const moodEntries = await base44.entities.MoodEntry.list('-date', days);
    
    if (moodEntries.length < 5) {
      return Response.json({ 
        error: language === 'fr' 
          ? 'Pas assez de données pour l\'analyse (minimum 5 entrées)' 
          : 'Not enough data for analysis (minimum 5 entries)',
        entries_count: moodEntries.length
      }, { status: 400 });
    }
    
    // Calculate basic statistics
    const moodCounts = {};
    const dailyIntensities = {};
    const weekdayMoods = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    const triggers = {};
    const activities = {};
    
    moodEntries.forEach(entry => {
      // Count moods
      moodCounts[entry.primary_mood] = (moodCounts[entry.primary_mood] || 0) + 1;
      
      // Track intensity by day
      const date = entry.date;
      dailyIntensities[date] = entry.overall_intensity || 5;
      
      // Track by weekday
      const dayOfWeek = new Date(entry.date).getDay();
      weekdayMoods[dayOfWeek].push({
        mood: entry.primary_mood,
        intensity: entry.overall_intensity || 5
      });
      
      // Track triggers
      if (entry.triggers) {
        entry.triggers.forEach(t => {
          triggers[t] = (triggers[t] || 0) + 1;
        });
      }
      
      // Track activities
      if (entry.activities) {
        entry.activities.forEach(a => {
          activities[a] = (activities[a] || 0) + 1;
        });
      }
    });
    
    // Prepare data for AI analysis
    const dataForAnalysis = {
      total_entries: moodEntries.length,
      mood_distribution: moodCounts,
      average_intensity: moodEntries.reduce((sum, e) => sum + (e.overall_intensity || 5), 0) / moodEntries.length,
      top_triggers: Object.entries(triggers).sort((a, b) => b[1] - a[1]).slice(0, 5),
      top_activities: Object.entries(activities).sort((a, b) => b[1] - a[1]).slice(0, 5),
      weekday_patterns: Object.entries(weekdayMoods).map(([day, entries]) => ({
        day: parseInt(day),
        avg_intensity: entries.length > 0 
          ? entries.reduce((sum, e) => sum + e.intensity, 0) / entries.length 
          : null,
        dominant_mood: entries.length > 0 
          ? entries.reduce((acc, e) => {
              acc[e.mood] = (acc[e.mood] || 0) + 1;
              return acc;
            }, {})
          : null
      })),
      sleep_correlation: moodEntries.filter(e => e.sleep_hours).map(e => ({
        sleep: e.sleep_hours,
        mood: e.primary_mood,
        intensity: e.overall_intensity
      }))
    };
    
    const prompt = language === 'fr' ? `
Analyse ces données d'humeur et identifie des patterns significatifs:

${JSON.stringify(dataForAnalysis, null, 2)}

Fournis une analyse détaillée incluant:
1. Tendances générales d'humeur
2. Patterns hebdomadaires (jours meilleurs/pires)
3. Impact des activités sur l'humeur
4. Déclencheurs principaux identifiés
5. Corrélation sommeil-humeur si données disponibles
6. Recommandations personnalisées basées sur les patterns
7. Prédiction de l'évolution probable si rien ne change
` : `
Analyze this mood data and identify significant patterns:

${JSON.stringify(dataForAnalysis, null, 2)}

Provide a detailed analysis including:
1. General mood trends
2. Weekly patterns (better/worse days)
3. Impact of activities on mood
4. Main triggers identified
5. Sleep-mood correlation if data available
6. Personalized recommendations based on patterns
7. Prediction of likely evolution if nothing changes
`;
    
    const analysis = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          overall_trend: {
            type: "string",
            enum: ["improving", "stable", "declining", "fluctuating"]
          },
          trend_description: { type: "string" },
          weekly_patterns: {
            type: "object",
            properties: {
              best_days: { type: "array", items: { type: "string" } },
              worst_days: { type: "array", items: { type: "string" } },
              pattern_description: { type: "string" }
            }
          },
          triggers_analysis: {
            type: "object",
            properties: {
              main_negative_triggers: { type: "array", items: { type: "string" } },
              main_positive_triggers: { type: "array", items: { type: "string" } },
              insights: { type: "string" }
            }
          },
          activities_impact: {
            type: "object",
            properties: {
              beneficial_activities: { type: "array", items: { type: "string" } },
              activities_to_increase: { type: "array", items: { type: "string" } },
              insights: { type: "string" }
            }
          },
          sleep_analysis: {
            type: "object",
            properties: {
              correlation_strength: { type: "string" },
              optimal_hours: { type: "number" },
              insights: { type: "string" }
            }
          },
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                category: { type: "string" },
                recommendation: { type: "string" },
                priority: { type: "string", enum: ["high", "medium", "low"] }
              }
            }
          },
          forecast: {
            type: "object",
            properties: {
              next_week_prediction: { type: "string" },
              confidence: { type: "string" },
              factors: { type: "array", items: { type: "string" } }
            }
          },
          wellness_score: {
            type: "number",
            minimum: 0,
            maximum: 100
          }
        },
        required: ["overall_trend", "recommendations", "wellness_score"]
      }
    });
    
    // Save pattern analysis
    await base44.entities.MoodPattern.create({
      analysis_date: new Date().toISOString(),
      period_days: days,
      entries_analyzed: moodEntries.length,
      overall_trend: analysis.overall_trend,
      wellness_score: analysis.wellness_score,
      recommendations: analysis.recommendations,
      full_analysis: analysis
    });
    
    return Response.json({
      success: true,
      analysis,
      data_summary: {
        entries_analyzed: moodEntries.length,
        period_days: days,
        date_range: {
          start: moodEntries[moodEntries.length - 1]?.date,
          end: moodEntries[0]?.date
        }
      }
    });
    
  } catch (error) {
    console.error('Mood analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});