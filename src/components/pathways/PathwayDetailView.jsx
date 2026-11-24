import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  Dumbbell,
  Play,
  CheckCircle,
  Loader2,
  Sparkles,
  Lock,
} from "lucide-react";
import { buildStepPayload, countPathwayExercises } from "@/lib/therapeuticPathways";
import PathwayScience from "./PathwayScience.jsx";

const copy = {
  fr: {
    back: "Retour",
    programme: "Programme",
    weeks: "semaines",
    steps: "séances",
    exercises: "exercices",
    progress: "Progression",
    completedSteps: "séances complétées",
    allDone: "Parcours terminé, félicitations !",
    start: "Commencer ce parcours",
    starting: "Démarrage...",
    complete: "Terminer la séance",
    notes: "Vos notes ou réflexions",
    placeholder: "Notez vos réflexions, ce que vous avez appris, ou comment vous vous sentez...",
    minutes: "min",
    adjustments: "Ajustements",
    loading: "Chargement du parcours...",
    difficulty: { beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé" },
    types: {
      exercise: "Exercice",
      education: "Éducatif",
      checkin: "Point de contrôle",
      reflection: "Réflexion",
      practice: "Pratique",
      assessment: "Évaluation",
    },
  },
  en: {
    back: "Back",
    programme: "Program",
    weeks: "weeks",
    steps: "sessions",
    exercises: "exercises",
    progress: "Progress",
    completedSteps: "sessions completed",
    allDone: "Pathway completed, well done!",
    start: "Start this pathway",
    starting: "Starting...",
    complete: "Complete session",
    notes: "Your notes or reflections",
    placeholder: "Note your reflections, what you learned, or how you feel...",
    minutes: "min",
    adjustments: "Adjustments",
    loading: "Loading pathway...",
    difficulty: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
    types: {
      exercise: "Exercise",
      education: "Educational",
      checkin: "Check-in",
      reflection: "Reflection",
      practice: "Practice",
      assessment: "Assessment",
    },
  },
};

const typeStyle = {
  exercise: "bg-green-100 text-green-700",
  education: "bg-blue-100 text-blue-700",
  checkin: "bg-purple-100 text-purple-700",
  reflection: "bg-pink-100 text-pink-700",
  practice: "bg-orange-100 text-orange-700",
  assessment: "bg-red-100 text-red-700",
};

function StepItem({ step, index, locked, completed, onComplete, t }) {
  const [notes, setNotes] = useState(step.user_response?.notes || "");
  const instructions = Array.isArray(step.content?.instructions) ? step.content.instructions : [];

  return (
    <Card
      className={`border-none shadow-lg ${
        completed ? "bg-green-50" : locked ? "opacity-60" : "bg-white"
      }`}
    >
      <CardContent className="p-4 md:p-5">
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0 ${
              completed
                ? "bg-green-500"
                : "bg-gradient-to-br from-purple-400 to-pink-500"
            }`}
          >
            {completed ? <CheckCircle className="w-5 h-5" /> : index + 1}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-gray-900">{step.title}</h3>
              {locked && <Lock className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />}
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-1">
              <Badge className={`${typeStyle[step.type] || "bg-gray-100 text-gray-700"} text-xs`}>
                {t.types[step.type] || step.type}
              </Badge>
              {step.estimated_duration_minutes && (
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {step.estimated_duration_minutes} {t.minutes}
                </span>
              )}
            </div>

            {!locked && (
              <>
                <p className="text-sm text-gray-700 mt-2">{step.description}</p>

                {instructions.length > 0 && (
                  <div className="mt-3 rounded-xl bg-purple-50 border border-purple-100 p-3">
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                      {instructions.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {onComplete && !completed && (
                  <div className="mt-3 space-y-2">
                    <label className="block text-sm font-medium text-gray-700">{t.notes}</label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.placeholder}
                      className="min-h-[80px]"
                    />
                    <Button
                      onClick={() => onComplete({ notes })}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {t.complete}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PathwayDetailView({
  definition,
  activePathway = null,
  language = "fr",
  onBack,
  onStart,
  starting = false,
}) {
  const isFr = language !== "en";
  const t = copy[isFr ? "fr" : "en"];
  const queryClient = useQueryClient();
  const healedRef = useRef(false);

  const { data: savedSteps = [], isFetched } = useQuery({
    queryKey: ["pathwaySteps", activePathway?.id],
    queryFn: () => base44.entities.PathwayStep.filter({ pathway_id: activePathway.id }),
    enabled: !!activePathway?.id,
  });

  // Un parcours démarré sans étapes (anciennes données) est complété automatiquement
  useEffect(() => {
    if (!activePathway || !definition || !isFetched || savedSteps.length > 0 || healedRef.current) return;
    healedRef.current = true;
    base44.entities
      .PathwayStep.bulkCreate(buildStepPayload(definition, activePathway.id, language))
      .then(() => queryClient.invalidateQueries({ queryKey: ["pathwaySteps", activePathway.id] }));
  }, [activePathway, definition, isFetched, savedSteps.length, language, queryClient]);

  const previewSteps = definition ? buildStepPayload(definition, "preview", language) : [];
  const steps = activePathway
    ? [...savedSteps].sort((a, b) => a.step_number - b.step_number)
    : previewSteps;

  const completedCount = steps.filter((s) => s.is_completed).length;
  const totalSteps = steps.length;
  const percentage = totalSteps ? Math.round((completedCount / totalSteps) * 100) : 0;

  const completeMutation = useMutation({
    mutationFn: async ({ step, response }) => {
      await base44.entities.PathwayStep.update(step.id, {
        is_completed: true,
        completed_date: new Date().toISOString(),
        user_response: response,
      });

      const newCount = steps.filter((s) => s.is_completed && s.id !== step.id).length + 1;
      const newPercentage = totalSteps ? Math.round((newCount / totalSteps) * 100) : 0;

      await base44.entities.TherapeuticPathway.update(activePathway.id, {
        current_step: newCount,
        total_steps: totalSteps,
        completion_percentage: newPercentage,
        status: newPercentage >= 100 ? "completed" : "in_progress",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pathwaySteps", activePathway.id] });
      queryClient.invalidateQueries({ queryKey: ["therapeuticPathways"] });
    },
  });

  const gradient = definition?.gradient || "from-purple-400 to-pink-500";
  const Icon = definition?.icon || Sparkles;
  const title = definition
    ? isFr
      ? definition.title_fr
      : definition.title_en
    : activePathway?.title;
  const tagline = definition ? (isFr ? definition.tagline_fr : definition.tagline_en) : null;
  const description = definition
    ? isFr
      ? definition.description_fr
      : definition.description_en
    : activePathway?.description;

  return (
    <div>
      <Button variant="ghost" onClick={onBack} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t.back}
      </Button>

      <Card className="border-none shadow-2xl overflow-hidden mb-6">
        <div className={`bg-gradient-to-r ${gradient} p-6 md:p-8 text-white`}>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm flex-shrink-0">
              <Icon className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold mb-1">{title}</h1>
              {tagline && <p className="text-white/90">{tagline}</p>}
            </div>
          </div>

          {definition && (
            <div className="flex flex-wrap gap-2 mt-4">
              <Badge className="bg-white/20 text-white border-white/30">
                <Clock className="w-3 h-3 mr-1" />
                {definition.duration_weeks} {t.weeks}
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30">
                <BookOpen className="w-3 h-3 mr-1" />
                {definition.steps.length} {t.steps}
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30">
                <Dumbbell className="w-3 h-3 mr-1" />
                {countPathwayExercises(definition)} {t.exercises}
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30">
                {t.difficulty[definition.difficulty]}
              </Badge>
            </div>
          )}
        </div>

        <CardContent className="p-6 md:p-8">
          {description && <p className="text-gray-700">{description}</p>}

          {activePathway && (
            <div className="space-y-2 mt-6">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>{t.progress}</span>
                <span>
                  {completedCount}/{totalSteps} {t.completedSteps}
                </span>
              </div>
              <Progress value={percentage} className="h-3" />
              <p className="text-2xl font-bold text-purple-600">{percentage}%</p>
              {percentage >= 100 && (
                <div className="flex items-center gap-2 rounded-2xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                  <CheckCircle className="w-4 h-4" />
                  {t.allDone}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {definition && <PathwayScience pathway={definition} language={language} />}

      {activePathway?.ai_adjustments && activePathway.ai_adjustments.length > 0 && (
        <Card className="border-none shadow-xl mb-6 bg-gradient-to-r from-blue-50 to-cyan-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500" />
              {t.adjustments}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activePathway.ai_adjustments.map((adj, idx) => (
              <div key={idx} className="p-3 bg-white rounded-lg">
                <p className="text-xs text-gray-500 mb-1">
                  {new Date(adj.date).toLocaleDateString()}
                </p>
                <p className="font-bold text-sm text-gray-900 mb-1">{adj.reason}</p>
                <p className="text-sm text-gray-700">{adj.adjustment}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">{t.programme}</h2>

      {activePathway && !isFetched ? (
        <div className="flex items-center justify-center gap-2 py-10 text-gray-500 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          {t.loading}
        </div>
      ) : (
        <div className="space-y-3">
          {steps.map((step, index) => {
            const completed = !!step.is_completed;
            const locked = !!activePathway && index > completedCount;
            return (
              <StepItem
                key={step.id || index}
                step={step}
                index={index}
                completed={completed}
                locked={locked}
                onComplete={
                  activePathway && !completed && !locked
                    ? (response) => completeMutation.mutate({ step, response })
                    : undefined
                }
                t={t}
              />
            );
          })}
        </div>
      )}

      {!activePathway && onStart && (
        <Button
          onClick={onStart}
          disabled={starting}
          className={`w-full bg-gradient-to-r ${gradient} text-white text-lg py-6 mt-6`}
        >
          <Play className="w-5 h-5 mr-2" />
          {starting ? t.starting : t.start}
        </Button>
      )}
    </div>
  );
}