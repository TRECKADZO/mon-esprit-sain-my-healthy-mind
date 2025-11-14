import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  Circle, 
  Star, 
  Award,
  Sparkles,
  Target,
  TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Exercices & Méditations",
    completed: "Complété",
    pending: "En cours",
    points: "pts",
    complete: "Terminer",
    completed_full: "Terminé",
    todayGoal: "Objectif du jour",
    weekProgress: "Progrès semaine",
    totalCompleted: "Total complété",
    noExercises: "Aucun exercice",
    startPlan: "Commencer un plan",
    wellDone: "Bravo !",
    keepGoing: "Continuez !",
    rewards: "Récompenses",
    unlock: "Débloquer"
  },
  en: {
    title: "Exercises & Meditations",
    completed: "Completed",
    pending: "Pending",
    points: "pts",
    complete: "Complete",
    completed_full: "Completed",
    todayGoal: "Today's goal",
    weekProgress: "Week progress",
    totalCompleted: "Total completed",
    noExercises: "No exercises",
    startPlan: "Start a plan",
    wellDone: "Well done!",
    keepGoing: "Keep going!",
    rewards: "Rewards",
    unlock: "Unlock"
  }
};

export default function ExerciseProgress({ language, treatmentPlan, userProgress }) {
  const queryClient = useQueryClient();
  const t = translations[language];

  const completeExerciseMutation = useMutation({
    mutationFn: async ({ planId, dayIndex, exerciseIndex }) => {
      const plan = await base44.entities.TreatmentPlan.list();
      const currentPlan = plan.find(p => p.id === planId);
      
      const updatedDailyExercises = [...currentPlan.daily_exercises];
      updatedDailyExercises[dayIndex].exercises[exerciseIndex].completed = true;
      
      const totalExercises = updatedDailyExercises.reduce((sum, day) => sum + day.exercises.length, 0);
      const completedExercises = updatedDailyExercises.reduce((sum, day) => 
        sum + day.exercises.filter(ex => ex.completed).length, 0);
      const completionPercentage = Math.round((completedExercises / totalExercises) * 100);

      await base44.entities.TreatmentPlan.update(planId, {
        daily_exercises: updatedDailyExercises,
        completion_percentage: completionPercentage
      });

      const currentUserProgress = userProgress[0];
      if (currentUserProgress) {
        await base44.entities.UserProgress.update(currentUserProgress.id, {
          total_points: (currentUserProgress.total_points || 0) + 10
        });
      }

      return { completionPercentage, points: 10 };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatmentPlans'] });
      queryClient.invalidateQueries({ queryKey: ['userProgress'] });
    }
  });

  if (!treatmentPlan || !treatmentPlan.daily_exercises) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-8 text-center">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm mb-4">{t.noExercises}</p>
          <Button 
            className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white h-9 text-xs"
            onClick={() => window.location.href = '/TreatmentPlans'}
          >
            {t.startPlan}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const todayDay = new Date().toLocaleDateString('fr-FR', { weekday: 'long' });
  const todayExercises = treatmentPlan.daily_exercises.find(d => 
    d.day.toLowerCase() === todayDay.toLowerCase()
  );

  const todayDayIndex = treatmentPlan.daily_exercises.findIndex(d => 
    d.day.toLowerCase() === todayDay.toLowerCase()
  );

  const totalExercises = treatmentPlan.daily_exercises.reduce((sum, day) => 
    sum + day.exercises.length, 0);
  const completedExercises = treatmentPlan.daily_exercises.reduce((sum, day) => 
    sum + day.exercises.filter(ex => ex.completed).length, 0);

  const weekProgress = Math.round((completedExercises / totalExercises) * 100);

  return (
    <div className="space-y-3">
      <Card className="border-none shadow-lg bg-gradient-to-br from-yellow-50 to-orange-50 overflow-hidden">
        <CardContent className="p-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-900">{completedExercises}</p>
              <p className="text-[10px] text-gray-600">{t.totalCompleted}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{weekProgress}%</p>
              <p className="text-[10px] text-gray-600">{t.weekProgress}</p>
            </div>
            <div>
              <Award className="w-8 h-8 text-yellow-600 mx-auto" />
              <p className="text-[10px] text-gray-600">{completedExercises * 10} pts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Sparkles className="w-4 h-4 text-yellow-500 flex-shrink-0" />
            <span className="truncate">{t.todayGoal}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {todayExercises ? (
            <div className="space-y-2">
              {todayExercises.exercises.map((exercise, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-3 rounded-lg border-2 ${
                    exercise.completed 
                      ? 'bg-green-50 border-green-300' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0 mt-0.5">
                      {exercise.completed ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-semibold ${exercise.completed ? 'line-through text-gray-500' : 'text-gray-900'} line-clamp-1`}>
                        {exercise.title}
                      </p>
                      <p className="text-xs text-gray-600 line-clamp-1">{exercise.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[9px] h-4 px-1">
                          {exercise.duration_minutes} min
                        </Badge>
                        <Badge className="bg-yellow-100 text-yellow-800 text-[9px] h-4 px-1">
                          +10 {t.points}
                        </Badge>
                      </div>
                    </div>
                    {!exercise.completed && (
                      <Button
                        size="sm"
                        onClick={() => completeExerciseMutation.mutate({
                          planId: treatmentPlan.id,
                          dayIndex: todayDayIndex,
                          exerciseIndex: index
                        })}
                        disabled={completeExerciseMutation.isPending}
                        className="bg-gradient-to-r from-green-500 to-emerald-500 text-white h-7 px-3 text-[10px] flex-shrink-0"
                      >
                        {t.complete}
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <Sparkles className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-xs">Pas d'exercice aujourd'hui</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}