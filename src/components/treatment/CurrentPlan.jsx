import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Calendar,
  Target,
  TrendingUp,
  CheckCircle,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Heart,
  Book,
  Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    currentPlan: "Mon plan actuel",
    noPlan: "Aucun plan actif",
    generatePlan: "Générer un plan personnalisé",
    progress: "Progression",
    duration: "Durée",
    focus: "Focus principal",
    insights: "Insights IA",
    dailyExercises: "Exercices quotidiens",
    weeklyGoals: "Objectifs hebdomadaires",
    resources: "Ressources recommandées",
    therapists: "Thérapeutes suggérés",
    daysRemaining: "jours restants",
    completed: "Complété",
    showMore: "Voir plus",
    showLess: "Voir moins",
    markComplete: "Marquer comme fait",
    viewDetails: "Voir détails",
    startDate: "Début",
    endDate: "Fin",
    baseline: "Score initial",
    current: "Score actuel",
    improvement: "Amélioration"
  },
  en: {
    currentPlan: "My Current Plan",
    noPlan: "No active plan",
    generatePlan: "Generate personalized plan",
    progress: "Progress",
    duration: "Duration",
    focus: "Main Focus",
    insights: "AI Insights",
    dailyExercises: "Daily Exercises",
    weeklyGoals: "Weekly Goals",
    resources: "Recommended Resources",
    therapists: "Suggested Therapists",
    daysRemaining: "days remaining",
    completed: "Completed",
    showMore: "Show more",
    showLess: "Show less",
    markComplete: "Mark as done",
    viewDetails: "View details",
    startDate: "Start",
    endDate: "End",
    baseline: "Baseline score",
    current: "Current score",
    improvement: "Improvement"
  }
};

const exerciseIcons = {
  breathing: "🌬️",
  meditation: "🧘",
  journaling: "📝",
  physical: "🏃",
  social: "👥",
  therapy: "💬"
};

export default function CurrentPlan({ plan, language = "fr", onNoPlan }) {
  const [expandedDay, setExpandedDay] = useState(null);
  const [showInsights, setShowInsights] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const updatePlanMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TreatmentPlan.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatmentPlans'] });
    }
  });

  if (!plan) {
    return (
      <Card className="border-none shadow-xl">
        <CardContent className="p-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-purple-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.noPlan}</h3>
          <p className="text-gray-600 mb-6">{t.generatePlan}</p>
          <Button 
            onClick={onNoPlan}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {t.generatePlan}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleToggleExercise = (dayIndex, exerciseIndex) => {
    const updatedDailyExercises = [...plan.daily_exercises];
    updatedDailyExercises[dayIndex].exercises[exerciseIndex].completed = 
      !updatedDailyExercises[dayIndex].exercises[exerciseIndex].completed;

    const totalExercises = updatedDailyExercises.reduce((sum, day) => sum + day.exercises.length, 0);
    const completedExercises = updatedDailyExercises.reduce(
      (sum, day) => sum + day.exercises.filter(e => e.completed).length, 0
    );
    const completionPercentage = Math.round((completedExercises / totalExercises) * 100);

    updatePlanMutation.mutate({
      id: plan.id,
      data: {
        daily_exercises: updatedDailyExercises,
        completion_percentage: completionPercentage
      }
    });
  };

  const handleToggleGoal = (goalIndex) => {
    const updatedGoals = [...plan.weekly_goals];
    updatedGoals[goalIndex].completed = !updatedGoals[goalIndex].completed;

    updatePlanMutation.mutate({
      id: plan.id,
      data: { weekly_goals: updatedGoals }
    });
  };

  const daysRemaining = Math.ceil(
    (new Date(plan.end_date) - new Date()) / (1000 * 60 * 60 * 24)
  );

  const improvement = plan.wellness_baseline && plan.current_wellness
    ? plan.wellness_baseline - plan.current_wellness
    : 0;

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-2xl font-bold mb-2">{plan.title}</CardTitle>
            <div className="flex flex-wrap gap-2">
              {plan.primary_focus?.map((focus, index) => (
                <Badge key={index} className="bg-white/20 text-white">
                  {focus}
                </Badge>
              ))}
            </div>
          </div>
          <Badge className="bg-white text-purple-600">
            {daysRemaining} {t.daysRemaining}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Progress Overview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">{t.progress}</span>
            <span className="text-2xl font-bold text-purple-600">{plan.completion_percentage}%</span>
          </div>
          <Progress value={plan.completion_percentage} className="h-3" />
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-xl">
              <p className="text-xs text-gray-600 mb-1">{t.baseline}</p>
              <p className="text-2xl font-bold text-blue-600">{plan.wellness_baseline}</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-xl">
              <p className="text-xs text-gray-600 mb-1">{t.current}</p>
              <p className="text-2xl font-bold text-green-600">{plan.current_wellness}</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-xl">
              <p className="text-xs text-gray-600 mb-1">{t.improvement}</p>
              <p className="text-2xl font-bold text-purple-600">
                {improvement > 0 ? `+${improvement}` : improvement}
              </p>
            </div>
          </div>
        </div>

        {/* AI Insights */}
        {plan.ai_insights && (
          <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
            <button
              onClick={() => setShowInsights(!showInsights)}
              className="flex items-center justify-between w-full text-left"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <span className="font-semibold text-gray-900">{t.insights}</span>
              </div>
              {showInsights ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            <AnimatePresence>
              {showInsights && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-3 text-gray-700 whitespace-pre-line"
                >
                  {plan.ai_insights}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Daily Exercises */}
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            {t.dailyExercises}
          </h3>
          <div className="space-y-3">
            {plan.daily_exercises?.map((day, dayIndex) => (
              <Card key={dayIndex} className="border border-gray-200">
                <CardHeader 
                  className="p-4 cursor-pointer hover:bg-gray-50"
                  onClick={() => setExpandedDay(expandedDay === dayIndex ? null : dayIndex)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900">{day.day}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {day.exercises.filter(e => e.completed).length}/{day.exercises.length}
                      </Badge>
                      {expandedDay === dayIndex ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </CardHeader>
                <AnimatePresence>
                  {expandedDay === dayIndex && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                    >
                      <CardContent className="p-4 pt-0 space-y-3">
                        {day.exercises.map((exercise, exerciseIndex) => (
                          <div key={exerciseIndex} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                            <Checkbox
                              checked={exercise.completed}
                              onCheckedChange={() => handleToggleExercise(dayIndex, exerciseIndex)}
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xl">{exerciseIcons[exercise.type]}</span>
                                <p className={`font-semibold ${exercise.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                  {exercise.title}
                                </p>
                              </div>
                              <p className="text-sm text-gray-600 mb-1">{exercise.description}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                {exercise.duration_minutes} min
                              </div>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ))}
          </div>
        </div>

        {/* Weekly Goals */}
        {plan.weekly_goals && plan.weekly_goals.length > 0 && (
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-500" />
              {t.weeklyGoals}
            </h3>
            <div className="space-y-2">
              {plan.weekly_goals.map((goal, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Checkbox
                    checked={goal.completed}
                    onCheckedChange={() => handleToggleGoal(index)}
                  />
                  <p className={`flex-1 ${goal.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                    {goal.goal}
                  </p>
                  {goal.completed && <CheckCircle className="w-5 h-5 text-green-500" />}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}