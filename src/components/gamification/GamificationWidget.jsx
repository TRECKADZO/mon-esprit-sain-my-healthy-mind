import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, TrendingUp, Award, Zap, Target, Heart, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Progression & Récompenses",
    level: "Niveau",
    points: "Points",
    nextLevel: "Prochain niveau",
    recentAchievements: "Dernières récompenses",
    earnPoints: "Gagnez des points",
    activities: {
      mood_log: "Journal d'humeur quotidien",
      assessment: "Auto-évaluation complétée",
      appointment: "Rendez-vous assisté",
      goal_achieved: "Objectif atteint",
      plan_exercise: "Exercice du plan",
      streak_7: "Série de 7 jours",
      streak_30: "Série de 30 jours"
    },
    pointValues: {
      mood_log: "+10 pts",
      assessment: "+50 pts",
      appointment: "+100 pts",
      goal_achieved: "+75 pts",
      plan_exercise: "+25 pts",
      streak_7: "+150 pts",
      streak_30: "+500 pts"
    },
    viewAllBadges: "Voir tous les badges",
    todayProgress: "Progression du jour",
    completed: "Complété"
  },
  en: {
    title: "Progress & Rewards",
    level: "Level",
    points: "Points",
    nextLevel: "Next level",
    recentAchievements: "Recent achievements",
    earnPoints: "Earn points",
    activities: {
      mood_log: "Daily mood log",
      assessment: "Assessment completed",
      appointment: "Appointment attended",
      goal_achieved: "Goal achieved",
      plan_exercise: "Plan exercise",
      streak_7: "7-day streak",
      streak_30: "30-day streak"
    },
    pointValues: {
      mood_log: "+10 pts",
      assessment: "+50 pts",
      appointment: "+100 pts",
      goal_achieved: "+75 pts",
      plan_exercise: "+25 pts",
      streak_7: "+150 pts",
      streak_30: "+500 pts"
    },
    viewAllBadges: "View all badges",
    todayProgress: "Today's progress",
    completed: "Completed"
  }
};

const POINTS_CONFIG = {
  mood_log: 10,
  assessment: 50,
  appointment: 100,
  goal_achieved: 75,
  plan_exercise: 25,
  streak_7: 150,
  streak_30: 500
};

const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];

export default function GamificationWidget({ language }) {
  const [showAnimation, setShowAnimation] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: userProgress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: async () => {
      const progress = await base44.entities.UserProgress.list();
      if (progress.length === 0) {
        // Initialize user progress
        const newProgress = await base44.entities.UserProgress.create({
          total_points: 0,
          level: 1,
          badges: [],
          current_streak: 0,
          longest_streak: 0,
          assessments_completed: 0,
          sessions_attended: 0,
          goals_achieved: 0
        });
        return [newProgress];
      }
      return progress;
    },
    initialData: [],
  });

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 1),
    initialData: [],
  });

  const { data: badges } = useQuery({
    queryKey: ['badges'],
    queryFn: () => base44.entities.Badge.list(),
    initialData: [],
  });

  const awardPointsMutation = useMutation({
    mutationFn: async ({ points, activity }) => {
      const progress = userProgress[0];
      if (!progress) return;

      const newTotalPoints = progress.total_points + points;
      const newLevel = calculateLevel(newTotalPoints);

      await base44.entities.UserProgress.update(progress.id, {
        total_points: newTotalPoints,
        level: newLevel
      });

      return { points, activity, newLevel };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['userProgress'] });
      setShowAnimation(data);
      setTimeout(() => setShowAnimation(null), 3000);
    },
  });

  const calculateLevel = (points) => {
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (points >= LEVEL_THRESHOLDS[i]) {
        return i + 1;
      }
    }
    return 1;
  };

  const getCurrentLevelProgress = () => {
    const progress = userProgress[0];
    if (!progress) return { current: 0, needed: 100, percentage: 0 };

    const currentLevel = progress.level;
    const currentThreshold = LEVEL_THRESHOLDS[currentLevel - 1];
    const nextThreshold = LEVEL_THRESHOLDS[currentLevel] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
    
    const pointsInLevel = progress.total_points - currentThreshold;
    const pointsNeeded = nextThreshold - currentThreshold;
    const percentage = (pointsInLevel / pointsNeeded) * 100;

    return {
      current: pointsInLevel,
      needed: pointsNeeded,
      percentage: Math.min(percentage, 100)
    };
  };

  const getTodayActivities = () => {
    const today = new Date().toISOString().split('T')[0];
    const hasMoodToday = moodEntries.some(entry => entry.date === today);

    return [
      { 
        id: 'mood_log', 
        completed: hasMoodToday,
        icon: Heart 
      }
    ];
  };

  const progress = userProgress[0];
  const levelProgress = getCurrentLevelProgress();
  const todayActivities = getTodayActivities();
  const recentBadges = progress?.badges?.slice(-3) || [];

  return (
    <>
      <Card className="border-none shadow-xl bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-200/20 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-200/20 rounded-full translate-y-12 -translate-x-12" />
        
        <CardHeader className="relative z-10">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Trophy className="w-6 h-6 text-yellow-600" />
            {t.title}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6 relative z-10">
          {/* Level & Points */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t.level}</p>
                  <p className="text-2xl font-bold text-gray-900">{progress?.level || 1}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">{t.points}</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                  {progress?.total_points || 0}
                </p>
              </div>
            </div>

            {/* Progress to next level */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-600">
                <span>{levelProgress.current}/{levelProgress.needed} pts</span>
                <span>{t.nextLevel} {(progress?.level || 1) + 1}</span>
              </div>
              <Progress value={levelProgress.percentage} className="h-2" />
            </div>
          </div>

          {/* Today's Progress */}
          <div className="space-y-3">
            <h4 className="font-bold text-gray-900 text-sm">{t.todayProgress}</h4>
            <div className="space-y-2">
              {todayActivities.map((activity) => {
                const ActivityIcon = activity.icon;
                return (
                  <div
                    key={activity.id}
                    className={`flex items-center justify-between p-3 rounded-xl ${
                      activity.completed 
                        ? 'bg-green-100 border border-green-300' 
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ActivityIcon className={`w-4 h-4 ${activity.completed ? 'text-green-600' : 'text-gray-400'}`} />
                      <span className={`text-sm ${activity.completed ? 'text-green-700 font-medium' : 'text-gray-600'}`}>
                        {t.activities[activity.id]}
                      </span>
                    </div>
                    {activity.completed ? (
                      <Badge className="bg-green-500 text-white">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        {t.completed}
                      </Badge>
                    ) : (
                      <span className="text-sm text-gray-500">{t.pointValues[activity.id]}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Point Earning Activities */}
          <div className="space-y-3">
            <h4 className="font-bold text-gray-900 text-sm">{t.earnPoints}</h4>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(t.activities).slice(1, 5).map((key) => (
                <div key={key} className="p-2 bg-white rounded-lg border border-gray-200 text-center">
                  <p className="text-xs text-gray-600 mb-1">{t.activities[key]}</p>
                  <Badge className="bg-yellow-500 text-white text-xs">
                    {t.pointValues[key]}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Badges */}
          {recentBadges.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-900 text-sm">{t.recentAchievements}</h4>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => window.location.href = '/Dashboard'}
                  className="text-xs"
                >
                  {t.viewAllBadges}
                </Button>
              </div>
              <div className="flex gap-2">
                {recentBadges.map((badge, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg"
                    title={badge.name}
                  >
                    <Award className="w-6 h-6 text-white" />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Point Animation */}
      <AnimatePresence>
        {showAnimation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -50 }}
            className="fixed bottom-24 right-6 z-50 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-4 rounded-2xl shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8" />
              <div>
                <p className="font-bold text-lg">+{showAnimation.points} points!</p>
                <p className="text-sm text-white/90">{t.activities[showAnimation.activity]}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}