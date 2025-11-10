import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Target, Clock, TrendingUp, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Recommandations IA",
    subtitle: "Parcours adaptés à votre profil",
    analyzing: "Analyse de votre profil...",
    generateRecommendations: "Obtenir des recommandations",
    matchScore: "Compatibilité",
    whyRecommended: "Pourquoi ce parcours",
    startPathway: "Démarrer ce parcours",
    weeks: "semaines",
    steps: "étapes"
  },
  en: {
    title: "AI Recommendations",
    subtitle: "Pathways tailored to your profile",
    analyzing: "Analyzing your profile...",
    generateRecommendations: "Get recommendations",
    matchScore: "Match score",
    whyRecommended: "Why this pathway",
    startPathway: "Start this pathway",
    weeks: "weeks",
    steps: "steps"
  }
};

export default function AIPathwayRecommendation({ language, user }) {
  const [recommendations, setRecommendations] = useState([]);
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 5),
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.filter({ status: 'active' }),
    initialData: [],
  });

  const generateRecommendationsMutation = useMutation({
    mutationFn: async () => {
      const userProfile = {
        moodData: moodEntries.slice(0, 7).map(e => ({
          mood: e.mood,
          intensity: e.intensity,
          triggers: e.triggers
        })),
        assessmentScores: assessments.map(a => ({
          type: a.assessment_type,
          score: a.total_score,
          severity: a.severity_level
        })),
        activeGoals: goals.map(g => ({
          category: g.category,
          title: g.title
        }))
      };

      const prompt = `Tu es un expert en création de parcours thérapeutiques personnalisés.

PROFIL UTILISATEUR:
${JSON.stringify(userProfile, null, 2)}

GÉNÈRE 3 recommandations de parcours thérapeutiques adaptés. Pour chaque parcours:
1. title: Titre du parcours
2. description: Description détaillée
3. target_goals: Objectifs visés (array)
4. difficulty_level: beginner/intermediate/advanced
5. estimated_duration_weeks: Durée estimée
6. total_steps: Nombre d'étapes (6-12)
7. match_score: Score de compatibilité 0-100
8. why_recommended: Explication personnalisée (2-3 phrases)
9. sample_steps: 3 exemples d'étapes (array d'objets avec title et type)

Base tes recommandations sur:
- L'humeur récente et les triggers
- Les scores d'évaluation et sévérité
- Les objectifs actifs de l'utilisateur

Format JSON exact:
{
  "recommendations": [
    {
      "title": "...",
      "description": "...",
      "target_goals": ["objectif1", ...],
      "difficulty_level": "...",
      "estimated_duration_weeks": 8,
      "total_steps": 10,
      "match_score": 95,
      "why_recommended": "...",
      "sample_steps": [
        {"title": "...", "type": "exercise/education/checkin/..."},
        ...
      ]
    }
  ]
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  target_goals: { type: "array", items: { type: "string" } },
                  difficulty_level: { type: "string" },
                  estimated_duration_weeks: { type: "number" },
                  total_steps: { type: "number" },
                  match_score: { type: "number" },
                  why_recommended: { type: "string" },
                  sample_steps: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        type: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      });

      return response.recommendations;
    },
    onSuccess: (data) => {
      setRecommendations(data);
    },
  });

  const startPathwayMutation = useMutation({
    mutationFn: async (recommendation) => {
      const pathway = await base44.entities.TherapeuticPathway.create({
        title: recommendation.title,
        description: recommendation.description,
        target_goals: recommendation.target_goals,
        difficulty_level: recommendation.difficulty_level,
        estimated_duration_weeks: recommendation.estimated_duration_weeks,
        total_steps: recommendation.total_steps,
        current_step: 0,
        completion_percentage: 0,
        status: 'not_started'
      });

      // Generate full pathway steps using AI
      const stepsPrompt = `Génère ${recommendation.total_steps} étapes détaillées pour le parcours thérapeutique "${recommendation.title}".

DESCRIPTION: ${recommendation.description}
OBJECTIFS: ${recommendation.target_goals.join(', ')}

Pour chaque étape, génère:
- step_number: Numéro de l'étape (1 à ${recommendation.total_steps})
- title: Titre de l'étape
- description: Description détaillée
- type: exercise/education/checkin/reflection/practice/assessment
- estimated_duration_minutes: 15-45 minutes
- content: Contenu détaillé selon le type

Format JSON exact avec array de ${recommendation.total_steps} étapes.`;

      const stepsResponse = await base44.integrations.Core.InvokeLLM({
        prompt: stepsPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            steps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  step_number: { type: "number" },
                  title: { type: "string" },
                  description: { type: "string" },
                  type: { type: "string" },
                  estimated_duration_minutes: { type: "number" },
                  content: { type: "object", additionalProperties: true }
                }
              }
            }
          }
        }
      });

      // Create pathway steps
      for (const step of stepsResponse.steps) {
        await base44.entities.PathwayStep.create({
          pathway_id: pathway.id,
          ...step,
          is_completed: false
        });
      }

      return pathway;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapeuticPathways'] });
    },
  });

  return (
    <Card className="border-none shadow-xl bg-gradient-to-r from-purple-50 to-pink-50">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-xl">{t.title}</CardTitle>
            <p className="text-sm text-gray-600">{t.subtitle}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <div className="text-center py-8">
            <Button
              onClick={() => generateRecommendationsMutation.mutate()}
              disabled={generateRecommendationsMutation.isPending}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            >
              {generateRecommendationsMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.analyzing}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t.generateRecommendations}
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.map((rec, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-none shadow-lg h-full">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-lg text-gray-900">{rec.title}</h3>
                      <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                        {rec.match_score}%
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{rec.description}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex flex-wrap gap-1">
                        {rec.target_goals.map((goal, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">{goal}</Badge>
                        ))}
                      </div>
                      
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {rec.estimated_duration_weeks} {t.weeks}
                        </span>
                        <span className="flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          {rec.total_steps} {t.steps}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 bg-purple-50 rounded-lg mb-4">
                      <p className="text-xs font-bold text-gray-700 mb-1">{t.whyRecommended}:</p>
                      <p className="text-xs text-gray-600">{rec.why_recommended}</p>
                    </div>

                    <Button
                      onClick={() => startPathwayMutation.mutate(rec)}
                      disabled={startPathwayMutation.isPending}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    >
                      {t.startPathway}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}