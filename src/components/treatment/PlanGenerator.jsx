import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Générer un plan personnalisé",
    subtitle: "L'IA analysera vos données pour créer un plan adapté à vos besoins",
    duration: "Durée du plan",
    weekly: "Hebdomadaire (7 jours)",
    monthly: "Mensuel (30 jours)",
    generating: "Génération de votre plan personnalisé...",
    analyzing: "Analyse de vos données...",
    success: "Plan créé avec succès !",
    generate: "Générer mon plan",
    requirements: "Prérequis",
    req1: "Au moins 1 auto-évaluation complétée",
    req2: "Historique d'humeur recommandé",
    req3: "Objectifs définis (optionnel)",
    noData: "Données insuffisantes",
    needsData: "Veuillez compléter au moins une auto-évaluation pour générer un plan personnalisé."
  },
  en: {
    title: "Generate Personalized Plan",
    subtitle: "AI will analyze your data to create a plan adapted to your needs",
    duration: "Plan duration",
    weekly: "Weekly (7 days)",
    monthly: "Monthly (30 days)",
    generating: "Generating your personalized plan...",
    analyzing: "Analyzing your data...",
    success: "Plan created successfully!",
    generate: "Generate my plan",
    requirements: "Requirements",
    req1: "At least 1 completed self-assessment",
    req2: "Mood history recommended",
    req3: "Defined goals (optional)",
    noData: "Insufficient data",
    needsData: "Please complete at least one self-assessment to generate a personalized plan."
  }
};

export default function PlanGenerator({ assessments, moodEntries, goals, language = "fr", onPlanGenerated }) {
  const [duration, setDuration] = useState("weekly");
  const [isGenerating, setIsGenerating] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const generatePlanMutation = useMutation({
    mutationFn: async ({ duration, context }) => {
      // Generate AI plan
      const prompt = `Tu es un expert en santé mentale. Génère un plan de traitement personnalisé ${duration === 'weekly' ? 'hebdomadaire' : 'mensuel'} en JSON.

Contexte de l'utilisateur:
${JSON.stringify(context, null, 2)}

Génère un plan structuré avec:
1. Un titre inspirant
2. Les domaines prioritaires à travailler
3. Des exercices quotidiens variés (respiration, méditation, journaling, activité physique, connexion sociale)
4. Des objectifs hebdomadaires SMART
5. Des insights personnalisés

Format JSON:
{
  "title": "string",
  "primary_focus": ["anxiety", "stress"],
  "daily_exercises": [
    {
      "day": "Lundi",
      "exercises": [
        {
          "title": "string",
          "description": "string",
          "duration_minutes": number,
          "type": "breathing|meditation|journaling|physical|social|therapy"
        }
      ]
    }
  ],
  "weekly_goals": [
    {"goal": "string"}
  ],
  "ai_insights": "Insights personnalisés et encouragements"
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            primary_focus: { type: "array", items: { type: "string" } },
            daily_exercises: { type: "array" },
            weekly_goals: { type: "array" },
            ai_insights: { type: "string" }
          }
        }
      });

      return response;
    },
    onSuccess: async (aiResponse) => {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + (duration === "weekly" ? 7 : 30));

      const planData = {
        title: aiResponse.title,
        duration: duration,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        status: "active",
        primary_focus: aiResponse.primary_focus || [],
        wellness_baseline: assessments.length > 0 ? assessments[0].total_score : 0,
        current_wellness: assessments.length > 0 ? assessments[0].total_score : 0,
        daily_exercises: aiResponse.daily_exercises || [],
        weekly_goals: aiResponse.weekly_goals || [],
        ai_insights: aiResponse.ai_insights || "",
        completion_percentage: 0,
        recommended_resources: [],
        therapist_recommendations: [],
        progress_notes: [],
        generation_context: {
          assessment_scores: assessments.slice(0, 3).reduce((acc, a) => {
            acc[a.assessment_type] = a.total_score;
            return acc;
          }, {}),
          mood_average: moodEntries.length > 0 
            ? moodEntries.reduce((sum, m) => sum + m.intensity, 0) / moodEntries.length 
            : 0,
          active_goals: goals.filter(g => g.status === 'active').map(g => g.title)
        }
      };

      await base44.entities.TreatmentPlan.create(planData);
      queryClient.invalidateQueries({ queryKey: ['treatmentPlans'] });
      
      // Award badges after plan generation
      try {
        await base44.functions.invoke('awardBadges', {});
        queryClient.invalidateQueries({ queryKey: ['userProgress'] });
      } catch (error) {
        console.error('Error awarding badges:', error);
      }
      
      setIsGenerating(false);
      if (onPlanGenerated) onPlanGenerated();
    },
    onError: () => {
      setIsGenerating(false);
    }
  });

  const handleGenerate = () => {
    setIsGenerating(true);

    const context = {
      assessments: assessments.slice(0, 3).map(a => ({
        type: a.assessment_type,
        score: a.total_score,
        severity: a.severity_level,
        date: a.date
      })),
      mood_summary: {
        entries_count: moodEntries.length,
        average_intensity: moodEntries.length > 0 
          ? moodEntries.reduce((sum, m) => sum + m.intensity, 0) / moodEntries.length 
          : 0,
        common_moods: [...new Set(moodEntries.slice(0, 10).map(m => m.mood))]
      },
      active_goals: goals.filter(g => g.status === 'active').map(g => ({
        title: g.title,
        category: g.category,
        progress: g.progress_percentage
      }))
    };

    generatePlanMutation.mutate({ duration, context });
  };

  const hasRequiredData = assessments.length > 0;

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-6 h-6" />
          {t.title}
        </CardTitle>
        <p className="text-white/90 text-sm">{t.subtitle}</p>
      </CardHeader>
      <CardContent className="p-6">
        {!hasRequiredData ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{t.noData}</h3>
            <p className="text-gray-600">{t.needsData}</p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <Label className="text-base font-semibold text-gray-900 mb-3 block">
                {t.duration}
              </Label>
              <RadioGroup value={duration} onValueChange={setDuration}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer">
                    <RadioGroupItem value="weekly" id="weekly" />
                    <Label htmlFor="weekly" className="flex-1 cursor-pointer">
                      {t.weekly}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer">
                    <RadioGroupItem value="monthly" id="monthly" />
                    <Label htmlFor="monthly" className="flex-1 cursor-pointer">
                      {t.monthly}
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div className="mb-6 p-4 bg-gray-50 rounded-xl">
              <p className="text-sm font-semibold text-gray-700 mb-2">{t.requirements}</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-gray-600">{t.req1}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className={`w-4 h-4 ${moodEntries.length > 0 ? 'text-green-500' : 'text-gray-300'}`} />
                  <span className="text-sm text-gray-600">{t.req2}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className={`w-4 h-4 ${goals.length > 0 ? 'text-green-500' : 'text-gray-300'}`} />
                  <span className="text-sm text-gray-600">{t.req3}</span>
                </div>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-6 text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {t.generating}
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  {t.generate}
                </>
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}