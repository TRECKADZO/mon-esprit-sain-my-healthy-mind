import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Zap, Heart, Brain, Target, Calendar, Award } from "lucide-react";
import { motion } from "framer-motion";
import SocialShare from "../social/SocialShare";

const translations = {
  fr: {
    title: "Vos Badges",
    earned: "Obtenu",
    locked: "Verrouillé",
    progress: "Progression",
    points: "points",
    requirement: "Requis"
  },
  en: {
    title: "Your Badges",
    earned: "Earned",
    locked: "Locked",
    progress: "Progress",
    points: "points",
    requirement: "Required"
  }
};

const iconMap = {
  Trophy,
  Star,
  Zap,
  Heart,
  Brain,
  Target,
  Calendar,
  Award
};

export default function BadgeShowcase({ language, userProgress }) {
  const t = translations[language];

  const { data: allBadges } = useQuery({
    queryKey: ['badges'],
    queryFn: () => base44.entities.Badge.list(),
    initialData: [],
  });

  const earnedBadgeIds = userProgress?.badges?.map(b => b.id) || [];

  const getBadgeProgress = (badge) => {
    const currentCount = {
      mood_entries: userProgress?.mood_entries_count || 0,
      assessments: userProgress?.assessments_completed || 0,
      sessions: userProgress?.sessions_attended || 0,
      goals: userProgress?.goals_achieved || 0,
      streak: userProgress?.current_streak || 0,
      plans: userProgress?.plans_completed || 0
    }[badge.requirement_type] || 0;

    return Math.min(100, (currentCount / badge.requirement_count) * 100);
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {allBadges.map((badge, index) => {
            const isEarned = earnedBadgeIds.includes(badge.badge_id);
            const progress = getBadgeProgress(badge);
            const Icon = iconMap[badge.icon] || Trophy;
            const title = language === "fr" ? badge.title_fr : badge.title_en;
            const description = language === "fr" ? badge.description_fr : badge.description_en;

            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className={`relative overflow-hidden ${
                    isEarned 
                      ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-400' 
                      : 'bg-gray-50 opacity-70'
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col items-center text-center">
                      <div 
                        className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 ${
                          isEarned 
                            ? `bg-gradient-to-br ${badge.color || 'from-yellow-400 to-orange-500'}` 
                            : 'bg-gray-300'
                        } shadow-lg`}
                      >
                        <Icon className={`w-8 h-8 ${isEarned ? 'text-white' : 'text-gray-500'}`} />
                      </div>
                      <h4 className="font-bold text-sm mb-1">{title}</h4>
                      <p className="text-xs text-gray-600 mb-2">{description}</p>
                      <Badge variant={isEarned ? "default" : "secondary"} className="text-xs">
                        {isEarned ? t.earned : `${progress.toFixed(0)}%`}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">+{badge.points} {t.points}</p>
                      {isEarned && (
                        <div className="mt-2">
                          <SocialShare 
                            language={language} 
                            variant="button"
                            message={language === 'fr' 
                              ? `J'ai débloqué le badge "${title}" sur Mon Esprit Sain ! 🏆` 
                              : `I unlocked the "${title}" badge on My Healthy Mind! 🏆`}
                          />
                        </div>
                      )}
                    </div>
                    {!isEarned && progress > 0 && (
                      <div className="mt-3">
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}