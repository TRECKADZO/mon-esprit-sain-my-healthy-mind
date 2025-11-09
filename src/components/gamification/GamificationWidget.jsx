import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Flame, TrendingUp, Award, Target } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Votre Progression",
    level: "Niveau",
    points: "Points",
    streak: "Série",
    days: "jours",
    nextLevel: "Prochain niveau",
    achievements: "Réalisations",
    badges: "Badges",
    viewAll: "Voir tout",
    assessments: "Évaluations complétées",
    sessions: "Sessions effectuées",
    goals: "Objectifs atteints"
  },
  en: {
    title: "Your Progress",
    level: "Level",
    points: "Points",
    streak: "Streak",
    days: "days",
    nextLevel: "Next level",
    achievements: "Achievements",
    badges: "Badges",
    viewAll: "View All",
    assessments: "Assessments completed",
    sessions: "Sessions attended",
    goals: "Goals achieved"
  }
};

const POINTS_PER_LEVEL = 1000;
const BADGE_DEFINITIONS = {
  first_assessment: {
    id: "first_assessment",
    name: { fr: "Premier Pas", en: "First Step" },
    description: { fr: "Première évaluation complétée", en: "First assessment completed" },
    icon: "🎯",
    points: 50
  },
  streak_7: {
    id: "streak_7",
    name: { fr: "Semaine Dédiée", en: "Dedicated Week" },
    description: { fr: "7 jours d'affilée", en: "7 days streak" },
    icon: "🔥",
    points: 100
  },
  streak_30: {
    id: "streak_30",
    name: { fr: "Mois Champion", en: "Champion Month" },
    description: { fr: "30 jours d'affilée", en: "30 days streak" },
    icon: "🏆",
    points: 500
  },
  sessions_5: {
    id: "sessions_5",
    name: { fr: "Engagement Thérapeutique", en: "Therapy Commitment" },
    description: { fr: "5 sessions complétées", en: "5 sessions completed" },
    icon: "💪",
    points: 200
  },
  goal_achiever: {
    id: "goal_achiever",
    name: { fr: "Atteigneur d'Objectifs", en: "Goal Achiever" },
    description: { fr: "Premier objectif atteint", en: "First goal achieved" },
    icon: "⭐",
    points: 150
  },
  assessments_10: {
    id: "assessments_10",
    name: { fr: "Auto-Évaluateur Expert", en: "Expert Self-Assessor" },
    description: { fr: "10 évaluations complétées", en: "10 assessments completed" },
    icon: "📊",
    points: 300
  }
};

export default function GamificationWidget({ language, onViewBadges }) {
  const t = translations[language];
  const queryClient = useQueryClient();

  const { data: progress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: async () => {
      const data = await base44.entities.UserProgress.list();
      if (!data || data.length === 0) {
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
        return newProgress;
      }
      return data[0];
    },
    initialData: null
  });

  const updateProgressMutation = useMutation({
    mutationFn: async (updates) => {
      if (progress?.id) {
        return base44.entities.UserProgress.update(progress.id, updates);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProgress'] });
    }
  });

  const calculateLevel = (points) => {
    return Math.floor(points / POINTS_PER_LEVEL) + 1;
  };

  const getPointsToNextLevel = () => {
    if (!progress) return POINTS_PER_LEVEL;
    const currentLevelPoints = (progress.level - 1) * POINTS_PER_LEVEL;
    const nextLevelPoints = progress.level * POINTS_PER_LEVEL;
    return nextLevelPoints - progress.total_points;
  };

  const getLevelProgress = () => {
    if (!progress) return 0;
    const currentLevelPoints = (progress.level - 1) * POINTS_PER_LEVEL;
    const pointsInCurrentLevel = progress.total_points - currentLevelPoints;
    return (pointsInCurrentLevel / POINTS_PER_LEVEL) * 100;
  };

  if (!progress) return null;

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-amber-50 to-yellow-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            {t.title}
          </CardTitle>
          <Badge className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white">
            {t.level} {progress.level}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="p-4 bg-white rounded-xl shadow-sm text-center"
          >
            <Star className="w-6 h-6 text-amber-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.total_points}</p>
            <p className="text-xs text-gray-600">{t.points}</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="p-4 bg-white rounded-xl shadow-sm text-center"
          >
            <Flame className="w-6 h-6 text-orange-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.current_streak}</p>
            <p className="text-xs text-gray-600">{t.days}</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="p-4 bg-white rounded-xl shadow-sm text-center"
          >
            <Award className="w-6 h-6 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.badges?.length || 0}</p>
            <p className="text-xs text-gray-600">{t.badges}</p>
          </motion.div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">{t.nextLevel}</span>
            <span className="text-sm font-semibold text-gray-900">
              {getPointsToNextLevel()} {t.points}
            </span>
          </div>
          <Progress value={getLevelProgress()} className="h-3" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{t.assessments}</span>
            <span className="font-semibold text-gray-900">{progress.assessments_completed}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{t.sessions}</span>
            <span className="font-semibold text-gray-900">{progress.sessions_attended}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{t.goals}</span>
            <span className="font-semibold text-gray-900">{progress.goals_achieved}</span>
          </div>
        </div>

        {progress.badges && progress.badges.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-700">{t.achievements}</span>
              {progress.badges.length > 3 && (
                <button
                  onClick={onViewBadges}
                  className="text-xs text-amber-600 hover:text-amber-700"
                >
                  {t.viewAll}
                </button>
              )}
            </div>
            <div className="flex gap-2">
              {progress.badges.slice(0, 3).map((badge, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="w-14 h-14 bg-white rounded-xl shadow-md flex items-center justify-center text-2xl"
                  title={badge.name}
                >
                  {badge.icon}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}