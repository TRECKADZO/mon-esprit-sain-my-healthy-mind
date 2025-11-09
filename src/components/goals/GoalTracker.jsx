import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Plus, CheckCircle, Clock, Pause, TrendingDown, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import GoalForm from "./GoalForm";

const translations = {
  fr: {
    title: "Mes Objectifs",
    addGoal: "Nouvel objectif",
    noGoals: "Aucun objectif défini",
    active: "Actif",
    completed: "Complété",
    paused: "En pause",
    progress: "Progression",
    targetDate: "Date cible",
    startDate: "Date de début",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      sleep: "Sommeil",
      therapy: "Thérapie",
      meditation: "Méditation",
      exercise: "Exercice",
      social: "Social",
      other: "Autre"
    },
    status: {
      active: "En cours",
      completed: "Complété",
      paused: "En pause",
      cancelled: "Annulé"
    }
  },
  en: {
    title: "My Goals",
    addGoal: "New Goal",
    noGoals: "No goals set",
    active: "Active",
    completed: "Completed",
    paused: "Paused",
    progress: "Progress",
    targetDate: "Target Date",
    startDate: "Start Date",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      sleep: "Sleep",
      therapy: "Therapy",
      meditation: "Meditation",
      exercise: "Exercise",
      social: "Social",
      other: "Other"
    },
    status: {
      active: "Active",
      completed: "Completed",
      paused: "Paused",
      cancelled: "Cancelled"
    }
  }
};

const categoryColors = {
  anxiety: "from-blue-400 to-blue-500",
  depression: "from-purple-400 to-purple-500",
  stress: "from-red-400 to-red-500",
  sleep: "from-indigo-400 to-indigo-500",
  therapy: "from-teal-400 to-teal-500",
  meditation: "from-green-400 to-green-500",
  exercise: "from-orange-400 to-orange-500",
  social: "from-pink-400 to-pink-500",
  other: "from-gray-400 to-gray-500"
};

const statusIcons = {
  active: Clock,
  completed: CheckCircle,
  paused: Pause
};

export default function GoalTracker({ language }) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("active");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const queryClient = useQueryClient();

  const { data: goals } = useQuery({
    queryKey: ['mentalHealthGoals'],
    queryFn: () => base44.entities.MentalHealthGoal.list('-created_date'),
    initialData: [],
  });

  const updateGoalMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MentalHealthGoal.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentalHealthGoals'] });
    },
  });

  const filteredGoals = goals.filter(goal => filter === "all" || goal.status === filter);

  const getStatusColor = (status) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "active": return "bg-blue-100 text-blue-800";
      case "paused": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-500" />
              {t.title}
            </CardTitle>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.addGoal}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            {["active", "completed", "paused", "all"].map((status) => (
              <Button
                key={status}
                variant={filter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(status)}
              >
                {t.status[status] || "Tous"}
              </Button>
            ))}
          </div>

          <AnimatePresence mode="popLayout">
            {filteredGoals.length > 0 ? (
              <div className="space-y-4">
                {filteredGoals.map((goal, index) => {
                  const StatusIcon = statusIcons[goal.status] || Target;
                  const categoryGradient = categoryColors[goal.category] || categoryColors.other;

                  return (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="border-2 border-gray-100 hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${categoryGradient} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                              <Target className="w-7 h-7 text-white" />
                            </div>
                            
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h3 className="font-bold text-lg text-gray-900 mb-1">
                                    {goal.title}
                                  </h3>
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline">
                                      {t.categories[goal.category]}
                                    </Badge>
                                    <Badge className={getStatusColor(goal.status)}>
                                      <StatusIcon className="w-3 h-3 mr-1" />
                                      {t.status[goal.status]}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-3xl font-bold text-gray-900">
                                    {Math.round(goal.progress_percentage)}%
                                  </div>
                                </div>
                              </div>

                              {goal.description && (
                                <p className="text-sm text-gray-600 mb-3">{goal.description}</p>
                              )}

                              <Progress 
                                value={goal.progress_percentage} 
                                className="h-2 mb-3"
                              />

                              <div className="flex items-center justify-between text-sm text-gray-600">
                                <div className="flex items-center gap-4">
                                  <span>{t.startDate}: {format(new Date(goal.start_date), "dd MMM yyyy", { locale })}</span>
                                  {goal.target_date && (
                                    <span>{t.targetDate}: {format(new Date(goal.target_date), "dd MMM yyyy", { locale })}</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">{goal.current_value}</span>
                                  <span>/</span>
                                  <span>{goal.target_value}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">{t.noGoals}</p>
              </div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {showForm && (
        <GoalForm
          onClose={() => setShowForm(false)}
          language={language}
        />
      )}
    </div>
  );
}