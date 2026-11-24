import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MobileSelect } from "@/components/ui/mobile-select";
import { TrendingUp, Heart, Target, Award, Calendar } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format, subDays, subMonths } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Suivi de Progression",
    subtitle: "Visualisez votre évolution",
    timeRange: "Période",
    last7Days: "7 derniers jours",
    last30Days: "30 derniers jours",
    last3Months: "3 derniers mois",
    last6Months: "6 derniers mois",
    moodTrends: "Tendances d'humeur",
    assessmentScores: "Scores d'évaluation",
    goalProgress: "Progression des objectifs",
    insights: "Analyses IA",
    averageMood: "Humeur moyenne",
    moodImprovement: "Amélioration",
    assessmentImprovement: "Amélioration",
    goalsAchieved: "Objectifs atteints",
    intensity: "Intensité",
    score: "Score",
    date: "Date",
    noData: "Pas encore de données",
    startTracking: "Commencez à suivre votre progression"
  },
  en: {
    title: "Progress Tracking",
    subtitle: "Visualize your evolution",
    timeRange: "Period",
    last7Days: "Last 7 days",
    last30Days: "Last 30 days",
    last3Months: "Last 3 months",
    last6Months: "Last 6 months",
    moodTrends: "Mood trends",
    assessmentScores: "Assessment scores",
    goalProgress: "Goal progress",
    insights: "AI Insights",
    averageMood: "Average mood",
    moodImprovement: "Improvement",
    assessmentImprovement: "Improvement",
    goalsAchieved: "Goals achieved",
    intensity: "Intensity",
    score: "Score",
    date: "Date",
    noData: "No data yet",
    startTracking: "Start tracking your progress"
  }
};

export default function PatientProgressTracker({ moodEntries, assessments, goals, language }) {
  const [timeRange, setTimeRange] = useState("30");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const getFilteredData = () => {
    const now = new Date();
    let startDate;

    switch(timeRange) {
      case "7":
        startDate = subDays(now, 7);
        break;
      case "30":
        startDate = subDays(now, 30);
        break;
      case "90":
        startDate = subMonths(now, 3);
        break;
      case "180":
        startDate = subMonths(now, 6);
        break;
      default:
        startDate = subDays(now, 30);
    }

    return {
      moods: moodEntries.filter(m => new Date(m.date) >= startDate),
      assessments: assessments.filter(a => new Date(a.date) >= startDate),
      goals: goals
    };
  };

  const filtered = getFilteredData();

  // Mood trend data
  const moodTrendData = filtered.moods
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(entry => ({
      date: format(new Date(entry.date), 'dd MMM', { locale }),
      intensity: entry.intensity,
      mood: entry.mood
    }));

  // Assessment scores data
  const assessmentData = filtered.assessments
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(assessment => ({
      date: format(new Date(assessment.date), 'dd MMM', { locale }),
      score: 100 - assessment.total_score, // Invert for improvement visual
      type: assessment.assessment_type
    }));

  // Goal progress data
  const goalProgressData = filtered.goals.map(goal => ({
    title: goal.title.substring(0, 20) + (goal.title.length > 20 ? '...' : ''),
    progress: goal.progress_percentage || 0,
    status: goal.status
  }));

  // Calculate insights
  const calculateInsights = () => {
    const avgMood = filtered.moods.length > 0
      ? filtered.moods.reduce((sum, m) => sum + m.intensity, 0) / filtered.moods.length
      : 0;

    const moodImprovement = filtered.moods.length >= 2
      ? filtered.moods[filtered.moods.length - 1].intensity - filtered.moods[0].intensity
      : 0;

    const assessmentImprovement = filtered.assessments.length >= 2
      ? filtered.assessments[0].total_score - filtered.assessments[filtered.assessments.length - 1].total_score
      : 0;

    const achievedGoals = filtered.goals.filter(g => g.status === 'completed').length;
    const totalGoals = filtered.goals.length;

    return {
      avgMood: avgMood.toFixed(1),
      moodImprovement: moodImprovement.toFixed(1),
      assessmentImprovement: assessmentImprovement.toFixed(1),
      goalsAchieved: `${achievedGoals}/${totalGoals}`
    };
  };

  const insights = calculateInsights();

  if (filtered.moods.length === 0 && filtered.assessments.length === 0 && filtered.goals.length === 0) {
    return (
      <Card className="border-none shadow-xl">
        <CardContent className="p-12 text-center">
          <TrendingUp className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg mb-2">{t.noData}</p>
          <p className="text-muted-foreground">{t.startTracking}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-blue-500" />
                {t.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">{t.subtitle}</p>
            </div>
            <MobileSelect
              value={timeRange}
              onValueChange={setTimeRange}
              placeholder={t.timeRange}
              className="w-[180px]"
              options={[
                { value: "7", label: t.last7Days },
                { value: "30", label: t.last30Days },
                { value: "90", label: t.last3Months },
                { value: "180", label: t.last6Months },
              ]}
            />
          </div>
        </CardHeader>

        <CardContent>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-slate-900 dark:to-slate-800 rounded-xl"
            >
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-5 h-5 text-blue-600" />
                <p className="text-sm text-muted-foreground">{t.averageMood}</p>
              </div>
              <p className="text-3xl font-bold text-blue-600">{insights.avgMood}/10</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 rounded-xl"
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <p className="text-sm text-muted-foreground">{t.moodImprovement}</p>
              </div>
              <p className="text-3xl font-bold text-green-600">
                {insights.moodImprovement > 0 ? '+' : ''}{insights.moodImprovement}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-slate-900 dark:to-slate-800 rounded-xl"
            >
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                <p className="text-sm text-muted-foreground">{t.assessmentImprovement}</p>
              </div>
              <p className="text-3xl font-bold text-purple-600">
                {insights.assessmentImprovement > 0 ? '+' : ''}{insights.assessmentImprovement}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl"
            >
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-yellow-600" />
                <p className="text-sm text-muted-foreground">{t.goalsAchieved}</p>
              </div>
              <p className="text-3xl font-bold text-yellow-600">{insights.goalsAchieved}</p>
            </motion.div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Mood Trends */}
            {moodTrendData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t.moodTrends}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={moodTrendData}>
                      <defs>
                        <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 10]} />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="intensity" 
                        stroke="#3B82F6" 
                        fillOpacity={1} 
                        fill="url(#moodGradient)"
                        name={t.intensity}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Assessment Scores */}
            {assessmentData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t.assessmentScores}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={assessmentData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#8B5CF6" 
                        strokeWidth={3}
                        name={t.score}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Goal Progress */}
            {goalProgressData.length > 0 && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">{t.goalProgress}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={goalProgressData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="title" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="progress" fill="#10B981" name="Progress (%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}