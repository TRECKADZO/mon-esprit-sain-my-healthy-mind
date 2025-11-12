import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, ArrowRight, CheckCircle, Circle, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    currentPlan: "Plan de Traitement Actif",
    noPlan: "Aucun plan actif",
    generatePlan: "Générer un plan",
    viewFullPlan: "Voir le plan complet",
    progress: "Progression",
    daysRemaining: "jours restants",
    weeklyGoals: "Objectifs de la semaine",
    completed: "Complétés",
    improvementSince: "Amélioration depuis le début",
    todayExercises: "Exercices du jour",
    recommendations: "Recommandations"
  },
  en: {
    currentPlan: "Active Treatment Plan",
    noPlan: "No active plan",
    generatePlan: "Generate plan",
    viewFullPlan: "View full plan",
    progress: "Progress",
    daysRemaining: "days remaining",
    weeklyGoals: "Weekly goals",
    completed: "Completed",
    improvementSince: "Improvement since start",
    todayExercises: "Today's exercises",
    recommendations: "Recommendations"
  }
};

export default function CurrentPlan({ plan, language = "fr", onNoPlan }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  if (!plan) {
    return (
      <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <CardContent className="p-12 text-center">
          <Sparkles className="w-16 h-16 text-purple-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.noPlan}</h3>
          <p className="text-gray-600 mb-6">
            {language === "fr" 
              ? "Générez un plan personnalisé basé sur vos évaluations et objectifs" 
              : "Generate a personalized plan based on your assessments and goals"}
          </p>
          <Button 
            onClick={onNoPlan}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            {t.generatePlan}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const startDate = new Date(plan.start_date);
  const endDate = new Date(plan.end_date);
  const today = new Date();
  const daysRemaining = Math.max(0, Math.ceil((endDate - today) / (1000 * 60 * 60 * 24)));
  const improvement = plan.current_wellness - plan.wellness_baseline;

  // Get today's day name
  const todayDay = format(today, "EEEE", { locale });
  const todayExercises = plan.daily_exercises?.find(de => de.day === todayDay);

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-2xl mb-2">
              <Sparkles className="w-6 h-6 text-purple-500" />
              {t.currentPlan}
            </CardTitle>
            <h3 className="text-xl font-bold text-gray-900">{plan.title}</h3>
          </div>
          <Badge className="bg-purple-500 text-white">
            {daysRemaining} {t.daysRemaining}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Progress Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">{t.progress}</span>
            <span className="text-2xl font-bold text-gray-900">{plan.completion_percentage}%</span>
          </div>
          <Progress value={plan.completion_percentage} className="h-3 mb-2" />
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{format(startDate, "d MMM", { locale })}</span>
            <span>{format(endDate, "d MMM", { locale })}</span>
          </div>
        </div>

        {/* Improvement Badge */}
        {improvement > 0 && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-700">{t.improvementSince}</p>
                <p className="text-2xl font-bold text-green-600">+{improvement} points</p>
              </div>
            </div>
          </div>
        )}

        {/* Weekly Goals */}
        {plan.weekly_goals && plan.weekly_goals.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              {t.weeklyGoals}
            </h4>
            <div className="space-y-2">
              {plan.weekly_goals.map((goal, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-3 p-3 rounded-lg bg-white/60 hover:bg-white transition-colors"
                >
                  {goal.completed ? (
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                  )}
                  <span className={`text-sm ${goal.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                    {goal.goal}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Today's Exercises */}
        {todayExercises && todayExercises.exercises && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              {t.todayExercises} - {todayDay}
            </h4>
            <div className="grid gap-2">
              {todayExercises.exercises.map((exercise, index) => (
                <div 
                  key={index}
                  className={`p-3 rounded-lg border-2 ${
                    exercise.completed 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{exercise.title}</p>
                      <p className="text-sm text-gray-600">{exercise.description}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {exercise.duration_minutes} min
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Insights */}
        {plan.ai_insights && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200">
            <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-500" />
              IA Coach
            </h4>
            <p className="text-sm text-gray-700 leading-relaxed">{plan.ai_insights}</p>
          </div>
        )}

        {/* View Full Plan Button */}
        <Button 
          onClick={() => window.location.href = '/TreatmentPlans'}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
        >
          {t.viewFullPlan}
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}