import React, { useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle, Sparkles, Loader2 } from "lucide-react";
import PathwayStepCard from "./PathwayStepCard.jsx";
import PathwayContentSections from "./PathwayContentSections.jsx";
import { buildStepPayload } from "@/lib/therapeuticPathways";

const translations = {
  fr: {
    back: "Retour",
    progress: "Progression",
    completedSteps: "étapes complétées",
    adjustments: "Ajustements",
    allDone: "Parcours terminé, félicitations !",
    loading: "Chargement du parcours...",
  },
  en: {
    back: "Back",
    progress: "Progress",
    completedSteps: "steps completed",
    adjustments: "Adjustments",
    allDone: "Pathway completed, well done!",
    loading: "Loading pathway...",
  },
};

export default function PathwayDetail({ pathway, language = "fr", onBack, definition }) {
  const queryClient = useQueryClient();
  const t = translations[language] || translations.fr;
  const healedRef = useRef(false);

  const { data: steps = [], isFetched } = useQuery({
    queryKey: ["pathwaySteps", pathway.id],
    queryFn: () => base44.entities.PathwayStep.filter({ pathway_id: pathway.id }),
  });

  // Un parcours démarré sans étapes (anciennes données) est complété automatiquement
  useEffect(() => {
    if (!definition || !isFetched || steps.length > 0 || healedRef.current) return;
    healedRef.current = true;
    base44.entities.PathwayStep.bulkCreate(buildStepPayload(definition, pathway.id, language)).then(() =>
      queryClient.invalidateQueries({ queryKey: ["pathwaySteps", pathway.id] })
    );
  }, [definition, isFetched, steps.length, pathway.id, language, queryClient]);

  const sortedSteps = [...steps].sort((a, b) => a.step_number - b.step_number);
  const completedCount = sortedSteps.filter((s) => s.is_completed).length;
  const totalSteps = sortedSteps.length || definition?.steps.length || pathway.total_steps || 0;
  const percentage = totalSteps ? Math.round((completedCount / totalSteps) * 100) : 0;

  const completeStepMutation = useMutation({
    mutationFn: async ({ step, response }) => {
      await base44.entities.PathwayStep.update(step.id, {
        is_completed: true,
        completed_date: new Date().toISOString(),
        user_response: response,
      });

      const newCount = sortedSteps.filter((s) => s.is_completed && s.id !== step.id).length + 1;
      const newPercentage = totalSteps ? Math.round((newCount / totalSteps) * 100) : 0;

      await base44.entities.TherapeuticPathway.update(pathway.id, {
        current_step: newCount,
        total_steps: totalSteps,
        completion_percentage: newPercentage,
        status: newPercentage >= 100 ? "completed" : "in_progress",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pathwaySteps", pathway.id] });
      queryClient.invalidateQueries({ queryKey: ["therapeuticPathways"] });
    },
  });

  return (
    <div className="max-w-3xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t.back}
      </Button>

      <Card className="border-none shadow-xl mb-6">
        <CardHeader>
          <CardTitle className="text-2xl mb-2">{pathway.title}</CardTitle>
          <p className="text-gray-600">{pathway.description}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(pathway.target_goals || []).map((goal, idx) => (
              <Badge key={idx} className="bg-purple-500 text-white">
                {goal}
              </Badge>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>{t.progress}</span>
              <span>
                {completedCount}/{totalSteps} {t.completedSteps}
              </span>
            </div>
            <Progress value={percentage} className="h-3" />
            <p className="text-2xl font-bold text-purple-600">{percentage}%</p>
          </div>

          {percentage >= 100 && (
            <div className="flex items-center gap-2 rounded-2xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              <CheckCircle className="w-4 h-4" />
              {t.allDone}
            </div>
          )}
        </CardContent>
      </Card>

      {definition && (
        <Card className="border-none shadow-xl mb-6">
          <CardContent className="p-6">
            <PathwayContentSections pathway={definition} language={language} compact />
          </CardContent>
        </Card>
      )}

      {pathway.ai_adjustments && pathway.ai_adjustments.length > 0 && (
        <Card className="border-none shadow-xl mb-6 bg-gradient-to-r from-blue-50 to-cyan-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500" />
              {t.adjustments}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pathway.ai_adjustments.map((adj, idx) => (
              <div key={idx} className="p-3 bg-white rounded-lg">
                <p className="text-xs text-gray-500 mb-1">{new Date(adj.date).toLocaleDateString()}</p>
                <p className="font-bold text-sm text-gray-900 mb-1">{adj.reason}</p>
                <p className="text-sm text-gray-700">{adj.adjustment}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {!isFetched ? (
        <div className="flex items-center justify-center gap-2 py-10 text-gray-500 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          {t.loading}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedSteps.map((step, index) => (
            <PathwayStepCard
              key={step.id}
              step={step}
              index={index}
              isLocked={index > completedCount}
              onComplete={(response) => completeStepMutation.mutate({ step, response })}
              language={language}
            />
          ))}
        </div>
      )}
    </div>
  );
}