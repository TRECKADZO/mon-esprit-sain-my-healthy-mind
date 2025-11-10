import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Heart, Target, TrendingUp, Lightbulb, Play, RefreshCw, Loader2 } from "lucide-react";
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
    exerciseTypes: {
      breathing: "Respiration",
      meditation: "Méditation",
      gratitude: "Gratitude",
      mindfulness: "Pleine conscience",
      stretching: "Étirement"
    }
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
    exerciseTypes: {
      breathing: "Breathing",
      meditation: "Meditation",
      gratitude: "Gratitude",
      mindfulness: "Mindfulness",
      stretching: "Stretching"
    }
  }
};

export default function AIWellnessCoach({ language }) {
  const [coachingData, setCoachingData] = useState(null);
  const t = translations[language];

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 7),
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

  const generateCoachingMutation = useMutation({
    mutationFn: async () => {
      // Build context from user data
      const context = buildUserContext();

      const prompt = `Tu es un coach de bien-être mental bienveillant et expert.

CONTEXTE UTILISATEUR:
${context}

GÉNÈRE une réponse JSON avec:
1. Un conseil de bien-être personnalisé (2-3 phrases) basé sur l'humeur récente
2. Un message motivant (1-2 phrases) encourageant et positif
3. Un exercice guidé adapté (titre + description de 3-4 étapes)

Le tout en français, empathique et actionnable.

Format JSON exact:
{
  "daily_tip": "conseil personnalisé ici",
  "motivation": "message motivant ici",
  "exercise": {
    "title": "Titre de l'exercice",
    "type": "breathing/meditation/gratitude/mindfulness/stretching",
    "duration": "5-10 min",
    "steps": [
      "Étape 1...",
      "Étape 2...",
      "Étape 3..."
    ]
  }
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
                steps: {
                  type: "array",
                  items: { type: "string" }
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
      // Store in localStorage for caching
      localStorage.setItem('wellness_coaching', JSON.stringify({
        data,
        timestamp: new Date().toISOString()
      }));
    },
  });

  const buildUserContext = () => {
    let context = "";

    // Mood analysis
    if (moodEntries.length > 0) {
      const avgMood = moodEntries.reduce((sum, entry) => sum + entry.intensity, 0) / moodEntries.length;
      const moodTrend = moodEntries.length >= 2 
        ? moodEntries[0].intensity - moodEntries[moodEntries.length - 1].intensity 
        : 0;
      
      context += `Humeur moyenne (7 jours): ${avgMood.toFixed(1)}/10\n`;
      context += `Tendance: ${moodTrend > 0 ? 'amélioration' : moodTrend < 0 ? 'baisse' : 'stable'}\n`;
      
      const recentMoods = moodEntries.slice(0, 3).map(e => e.mood).join(', ');
      context += `Humeurs récentes: ${recentMoods}\n`;

      const commonTriggers = [];
      moodEntries.forEach(entry => {
        if (entry.triggers) {
          commonTriggers.push(...entry.triggers);
        }
      });
      if (commonTriggers.length > 0) {
        context += `Triggers identifiés: ${commonTriggers.slice(0, 3).join(', ')}\n`;
      }
    }

    // Treatment plan context
    const activePlan = treatmentPlans.find(p => p.status === 'active');
    if (activePlan) {
      context += `\nPlan actif: ${activePlan.title}\n`;
      context += `Focus: ${activePlan.primary_focus?.join(', ')}\n`;
      context += `Progression: ${activePlan.completion_percentage}%\n`;
    }

    // Goals context
    const activeGoals = goals.filter(g => g.status === 'active');
    if (activeGoals.length > 0) {
      context += `\nObjectifs actifs: ${activeGoals.length}\n`;
      const goalCategories = activeGoals.map(g => g.category).join(', ');
      context += `Catégories: ${goalCategories}\n`;
    }

    return context || "Nouvel utilisateur, pas encore de données d'historique.";
  };

  // Load cached data or generate new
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

    // Generate new coaching if no valid cache
    if (moodEntries.length > 0) {
      generateCoachingMutation.mutate();
    }
  }, [moodEntries.length]);

  const handleRefresh = () => {
    generateCoachingMutation.mutate();
  };

  if (generateCoachingMutation.isPending) {
    return (
      <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 text-purple-500 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">{t.loading}</p>
        </CardContent>
      </Card>
    );
  }

  if (!coachingData) {
    return (
      <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <CardContent className="p-12 text-center">
          <Sparkles className="w-12 h-12 text-purple-500 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Générez vos conseils personnalisés</p>
          <Button
            onClick={handleRefresh}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Générer
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 overflow-hidden relative">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200/20 rounded-full -translate-y-16 translate-x-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-200/20 rounded-full translate-y-12 -translate-x-12" />

      <CardHeader className="relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">{t.title}</CardTitle>
              <p className="text-sm text-gray-600">{t.subtitle}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            disabled={generateCoachingMutation.isPending}
          >
            <RefreshCw className={`w-5 h-5 ${generateCoachingMutation.isPending ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 relative z-10">
        {/* Daily Tip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Lightbulb className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                {t.dailyTip}
                <Badge className="bg-blue-100 text-blue-700 text-xs">IA</Badge>
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">{coachingData.daily_tip}</p>
            </div>
          </div>
        </motion.div>

        {/* Motivation Message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-pink-200"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 mb-2">{t.motivation}</h4>
              <p className="text-sm text-gray-700 leading-relaxed italic">"{coachingData.motivation}"</p>
            </div>
          </div>
        </motion.div>

        {/* Guided Exercise */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200"
        >
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 mb-1">{t.guidedExercise}</h4>
              <p className="text-lg font-semibold text-gray-800 mb-1">{coachingData.exercise.title}</p>
              <div className="flex gap-2 mb-3">
                <Badge className="bg-purple-100 text-purple-700 text-xs">
                  {t.exerciseTypes[coachingData.exercise.type] || coachingData.exercise.type}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {coachingData.exercise.duration}
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-2 ml-13">
            {coachingData.exercise.steps.map((step, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-purple-600">{index + 1}</span>
                </div>
                <p className="text-sm text-gray-700 flex-1">{step}</p>
              </div>
            ))}
          </div>

          <Button
            onClick={() => {
              // Could open a modal with full exercise guidance
              alert("Fonctionnalité de guidage d'exercice à venir !");
            }}
            className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
          >
            <Play className="w-4 h-4 mr-2" />
            {t.startExercise}
          </Button>
        </motion.div>
      </CardContent>
    </Card>
  );
}