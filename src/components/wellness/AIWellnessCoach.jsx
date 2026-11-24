import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Sparkles, 
  Heart, 
  Target, 
  TrendingUp, 
  Lightbulb, 
  Play, 
  RefreshCw, 
  Loader2,
  BookOpen,
  Wind,
  Calendar,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Minus,
  Activity,
  Brain,
  ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Coach Bien-être IA",
    subtitle: "Votre guide personnel",
    dailyTip: "Conseil du jour",
    motivation: "Message motivant",
    guidedExercise: "Exercice guidé",
    refresh: "Actualiser",
    startExercise: "Commencer",
    loading: "Génération...",
    resources: "Ressources recommandées",
    weeklyReview: "Résumé hebdomadaire",
    focusAreas: "Focus cette semaine",
    breathingExercise: "Exercice de respiration",
    meditation: "Méditation guidée",
    noData: "Pas encore assez de données",
    viewResource: "Voir",
    tabs: {
      today: "Aujourd'hui",
      resources: "Ressources",
      weekly: "Hebdo",
      exercises: "Exercices"
    },
    exerciseTypes: {
      breathing: "Respiration",
      meditation: "Méditation",
      gratitude: "Gratitude",
      mindfulness: "Pleine conscience",
      stretching: "Étirement"
    },
    breathingTypes: {
      box: "Box Breathing (Équilibre)",
      fourSevenEight: "4-7-8 (Calme profond)",
      energizing: "Énergisant",
      stress: "Anti-stress"
    },
    meditationTypes: {
      anchoring: "Ancrage",
      compassion: "Auto-compassion",
      bodyscan: "Body Scan",
      visualization: "Visualisation"
    },
    mood: "Humeur",
    trend: "Tendance",
    improving: "En amélioration",
    declining: "En baisse",
    stable: "Stable",
    triggers: "Déclencheurs",
    achievements: "Réussites",
    recommendations: "Recommandations"
  },
  en: {
    title: "AI Wellness Coach",
    subtitle: "Your personal guide",
    dailyTip: "Daily tip",
    motivation: "Motivational message",
    guidedExercise: "Guided exercise",
    refresh: "Refresh",
    startExercise: "Start",
    loading: "Generating...",
    resources: "Recommended resources",
    weeklyReview: "Weekly summary",
    focusAreas: "Focus this week",
    breathingExercise: "Breathing exercise",
    meditation: "Guided meditation",
    noData: "Not enough data yet",
    viewResource: "View",
    tabs: {
      today: "Today",
      resources: "Resources",
      weekly: "Weekly",
      exercises: "Exercises"
    },
    exerciseTypes: {
      breathing: "Breathing",
      meditation: "Meditation",
      gratitude: "Gratitude",
      mindfulness: "Mindfulness",
      stretching: "Stretching"
    },
    breathingTypes: {
      box: "Box Breathing (Balance)",
      fourSevenEight: "4-7-8 (Deep calm)",
      energizing: "Energizing",
      stress: "Anti-stress"
    },
    meditationTypes: {
      anchoring: "Grounding",
      compassion: "Self-compassion",
      bodyscan: "Body Scan",
      visualization: "Visualization"
    },
    mood: "Mood",
    trend: "Trend",
    improving: "Improving",
    declining: "Declining",
    stable: "Stable",
    triggers: "Triggers",
    achievements: "Achievements",
    recommendations: "Recommendations"
  }
};

export default function AIWellnessCoach({ language = "fr" }) {
  const [coachingData, setCoachingData] = useState(null);
  const [selectedBreathing, setSelectedBreathing] = useState(null);
  const [selectedMeditation, setSelectedMeditation] = useState(null);
  const t = translations[language];

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 10),
    initialData: [],
  });

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.list(),
    initialData: [],
  });

  const { data: resources } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
    initialData: [],
  });

  const generateCoachingMutation = useMutation({
    mutationFn: async () => {
      const context = buildUserContext();
      const recentMood = moodEntries[0];
      const recentAssessment = assessments[0];

      const prompt = `Tu es un coach de bien-être mental expert et empathique.

CONTEXTE UTILISATEUR:
${context}

GÉNÈRE une réponse JSON complète avec:
1. Un conseil de bien-être personnalisé (2-3 phrases)
2. Un message motivant encourageant
3. Un exercice guidé adapté
4. 3 recommandations de ressources spécifiques (avec pourquoi elles sont pertinentes)
5. Un résumé hebdomadaire avec analyse
6. 3 focus areas pour la semaine prochaine

Sois empathique, actionnable et encourageant. ${language === 'fr' ? 'Réponds en français.' : 'Respond in English.'}

Format JSON:
{
  "daily_tip": "conseil personnalisé",
  "motivation": "message motivant",
  "exercise": {
    "title": "Titre",
    "type": "breathing/meditation/gratitude/mindfulness",
    "duration": "5-10 min",
    "steps": ["étape 1", "étape 2", "étape 3"]
  },
  "resource_recommendations": [
    {
      "category": "anxiety/depression/stress/mindfulness/sleep",
      "reason": "pourquoi cette ressource est recommandée",
      "priority": "high/medium/low"
    }
  ],
  "weekly_summary": {
    "mood_analysis": "analyse de l'humeur sur 7 jours",
    "key_triggers": ["trigger1", "trigger2"],
    "improvements": ["amélioration1", "amélioration2"],
    "challenges": ["défi1", "défi2"]
  },
  "focus_areas": [
    {
      "area": "domaine de focus",
      "action": "action concrète",
      "impact": "impact attendu"
    }
  ]
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            daily_tip: { type: "string" },
            motivation: { type: "string" },
            exercise: {
              type: "object",
              properties: {
                title: { type: "string" },
                type: { type: "string" },
                duration: { type: "string" },
                steps: { type: "array", items: { type: "string" } }
              }
            },
            resource_recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: { type: "string" },
                  reason: { type: "string" },
                  priority: { type: "string" }
                }
              }
            },
            weekly_summary: {
              type: "object",
              properties: {
                mood_analysis: { type: "string" },
                key_triggers: { type: "array", items: { type: "string" } },
                improvements: { type: "array", items: { type: "string" } },
                challenges: { type: "array", items: { type: "string" } }
              }
            },
            focus_areas: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  area: { type: "string" },
                  action: { type: "string" },
                  impact: { type: "string" }
                }
              }
            }
          }
        }
      });

      return response;
    },
    onSuccess: (data) => {
      setCoachingData(data);
      localStorage.setItem('wellness_coaching', JSON.stringify({
        data,
        timestamp: new Date().toISOString()
      }));
    },
  });

  const buildUserContext = () => {
    let context = "";

    // Mood analysis (last 7 days)
    if (moodEntries.length > 0) {
      const last7Days = moodEntries.slice(0, 7);
      const avgMood = last7Days.reduce((sum, entry) => sum + entry.intensity, 0) / last7Days.length;
      const moodTrend = last7Days.length >= 2 
        ? last7Days[0].intensity - last7Days[last7Days.length - 1].intensity 
        : 0;
      
      context += `HUMEUR (7 derniers jours):\n`;
      context += `- Moyenne: ${avgMood.toFixed(1)}/10\n`;
      context += `- Tendance: ${moodTrend > 1 ? 'amélioration' : moodTrend < -1 ? 'baisse' : 'stable'}\n`;
      context += `- Humeurs récentes: ${last7Days.slice(0, 3).map(e => e.mood).join(', ')}\n`;

      const allTriggers = [];
      last7Days.forEach(entry => {
        if (entry.triggers) allTriggers.push(...entry.triggers);
      });
      if (allTriggers.length > 0) {
        const triggerCounts = {};
        allTriggers.forEach(t => triggerCounts[t] = (triggerCounts[t] || 0) + 1);
        const topTriggers = Object.entries(triggerCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([trigger]) => trigger);
        context += `- Déclencheurs fréquents: ${topTriggers.join(', ')}\n`;
      }
    }

    // Latest assessment
    if (assessments.length > 0) {
      const latest = assessments[0];
      context += `\nÉVALUATION RÉCENTE (${latest.assessment_type}):\n`;
      context += `- Score: ${latest.total_score}\n`;
      context += `- Sévérité: ${latest.severity_level}\n`;
    }

    // Treatment plan
    const activePlan = treatmentPlans.find(p => p.status === 'active');
    if (activePlan) {
      context += `\nPLAN DE TRAITEMENT:\n`;
      context += `- Titre: ${activePlan.title}\n`;
      context += `- Focus: ${activePlan.primary_focus?.join(', ')}\n`;
      context += `- Progression: ${activePlan.completion_percentage}%\n`;
      context += `- Bien-être: ${activePlan.wellness_baseline} → ${activePlan.current_wellness}\n`;
    }

    // Goals
    const activeGoals = goals.filter(g => g.status === 'active');
    if (activeGoals.length > 0) {
      context += `\nOBJECTIFS ACTIFS (${activeGoals.length}):\n`;
      activeGoals.slice(0, 3).forEach(goal => {
        context += `- ${goal.title}: ${goal.progress_percentage}%\n`;
      });
    }

    return context || "Nouvel utilisateur, peu de données historiques.";
  };

  // Adaptive breathing exercises based on mood
  const getBreathingExercise = () => {
    const recentMood = moodEntries[0];
    const avgIntensity = moodEntries.slice(0, 3).reduce((sum, e) => sum + e.intensity, 0) / Math.min(3, moodEntries.length);

    if (recentMood?.mood === 'anxious' || recentMood?.mood === 'stressed' || avgIntensity > 7) {
      return {
        type: 'fourSevenEight',
        title: language === 'fr' ? 'Respiration 4-7-8 (Calme Profond)' : '4-7-8 Breathing (Deep Calm)',
        description: language === 'fr' 
          ? 'Technique pour réduire l\'anxiété et le stress'
          : 'Technique to reduce anxiety and stress',
        steps: language === 'fr' ? [
          'Asseyez-vous confortablement, dos droit',
          'Expirez complètement par la bouche',
          'Inspirez par le nez en comptant jusqu\'à 4',
          'Retenez votre souffle en comptant jusqu\'à 7',
          'Expirez lentement par la bouche en comptant jusqu\'à 8',
          'Répétez 4 cycles complets'
        ] : [
          'Sit comfortably with straight back',
          'Exhale completely through mouth',
          'Inhale through nose counting to 4',
          'Hold breath counting to 7',
          'Exhale slowly through mouth counting to 8',
          'Repeat 4 complete cycles'
        ],
        duration: '3-5 min',
        color: 'from-blue-500 to-cyan-500'
      };
    } else if (recentMood?.mood === 'sad' || avgIntensity < 5) {
      return {
        type: 'energizing',
        title: language === 'fr' ? 'Respiration Énergisante' : 'Energizing Breathing',
        description: language === 'fr'
          ? 'Pour booster votre énergie et votre moral'
          : 'To boost your energy and mood',
        steps: language === 'fr' ? [
          'Tenez-vous debout, pieds écartés',
          'Inspirez rapidement et profondément par le nez',
          'Expirez avec force par la bouche',
          'Accélérez progressivement le rythme',
          'Continuez pendant 1-2 minutes',
          'Terminez par 3 respirations profondes lentes'
        ] : [
          'Stand with feet apart',
          'Inhale quickly and deeply through nose',
          'Exhale forcefully through mouth',
          'Gradually increase pace',
          'Continue for 1-2 minutes',
          'Finish with 3 slow deep breaths'
        ],
        duration: '2-3 min',
        color: 'from-orange-500 to-red-500'
      };
    } else {
      return {
        type: 'box',
        title: language === 'fr' ? 'Box Breathing (Équilibre)' : 'Box Breathing (Balance)',
        description: language === 'fr'
          ? 'Pour maintenir l\'équilibre et la clarté mentale'
          : 'To maintain balance and mental clarity',
        steps: language === 'fr' ? [
          'Asseyez-vous confortablement',
          'Inspirez par le nez en comptant jusqu\'à 4',
          'Retenez votre souffle en comptant jusqu\'à 4',
          'Expirez par la bouche en comptant jusqu\'à 4',
          'Pause poumons vides en comptant jusqu\'à 4',
          'Répétez 5-10 cycles'
        ] : [
          'Sit comfortably',
          'Inhale through nose counting to 4',
          'Hold breath counting to 4',
          'Exhale through mouth counting to 4',
          'Pause with empty lungs counting to 4',
          'Repeat 5-10 cycles'
        ],
        duration: '5 min',
        color: 'from-purple-500 to-pink-500'
      };
    }
  };

  // Adaptive meditation based on mood
  const getMeditation = () => {
    const recentMood = moodEntries[0];

    if (recentMood?.mood === 'anxious' || recentMood?.mood === 'stressed') {
      return {
        type: 'anchoring',
        title: language === 'fr' ? 'Méditation d\'Ancrage' : 'Grounding Meditation',
        description: language === 'fr'
          ? 'Reconnectez-vous au moment présent'
          : 'Reconnect with the present moment',
        steps: language === 'fr' ? [
          'Installez-vous confortablement, fermez les yeux',
          'Portez attention à 5 choses que vous entendez',
          'Identifiez 4 sensations sur votre corps',
          'Remarquez 3 choses que vous sentez (odorat)',
          'Prenez conscience de 2 émotions présentes',
          'Affirmez 1 vérité: "Je suis ici, maintenant"',
          'Respirez profondément 3 fois',
          'Ouvrez les yeux doucement'
        ] : [
          'Sit comfortably, close your eyes',
          'Notice 5 things you hear',
          'Identify 4 sensations in your body',
          'Observe 3 things you smell',
          'Notice 2 emotions present',
          'Affirm 1 truth: "I am here, now"',
          'Take 3 deep breaths',
          'Gently open your eyes'
        ],
        duration: '10 min',
        color: 'from-green-500 to-teal-500'
      };
    } else if (recentMood?.mood === 'sad') {
      return {
        type: 'compassion',
        title: language === 'fr' ? 'Méditation d\'Auto-Compassion' : 'Self-Compassion Meditation',
        description: language === 'fr'
          ? 'Cultivez la bienveillance envers vous-même'
          : 'Cultivate kindness toward yourself',
        steps: language === 'fr' ? [
          'Placez une main sur votre cœur',
          'Respirez calmement et régulièrement',
          'Répétez: "Je mérite la compassion"',
          'Visualisez-vous comme un enfant vulnérable',
          'Envoyez-vous de la tendresse et de l\'amour',
          'Répétez: "Je suis digne d\'amour"',
          'Sentez la chaleur dans votre poitrine',
          'Ouvrez les yeux quand vous êtes prêt'
        ] : [
          'Place hand on your heart',
          'Breathe calmly and regularly',
          'Repeat: "I deserve compassion"',
          'Visualize yourself as vulnerable child',
          'Send yourself tenderness and love',
          'Repeat: "I am worthy of love"',
          'Feel warmth in your chest',
          'Open eyes when ready'
        ],
        duration: '8 min',
        color: 'from-pink-500 to-rose-500'
      };
    } else {
      return {
        type: 'bodyscan',
        title: language === 'fr' ? 'Body Scan Relaxant' : 'Relaxing Body Scan',
        description: language === 'fr'
          ? 'Relâchez les tensions corporelles'
          : 'Release bodily tensions',
        steps: language === 'fr' ? [
          'Allongez-vous confortablement',
          'Concentrez-vous sur vos pieds, relâchez',
          'Remontez vers les jambes, détendez',
          'Relâchez le bassin et le ventre',
          'Détendez la poitrine et les épaules',
          'Relâchez les bras et les mains',
          'Détendez le cou et la mâchoire',
          'Scannez tout le corps, relâchez toute tension',
          'Respirez profondément 5 fois',
          'Étirez-vous doucement avant de vous lever'
        ] : [
          'Lie down comfortably',
          'Focus on feet, release',
          'Move up to legs, relax',
          'Release pelvis and belly',
          'Relax chest and shoulders',
          'Release arms and hands',
          'Relax neck and jaw',
          'Scan whole body, release all tension',
          'Breathe deeply 5 times',
          'Stretch gently before rising'
        ],
        duration: '12 min',
        color: 'from-indigo-500 to-purple-500'
      };
    }
  };

  // Get recommended resources based on mood and assessments
  const getRecommendedResources = () => {
    if (!coachingData?.resource_recommendations) return [];

    const recommended = [];
    coachingData.resource_recommendations.forEach(rec => {
      const matchingResources = resources.filter(r => {
        const categoryMatch = r.category.toLowerCase().includes(rec.category.toLowerCase());
        return categoryMatch;
      });

      if (matchingResources.length > 0) {
        recommended.push({
          ...matchingResources[0],
          reason: rec.reason,
          priority: rec.priority
        });
      }
    });

    return recommended.slice(0, 3);
  };

  // Load cached or generate
  useEffect(() => {
    const cached = localStorage.getItem('wellness_coaching');
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      const cacheAge = Date.now() - new Date(timestamp).getTime();
      const oneDay = 24 * 60 * 60 * 1000;

      if (cacheAge < oneDay) {
        setCoachingData(data);
        return;
      }
    }

    if (moodEntries.length >= 3) {
      generateCoachingMutation.mutate();
    }
  }, []);

  const breathingExercise = getBreathingExercise();
  const meditation = getMeditation();
  const recommendedResources = getRecommendedResources();

  if (generateCoachingMutation.isPending) {
    return (
      <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <CardContent className="p-8 md:p-12 text-center">
          <Loader2 className="w-12 h-12 md:w-16 md:h-16 text-purple-500 mx-auto mb-4 animate-spin" />
          <p className="text-sm md:text-base text-gray-600">{t.loading}</p>
        </CardContent>
      </Card>
    );
  }

  if (moodEntries.length < 3) {
    return (
      <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <CardContent className="p-8 md:p-12 text-center">
          <Sparkles className="w-12 h-12 md:w-16 md:h-16 text-purple-500 mx-auto mb-4" />
          <p className="text-sm md:text-base text-gray-600 mb-4">{t.noData}</p>
          <p className="text-xs md:text-sm text-gray-500">
            {language === 'fr' 
              ? 'Enregistrez au moins 3 entrées d\'humeur pour obtenir des conseils personnalisés'
              : 'Log at least 3 mood entries to get personalized advice'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 overflow-hidden relative">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-purple-200/20 rounded-full -translate-y-12 md:-translate-y-16 translate-x-12 md:translate-x-16" />
      <div className="absolute bottom-0 left-0 w-20 h-20 md:w-24 md:h-24 bg-pink-200/20 rounded-full translate-y-10 md:translate-y-12 -translate-x-10 md:-translate-x-12" />

      <CardHeader className="relative z-10 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-base md:text-xl">{t.title}</CardTitle>
              <p className="text-xs md:text-sm text-gray-600">{t.subtitle}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Générer de nouveaux conseils"
            onClick={() => generateCoachingMutation.mutate()}
            disabled={generateCoachingMutation.isPending}
            className="h-8 w-8 md:h-10 md:w-10"
          >
            <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${generateCoachingMutation.isPending ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="relative z-10">
        <Tabs defaultValue="today" className="space-y-3 md:space-y-4">
          <TabsList className="grid w-full grid-cols-4 bg-white/80 backdrop-blur-sm shadow-sm h-auto p-1">
            <TabsTrigger value="today" className="text-xs md:text-sm py-2 rounded-lg">
              {t.tabs.today}
            </TabsTrigger>
            <TabsTrigger value="exercises" className="text-xs md:text-sm py-2 rounded-lg">
              {t.tabs.exercises}
            </TabsTrigger>
            <TabsTrigger value="resources" className="text-xs md:text-sm py-2 rounded-lg">
              {t.tabs.resources}
            </TabsTrigger>
            <TabsTrigger value="weekly" className="text-xs md:text-sm py-2 rounded-lg">
              {t.tabs.weekly}
            </TabsTrigger>
          </TabsList>

          {/* Today Tab */}
          <TabsContent value="today" className="space-y-3 md:space-y-4">
            {coachingData && (
              <>
                {/* Daily Tip */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 md:p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200"
                >
                  <div className="flex items-start gap-2 md:gap-3">
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Lightbulb className="w-4 h-4 md:w-5 md:h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1 md:mb-2 flex items-center gap-2">
                        {t.dailyTip}
                        <Badge className="bg-blue-100 text-blue-700 text-xs">IA</Badge>
                      </h4>
                      <p className="text-xs md:text-sm text-gray-700 leading-relaxed">{coachingData.daily_tip}</p>
                    </div>
                  </div>
                </motion.div>

                {/* Motivation */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="p-3 md:p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-pink-200"
                >
                  <div className="flex items-start gap-2 md:gap-3">
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-pink-400 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Heart className="w-4 h-4 md:w-5 md:h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1 md:mb-2">{t.motivation}</h4>
                      <p className="text-xs md:text-sm text-gray-700 leading-relaxed italic">"{coachingData.motivation}"</p>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </TabsContent>

          {/* Exercises Tab */}
          <TabsContent value="exercises" className="space-y-3 md:space-y-4">
            {/* Breathing Exercise */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 md:p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-blue-200"
            >
              <div className="flex items-start gap-2 md:gap-3 mb-3">
                <div className={`w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br ${breathingExercise.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <Wind className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1">{breathingExercise.title}</h4>
                  <p className="text-xs md:text-sm text-gray-600 mb-2">{breathingExercise.description}</p>
                  <Badge variant="outline" className="text-xs">{breathingExercise.duration}</Badge>
                </div>
              </div>

              <div className="space-y-2 ml-0 md:ml-13">
                {breathingExercise.steps.map((step, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-5 h-5 md:w-6 md:h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-blue-600">{index + 1}</span>
                    </div>
                    <p className="text-xs md:text-sm text-gray-700 flex-1">{step}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Meditation */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-3 md:p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200"
            >
              <div className="flex items-start gap-2 md:gap-3 mb-3">
                <div className={`w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br ${meditation.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <Brain className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1">{meditation.title}</h4>
                  <p className="text-xs md:text-sm text-gray-600 mb-2">{meditation.description}</p>
                  <Badge variant="outline" className="text-xs">{meditation.duration}</Badge>
                </div>
              </div>

              <div className="space-y-2 ml-0 md:ml-13">
                {meditation.steps.map((step, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-5 h-5 md:w-6 md:h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-purple-600">{index + 1}</span>
                    </div>
                    <p className="text-xs md:text-sm text-gray-700 flex-1">{step}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-3 md:space-y-4">
            {recommendedResources.length > 0 ? (
              recommendedResources.map((resource, idx) => (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-3 md:p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200"
                >
                  <div className="flex items-start justify-between gap-2 md:gap-3 mb-2">
                    <div className="flex items-start gap-2 md:gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1 truncate">
                          {language === 'fr' ? resource.title_fr : resource.title_en}
                        </h4>
                        <p className="text-xs md:text-sm text-gray-600 mb-2 line-clamp-2">
                          {language === 'fr' ? resource.description_fr : resource.description_en}
                        </p>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={`text-xs ${
                            resource.priority === 'high' ? 'bg-red-100 text-red-800' :
                            resource.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {resource.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs capitalize">{resource.type}</Badge>
                        </div>
                        <p className="text-xs text-purple-700 italic">
                          💡 {resource.reason}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => window.location.href = `/ResourceDetail?id=${resource.id}`}
                    size="sm"
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs md:text-sm"
                  >
                    {t.viewResource}
                    <ExternalLink className="w-3 h-3 ml-2" />
                  </Button>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-400">
                  {language === 'fr' 
                    ? 'Actualisez pour obtenir des recommandations'
                    : 'Refresh to get recommendations'}
                </p>
              </div>
            )}
          </TabsContent>

          {/* Weekly Tab */}
          <TabsContent value="weekly" className="space-y-3 md:space-y-4">
            {coachingData?.weekly_summary ? (
              <>
                {/* Mood Analysis */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 md:p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-blue-200"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    <h4 className="font-bold text-sm md:text-base text-gray-900">{t.mood}</h4>
                  </div>
                  <p className="text-xs md:text-sm text-gray-700 leading-relaxed">
                    {coachingData.weekly_summary.mood_analysis}
                  </p>
                </motion.div>

                {/* Key Points */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Improvements */}
                  {coachingData.weekly_summary.improvements?.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="p-3 bg-white/80 backdrop-blur-sm rounded-xl border border-green-200"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <h5 className="font-bold text-sm text-gray-900">{t.improvements}</h5>
                      </div>
                      <ul className="space-y-1">
                        {coachingData.weekly_summary.improvements.map((item, idx) => (
                          <li key={idx} className="text-xs text-gray-700 flex items-start gap-1">
                            <span className="text-green-500">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}

                  {/* Triggers */}
                  {coachingData.weekly_summary.key_triggers?.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      className="p-3 bg-white/80 backdrop-blur-sm rounded-xl border border-orange-200"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-4 h-4 text-orange-600" />
                        <h5 className="font-bold text-sm text-gray-900">{t.triggers}</h5>
                      </div>
                      <ul className="space-y-1">
                        {coachingData.weekly_summary.key_triggers.map((trigger, idx) => (
                          <li key={idx} className="text-xs text-gray-700 flex items-start gap-1">
                            <span className="text-orange-500">⚠</span>
                            <span>{trigger}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </div>

                {/* Focus Areas */}
                {coachingData.focus_areas?.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-3 md:p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Target className="w-5 h-5 text-purple-600" />
                      <h4 className="font-bold text-sm md:text-base text-gray-900">{t.focusAreas}</h4>
                    </div>
                    <div className="space-y-3">
                      {coachingData.focus_areas.map((focus, idx) => (
                        <div key={idx} className="p-2 md:p-3 bg-purple-50 rounded-lg">
                          <h5 className="font-bold text-xs md:text-sm text-purple-900 mb-1">
                            {idx + 1}. {focus.area}
                          </h5>
                          <p className="text-xs text-gray-700 mb-1">
                            <strong>{language === 'fr' ? 'Action:' : 'Action:'}</strong> {focus.action}
                          </p>
                          <p className="text-xs text-purple-700">
                            <strong>{language === 'fr' ? 'Impact:' : 'Impact:'}</strong> {focus.impact}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-400">
                  {language === 'fr'
                    ? 'Actualisez pour obtenir votre résumé hebdomadaire'
                    : 'Refresh to get your weekly summary'}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}