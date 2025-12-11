import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, Users, Calendar, Target, CheckCircle2, 
  Flame, Award, TrendingUp, Clock
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    participants: "participants",
    completions: "complétés",
    endsIn: "Se termine dans",
    days: "jours",
    join: "Rejoindre",
    continue: "Continuer",
    completed: "Complété",
    yourProgress: "Votre progression",
    target: "Objectif",
    points: "pts",
    featured: "⭐ À la une"
  },
  en: {
    participants: "participants",
    completions: "completed",
    endsIn: "Ends in",
    days: "days",
    join: "Join",
    continue: "Continue",
    completed: "Completed",
    yourProgress: "Your progress",
    target: "Target",
    points: "pts",
    featured: "⭐ Featured"
  }
};

const categoryIcons = {
  physical: TrendingUp,
  mental: Award,
  nutrition: Target,
  sleep: Clock,
  social: Users,
  mindfulness: Flame
};

export default function ChallengeCard({ challenge, participation, onJoin, onView, language = "fr" }) {
  const t = translations[language];
  const Icon = categoryIcons[challenge.category] || Trophy;
  
  const title = language === 'fr' ? challenge.title_fr : challenge.title_en;
  const description = language === 'fr' ? challenge.description_fr : challenge.description_en;
  
  const daysLeft = challenge.end_date 
    ? differenceInDays(new Date(challenge.end_date), new Date())
    : null;
  
  const progress = participation 
    ? Math.min((participation.current_progress / participation.target_value) * 100, 100)
    : 0;

  const isCompleted = participation?.is_completed;
  const isParticipating = !!participation;

  return (
    <Card className={`border-none shadow-lg hover:shadow-xl transition-all overflow-hidden ${
      challenge.is_featured ? 'ring-2 ring-yellow-400' : ''
    }`}>
      {challenge.is_featured && (
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold py-1 px-3 text-center">
          {t.featured}
        </div>
      )}
      
      <CardHeader>
        <div className="flex items-start justify-between mb-3">
          <div className={`w-14 h-14 bg-gradient-to-br ${challenge.color || 'from-blue-500 to-purple-500'} rounded-xl flex items-center justify-center shadow-lg`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="text-xs">
              {challenge.type === 'weekly' ? '📅 7j' : challenge.type === 'monthly' ? '📅 30j' : '♾️'}
            </Badge>
            {isCompleted && (
              <Badge className="bg-green-500 text-xs">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {t.completed}
              </Badge>
            )}
          </div>
        </div>
        
        <CardTitle className="text-lg mb-2">{title}</CardTitle>
        <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">
              {challenge.participants_count} {t.participants}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="font-bold text-yellow-600">
              {challenge.points_reward} {t.points}
            </span>
          </div>
        </div>

        {/* Progress (if participating) */}
        {isParticipating && !isCompleted && (
          <div>
            <div className="flex justify-between text-xs text-gray-600 mb-2">
              <span>{t.yourProgress}</span>
              <span className="font-bold">
                {participation.current_progress} / {participation.target_value} {challenge.target_unit}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* Time remaining */}
        {daysLeft !== null && daysLeft > 0 && (
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
            <Calendar className="w-4 h-4" />
            <span>{t.endsIn} {daysLeft} {t.days}</span>
          </div>
        )}

        {/* Action button */}
        <Button
          onClick={isParticipating ? onView : onJoin}
          className={`w-full ${
            isCompleted 
              ? 'bg-green-500 hover:bg-green-600' 
              : isParticipating
              ? 'bg-gradient-to-r from-blue-500 to-purple-500'
              : 'bg-gradient-to-r from-orange-500 to-pink-500'
          }`}
          disabled={isCompleted}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              {t.completed}
            </>
          ) : isParticipating ? (
            <>
              <TrendingUp className="w-4 h-4 mr-2" />
              {t.continue}
            </>
          ) : (
            <>
              <Flame className="w-4 h-4 mr-2" />
              {t.join}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}