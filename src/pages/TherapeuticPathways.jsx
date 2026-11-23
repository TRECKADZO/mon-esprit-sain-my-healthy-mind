import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp } from "lucide-react";
import { predefinedPathways, findPathwayDefinition, buildStepPayload } from "@/lib/therapeuticPathways";
import PathwayCard from "@/components/pathways/PathwayCard";
import ActivePathwayCard from "@/components/pathways/ActivePathwayCard";
import PathwayPreview from "@/components/pathways/PathwayPreview";
import PathwayDetail from "@/components/pathways/PathwayDetail";

const copy = {
  fr: {
    title: "Parcours Thérapeutiques",
    subtitle: "Programmes guidés pour atteindre vos objectifs",
    myPathways: "Mes parcours",
    allPathways: "Tous les parcours",
    start: "Commencer ce parcours",
    starting: "Démarrage...",
    continueLabel: "Continuer",
    review: "Revoir",
    viewDetails: "Voir les détails",
    back: "Retour",
    program: "Programme",
    weeks: "semaines",
    steps: "séances",
    exercises: "exercices",
    difficulty: { beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé" },
    status: {
      not_started: "Non démarré",
      in_progress: "En cours",
      completed: "Complété",
      paused: "En pause",
    },
    categories: {
      stress: "Gestion du stress",
      sleep: "Sommeil",
      anxiety: "Anxiété",
      confidence: "Confiance en soi",
      mindfulness: "Pleine conscience",
      productivity: "Productivité",
    },
    types: {
      exercise: "Exercice",
      education: "Éducatif",
      checkin: "Point d'étape",
      reflection: "Réflexion",
      practice: "Pratique",
      assessment: "Évaluation",
    },
  },
  en: {
    title: "Therapeutic Pathways",
    subtitle: "Guided programmes to achieve your goals",
    myPathways: "My pathways",
    allPathways: "All pathways",
    start: "Start this pathway",
    starting: "Starting...",
    continueLabel: "Continue",
    review: "Review",
    viewDetails: "View details",
    back: "Back",
    program: "Programme",
    weeks: "weeks",
    steps: "sessions",
    exercises: "exercises",
    difficulty: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
    status: {
      not_started: "Not started",
      in_progress: "In progress",
      completed: "Completed",
      paused: "Paused",
    },
    categories: {
      stress: "Stress management",
      sleep: "Sleep",
      anxiety: "Anxiety",
      confidence: "Self-confidence",
      mindfulness: "Mindfulness",
      productivity: "Productivity",
    },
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

export default function TherapeuticPathways() {
  const [language, setLanguage] = useState("fr");
  const [filter, setFilter] = useState("all");
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const t = copy[language] || copy.fr;

  const previewKey = searchParams.get("pathway");
  const activeId = searchParams.get("active");

  useEffect(() => {
    const loadLanguage = async () => {
      const settings = await base44.entities.UserSettings.list();
      if (settings[0]?.language) setLanguage(settings[0].language);
    };
    loadLanguage();
  }, []);

  const { data: userPathways = [] } = useQuery({
    queryKey: ["therapeuticPathways"],
    queryFn: () => base44.entities.TherapeuticPathway.list("-created_date"),
  });

  const preview = predefinedPathways.find((p) => p.key === previewKey) || null;
  const activePathway = activeId ? userPathways.find((p) => p.id === activeId) : null;

  const activeFor = (key) => userPathways.find((p) => findPathwayDefinition(p)?.key === key) || null;

  const startMutation = useMutation({
    mutationFn: async (pathway) => {
      const created = await base44.entities.TherapeuticPathway.create({
        pathway_key: pathway.key,
        title: language === "en" ? pathway.title_en : pathway.title_fr,
        description: language === "en" ? pathway.description_en : pathway.description_fr,
        target_goals: [t.categories[pathway.category] || pathway.category],
        difficulty_level: pathway.difficulty,
        estimated_duration_weeks: pathway.duration_weeks,
        total_steps: pathway.steps.length,
        current_step: 0,
        completion_percentage: 0,
        status: "in_progress",
      });
      await base44.entities.PathwayStep.bulkCreate(buildStepPayload(pathway, created.id, language));
      return created;
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["therapeuticPathways"] });
      setSearchParams({ active: created.id });
    },
  });

  if (activePathway) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
        <PathwayDetail
          pathway={activePathway}
          definition={findPathwayDefinition(activePathway)}
          language={language}
          onBack={() => setSearchParams({})}
        />
      </div>
    );
  }

  if (preview) {
    const existing = activeFor(preview.key);
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
        <PathwayPreview
          pathway={preview}
          language={language}
          labels={t}
          starting={startMutation.isPending}
          onStart={() => (existing ? setSearchParams({ active: existing.id }) : startMutation.mutate(preview))}
          onBack={() => setSearchParams({})}
        />
      </div>
    );
  }

  const categories = [...new Set(predefinedPathways.map((p) => p.category))];
  const visiblePathways =
    filter === "all" ? predefinedPathways : predefinedPathways.filter((p) => p.category === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8 pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {userPathways.length > 0 && (
          <Card className="border-none shadow-xl mb-8">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-blue-500" />
                {t.myPathways}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userPathways.map((pathway) => (
                  <ActivePathwayCard
                    key={pathway.id}
                    pathway={pathway}
                    labels={t}
                    onOpen={() => setSearchParams({ active: pathway.id })}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            className={filter === "all" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : ""}
          >
            {t.allPathways}
          </Button>
          {categories.map((key) => (
            <Button
              key={key}
              variant={filter === key ? "default" : "outline"}
              onClick={() => setFilter(key)}
              className={filter === key ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : ""}
            >
              {t.categories[key] || key}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visiblePathways.map((pathway) => {
            const existing = activeFor(pathway.key);
            return (
              <PathwayCard
                key={pathway.key}
                pathway={pathway}
                language={language}
                labels={t}
                alreadyActive={!!existing}
                onOpen={() =>
                  setSearchParams(existing ? { active: existing.id } : { pathway: pathway.key })
                }
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}