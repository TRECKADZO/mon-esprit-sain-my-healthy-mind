import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Clock, BookOpen, Dumbbell, TrendingUp, ChevronRight } from "lucide-react";
import {
  predefinedPathways,
  findPathwayDefinition,
  buildStepPayload,
  countPathwayExercises,
} from "@/lib/therapeuticPathways";
import PathwayDetailView from "@/components/pathways/PathwayDetailView";

const translations = {
  fr: {
    title: "Parcours Thérapeutiques",
    subtitle: "Programmes guidés pour atteindre vos objectifs",
    myPathways: "Mes parcours",
    allPathways: "Tous les parcours",
    weeks: "semaines",
    steps: "séances",
    exercises: "exercices",
    viewDetails: "Voir les détails",
    continue: "Continuer",
    status: {
      completed: "Complété",
      in_progress: "En cours",
      paused: "En pause",
      not_started: "Non démarré",
    },
    difficulty: {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé",
    },
    categories: {
      stress: "Gestion du stress",
      sleep: "Amélioration du sommeil",
      anxiety: "Anxiété",
      confidence: "Confiance en soi",
      mindfulness: "Pleine conscience",
      productivity: "Productivité",
    },
  },
  en: {
    title: "Therapeutic Pathways",
    subtitle: "Guided programs to achieve your goals",
    myPathways: "My pathways",
    allPathways: "All pathways",
    weeks: "weeks",
    steps: "sessions",
    exercises: "exercises",
    viewDetails: "View details",
    continue: "Continue",
    status: {
      completed: "Completed",
      in_progress: "In progress",
      paused: "Paused",
      not_started: "Not started",
    },
    difficulty: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
    },
    categories: {
      stress: "Stress management",
      sleep: "Sleep improvement",
      anxiety: "Anxiety",
      confidence: "Self-confidence",
      mindfulness: "Mindfulness",
      productivity: "Productivity",
    },
  },
};

const statusStyle = {
  completed: "bg-green-100 text-green-700",
  in_progress: "bg-blue-100 text-blue-700",
  paused: "bg-yellow-100 text-yellow-700",
  not_started: "bg-muted text-muted-foreground",
};

const difficultyStyle = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

export default function TherapeuticPathways() {
  const [language, setLanguage] = useState("fr");
  const [filter, setFilter] = useState("all");
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const t = translations[language] || translations.fr;

  const pathwayKey = searchParams.get("pathway");
  const activeId = searchParams.get("active");
  const selectedDefinition = pathwayKey
    ? predefinedPathways.find((p) => p.key === pathwayKey) || null
    : null;

  const { data: settings = [] } = useQuery({
    queryKey: ["userSettings"],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: userPathways = [] } = useQuery({
    queryKey: ["therapeuticPathways"],
    queryFn: () => base44.entities.TherapeuticPathway.list("-created_date"),
    initialData: [],
  });

  useEffect(() => {
    if (settings[0]?.language) setLanguage(settings[0].language);
  }, [settings]);

  const startMutation = useMutation({
    mutationFn: async (definition) => {
      const created = await base44.entities.TherapeuticPathway.create({
        pathway_key: definition.key,
        title: language === "en" ? definition.title_en : definition.title_fr,
        description: language === "en" ? definition.description_en : definition.description_fr,
        target_goals: [t.categories[definition.category] || definition.category],
        difficulty_level: definition.difficulty,
        estimated_duration_weeks: definition.duration_weeks,
        total_steps: definition.steps.length,
        current_step: 0,
        completion_percentage: 0,
        status: "in_progress",
      });
      await base44.entities.PathwayStep.bulkCreate(
        buildStepPayload(definition, created.id, language)
      );
      return created;
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["therapeuticPathways"] });
      setSearchParams({ active: created.id });
    },
  });

  const activePathway = activeId ? userPathways.find((p) => p.id === activeId) || null : null;

  if (activePathway) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 md:p-8 pb-24 safe-bottom">
        <div className="max-w-5xl mx-auto">
          <PathwayDetailView
            activePathway={activePathway}
            definition={findPathwayDefinition(activePathway)}
            language={language}
            onBack={() => setSearchParams({})}
          />
        </div>
      </div>
    );
  }

  if (selectedDefinition) {
    const existing = userPathways.find((p) => p.pathway_key === selectedDefinition.key);
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 md:p-8 pb-24 safe-bottom">
        <div className="max-w-5xl mx-auto">
          <PathwayDetailView
            definition={selectedDefinition}
            language={language}
            starting={startMutation.isPending}
            onBack={() => setSearchParams({})}
            onStart={() =>
              existing
                ? setSearchParams({ active: existing.id })
                : startMutation.mutate(selectedDefinition)
            }
          />
        </div>
      </div>
    );
  }

  const filteredPredefined =
    filter === "all"
      ? predefinedPathways
      : predefinedPathways.filter((p) => p.category === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 md:p-8 pb-24 safe-bottom">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-lg text-muted-foreground">{t.subtitle}</p>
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
                  <Card key={pathway.id} className="border-none shadow-lg">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <h3 className="font-bold text-lg text-foreground">{pathway.title}</h3>
                        <Badge className={statusStyle[pathway.status] || statusStyle.not_started}>
                          {t.status[pathway.status] || pathway.status}
                        </Badge>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>
                            {pathway.current_step}/{pathway.total_steps} {t.steps}
                          </span>
                          <span>{pathway.completion_percentage}%</span>
                        </div>
                        <Progress value={pathway.completion_percentage} className="h-2" />
                      </div>

                      <Button
                        onClick={() => setSearchParams({ active: pathway.id })}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      >
                        {t.continue}
                      </Button>
                    </CardContent>
                  </Card>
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
          {Object.entries(t.categories).map(([key, label]) => (
            <Button
              key={key}
              variant={filter === key ? "default" : "outline"}
              onClick={() => setFilter(key)}
              className={filter === key ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : ""}
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPredefined.map((pathway) => {
            const Icon = pathway.icon;
            return (
              <Card
                key={pathway.key}
                onClick={() => setSearchParams({ pathway: pathway.key })}
                className="border-none shadow-lg hover:shadow-xl transition-all group overflow-hidden cursor-pointer h-full"
              >
                <div className={`h-2 bg-gradient-to-r ${pathway.gradient}`} />
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className={`w-12 h-12 bg-gradient-to-br ${pathway.gradient} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg text-foreground mb-1 group-hover:text-purple-600 transition-colors">
                        {language === "en" ? pathway.title_en : pathway.title_fr}
                      </h3>
                      <Badge className={difficultyStyle[pathway.difficulty]}>
                        {t.difficulty[pathway.difficulty]}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-sm font-semibold uppercase tracking-wide text-purple-600 mb-1">
                    {language === "en" ? pathway.tagline_en : pathway.tagline_fr}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {language === "en" ? pathway.description_en : pathway.description_fr}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="outline" className="text-sm">
                      <Clock className="w-3 h-3 mr-1" />
                      {pathway.duration_weeks} {t.weeks}
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                      <BookOpen className="w-3 h-3 mr-1" />
                      {pathway.steps.length} {t.steps}
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                      <Dumbbell className="w-3 h-3 mr-1" />
                      {countPathwayExercises(pathway)} {t.exercises}
                    </Badge>
                  </div>

                  <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white group-hover:opacity-90 transition-opacity">
                    {t.viewDetails}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}