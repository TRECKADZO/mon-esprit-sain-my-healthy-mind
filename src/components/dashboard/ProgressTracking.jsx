import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Target, Calendar, Award } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Suivi de Progression",
    wellnessScore: "Score de Bien-être",
    improvement: "Amélioration",
    decline: "Baisse",
    stable: "Stable",
    lastAssessment: "Dernière évaluation",
    sessionsCompleted: "Séances complétées",
    nextSession: "Prochaine séance",
    goalsProgress: "Progression des objectifs",
    noData: "Aucune donnée de progression",
    trends: "Tendances"
  },
  en: {
    title: "Progress Tracking",
    wellnessScore: "Wellness Score",
    improvement: "Improvement",
    decline: "Decline",
    stable: "Stable",
    lastAssessment: "Last assessment",
    sessionsCompleted: "Sessions completed",
    nextSession: "Next session",
    goalsProgress: "Goals progress",
    noData: "No progress data",
    trends: "Trends"
  }
};

export default function ProgressTracking({ assessments, sessions, language = "fr" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Calculate wellness trend
  const getWellnessTrend = () => {
    if (assessments.length < 2) return { trend: "stable", change: 0 };
    
    const latest = assessments[0];
    const previous = assessments[1];
    
    const latestScore = 100 - latest.total_score;
    const previousScore = 100 - previous.total_score;
    const change = latestScore - previousScore;
    
    if (change > 5) return { trend: "improvement", change };
    if (change < -5) return { trend: "decline", change: Math.abs(change) };
    return { trend: "stable", change: 0 };
  };

  const completedSessions = sessions.filter(s => s.status === 'completed').length;
  const upcomingSessions = sessions.filter(s => s.status === 'scheduled');
  const nextSession = upcomingSessions.length > 0 ? upcomingSessions[0] : null;
  
  const { trend, change } = getWellnessTrend();
  const latestScore = assessments.length > 0 ? 100 - assessments[0].total_score : 0;

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Wellness Score with Trend */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-600">{t.wellnessScore}</span>
            {trend !== "stable" && (
              <Badge className={trend === "improvement" ? "bg-green-500" : "bg-orange-500"}>
                {trend === "improvement" ? (
                  <TrendingUp className="w-3 h-3 mr-1" />
                ) : (
                  <TrendingDown className="w-3 h-3 mr-1" />
                )}
                {change > 0 ? `+${change}%` : `${change}%`}
              </Badge>
            )}
          </div>
          <div className="flex items-end gap-3 mb-3">
            <span className="text-4xl font-bold text-gray-900">{latestScore}%</span>
            <span className="text-sm text-gray-500 mb-2">
              {t[trend]}
            </span>
          </div>
          <Progress value={latestScore} className="h-3" />
          {assessments.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {t.lastAssessment}: {format(new Date(assessments[0].date), "d MMM yyyy", { locale })}
            </p>
          )}
        </div>

        {/* Sessions Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border-2 border-gray-100 hover:border-blue-200 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-purple-500" />
              <span className="text-sm font-medium text-gray-600">{t.sessionsCompleted}</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{completedSessions}</p>
          </div>

          <div className="p-4 rounded-xl border-2 border-gray-100 hover:border-green-200 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-gray-600">{t.nextSession}</span>
            </div>
            {nextSession ? (
              <p className="text-lg font-bold text-gray-900">
                {format(new Date(nextSession.session_date), "d MMM", { locale })}
              </p>
            ) : (
              <p className="text-sm text-gray-400">-</p>
            )}
          </div>
        </div>

        {/* Assessment History Mini Chart */}
        {assessments.length >= 3 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">{t.trends}</h4>
            <div className="flex items-end justify-between gap-2 h-20">
              {assessments.slice(0, 5).reverse().map((assessment, index) => {
                const score = 100 - assessment.total_score;
                const height = (score / 100) * 100;
                return (
                  <div key={assessment.id} className="flex-1 flex flex-col items-center gap-1">
                    <div 
                      className="w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t-lg transition-all hover:opacity-80"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-xs text-gray-400">
                      {format(new Date(assessment.date), "dd/MM", { locale })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}