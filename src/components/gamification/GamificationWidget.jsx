import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Flame, TrendingUp, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Votre Progression",
    level: "Niveau",
    points: "Points",
    nextLevel: "Prochain niveau",
    currentStreak: "Série actuelle",
    longestStreak: "Meilleure série",
    days: "jours",
    achievements: "Réalisations",
    recentBadges: "Badges récents",
    viewAll: "Voir tout",
    pointsToNext: "points pour le niveau",
    dailyActivities: "Activités du jour",
    earnPoints: "Gagnez des points"
  },
  en: {
    title: "Your Progress",
    level: "Level",
    points: "Points",
    nextLevel: "Next level",
    currentStreak: "Current streak",
    longestStreak: "Longest streak",
    days: "days",
    achievements: "Achievements",
    recentBadges: "Recent badges",
    viewAll: "View all",
    pointsToNext: "points to level",
    dailyActivities: "Daily activities",
    earnPoints: "Earn points"
  }
};

const levelThresholds = [0, 50, 150, 300, 500, 750, 1000, 1500, 2000, 3000];

export default function GamificationWidget({ language = "fr" }) {
  const t = translations[language];
  const queryClient = useQueryClient();

  const { data: userProgress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: () => base44.entities.UserProgress.list(),
    initialData: [],
  });

  const { data: badges } = useQuery({
    queryKey: ['badges'],
    queryFn: () => base44.entities.Badge.list(),
    initialData: [],
  });

  const progress = userProgress[0] || {
    total_points: 0,
    level: 1,
    current_streak: 0,
    longest_streak: 0,
    badges: []
  };

  const currentLevel = progress.level || 1;
  const currentPoints = progress.total_points || 0;
  const nextLevelThreshold = levelThresholds[currentLevel] || levelThresholds[levelThresholds.length - 1];
  const previousLevelThreshold = levelThresholds[currentLevel - 1] || 0;
  const pointsInLevel = currentPoints - previousLevelThreshold;
  const pointsNeeded = nextLevelThreshold - previousLevelThreshold;
  const levelProgress = (pointsInLevel / pointsNeeded) * 100;

  const recentBadges = progress.badges?.slice(-3).reverse() || [];

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Level & Points */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t.level}</p>
                <p className="text-2xl font-bold text-gray-900">{currentLevel}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">{t.points}</p>
              <p className="text-2xl font-bold text-purple-600">{currentPoints}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Progress value={levelProgress} className="h-3" />
            <p className="text-xs text-gray-500 text-center">
              {nextLevelThreshold - currentPoints} {t.pointsToNext} {currentLevel + 1}
            </p>
          </div>
        </div>

        {/* Streaks */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <span className="text-sm font-medium text-gray-700">{t.currentStreak}</span>
            </div>
            <p className="text-3xl font-bold text-orange-600">{progress.current_streak || 0}</p>
            <p className="text-xs text-gray-500">{t.days}</p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">{t.longestStreak}</span>
            </div>
            <p className="text-3xl font-bold text-blue-600">{progress.longest_streak || 0}</p>
            <p className="text-xs text-gray-500">{t.days}</p>
          </div>
        </div>

        {/* Recent Badges */}
        {recentBadges.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              {t.recentBadges}
            </h4>
            <div className="space-y-2">
              <AnimatePresence>
                {recentBadges.map((badge, index) => (
                  <motion.div
                    key={badge.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/60 hover:bg-white transition-colors"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                      <Star className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900">{badge.name}</p>
                      <p className="text-xs text-gray-500">{badge.description}</p>
                    </div>
                    <Badge className="bg-purple-100 text-purple-800">
                      +{badges.find(b => b.badge_id === badge.id)?.points || 0}
                    </Badge>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-white/60">
            <p className="text-2xl font-bold text-purple-600">{progress.assessments_completed || 0}</p>
            <p className="text-xs text-gray-600">Évaluations</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-white/60">
            <p className="text-2xl font-bold text-blue-600">{progress.sessions_attended || 0}</p>
            <p className="text-xs text-gray-600">Séances</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-white/60">
            <p className="text-2xl font-bold text-green-600">{progress.goals_achieved || 0}</p>
            <p className="text-xs text-gray-600">Objectifs</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}