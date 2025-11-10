import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle, Lock, Play, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import PathwayStepCard from "./PathwayStepCard";

const translations = {
  fr: {
    back: "Retour",
    progress: "Progression",
    completedSteps: "Étapes complétées",
    adjustments: "Ajustements IA",
    noAdjustments: "Aucun ajustement pour le moment"
  },
  en: {
    back: "Back",
    progress: "Progress",
    completedSteps: "Completed steps",
    adjustments: "AI Adjustments",
    noAdjustments: "No adjustments yet"
  }
};

export default function PathwayDetail({ pathway, language, onBack }) {
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: steps } = useQuery({
    queryKey: ['pathwaySteps', pathway.id],
    queryFn: () => base44.entities.PathwayStep.filter({ pathway_id: pathway.id }),
    initialData: [],
  });

  const sortedSteps = steps.sort((a, b) => a.step_number - b.step_number);
  const completedCount = steps.filter(s => s.is_completed).length;

  const completeStepMutation = useMutation({
    mutationFn: async ({ stepId, response }) => {
      await base44.entities.PathwayStep.update(stepId, {
        is_completed: true,
        completed_date: new Date().toISOString(),
        user_response: response
      });

      const newCompletedCount = completedCount + 1;
      const newPercentage = Math.round((newCompletedCount / pathway.total_steps) * 100);

      await base44.entities.TherapeuticPathway.update(pathway.id, {
        current_step: newCompletedCount,
        completion_percentage: newPercentage,
        status: newPercentage === 100 ? 'completed' : 'in_progress'
      });

      // Check if AI adjustment is needed
      if (newCompletedCount % 3 === 0) {
        await checkAndAdjustPathway(newCompletedCount);
      }

      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pathwaySteps'] });
      queryClient.invalidateQueries({ queryKey: ['therapeuticPathways'] });
    },
  });

  const checkAndAdjustPathway = async (currentStep) => {
    // Get recent user responses
    const recentSteps = sortedSteps.slice(Math.max(0, currentStep - 3), currentStep);
    const responses = recentSteps.map(s => ({
      step: s.title,
      response: s.user_response
    }));

    const prompt = `Analyse les réponses récentes du patient dans son parcours thérapeutique "${pathway.title}".

RÉPONSES RÉCENTES:
${JSON.stringify(responses, null, 2)}

OBJECTIFS DU PARCOURS:
${pathway.target_goals.join(', ')}

Détermine si un ajustement du parcours est nécessaire basé sur:
- Les réponses du patient
- Sa progression
- Ses difficultés éventuelles

Si ajustement nécessaire, génère:
{
  "needs_adjustment": true,
  "reason": "Raison de l'ajustement",
  "adjustment": "Description de l'ajustement suggéré"
}

Sinon:
{
  "needs_adjustment": false
}`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          needs_adjustment: { type: "boolean" },
          reason: { type: "string" },
          adjustment: { type: "string" }
        }
      }
    });

    if (response.needs_adjustment) {
      const currentAdjustments = pathway.ai_adjustments || [];
      await base44.entities.TherapeuticPathway.update(pathway.id, {
        ai_adjustments: [
          ...currentAdjustments,
          {
            date: new Date().toISOString(),
            reason: response.reason,
            adjustment: response.adjustment
          }
        ]
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button variant="ghost" onClick={onBack} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.back}
        </Button>

        <Card className="border-none shadow-xl mb-6">
          <CardHeader>
            <div>
              <CardTitle className="text-3xl mb-2">{pathway.title}</CardTitle>
              <p className="text-gray-600">{pathway.description}</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 mb-4">
                {pathway.target_goals?.map((goal, idx) => (
                  <Badge key={idx} className="bg-purple-500 text-white">{goal}</Badge>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>{t.progress}</span>
                  <span>{completedCount}/{pathway.total_steps} {t.completedSteps}</span>
                </div>
                <Progress value={pathway.completion_percentage} className="h-3" />
                <p className="text-2xl font-bold text-purple-600">{pathway.completion_percentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Adjustments */}
        {pathway.ai_adjustments && pathway.ai_adjustments.length > 0 && (
          <Card className="border-none shadow-xl mb-6 bg-gradient-to-r from-blue-50 to-cyan-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                {t.adjustments}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pathway.ai_adjustments.map((adj, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">{new Date(adj.date).toLocaleDateString()}</p>
                    <p className="font-bold text-sm text-gray-900 mb-1">{adj.reason}</p>
                    <p className="text-sm text-gray-700">{adj.adjustment}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Steps */}
        <div className="space-y-4">
          {sortedSteps.map((step, index) => (
            <PathwayStepCard
              key={step.id}
              step={step}
              index={index}
              isLocked={index > completedCount}
              onComplete={(response) => completeStepMutation.mutate({ stepId: step.id, response })}
              language={language}
            />
          ))}
        </div>
      </div>
    </div>
  );
}