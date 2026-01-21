import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { TrendingUp, Target, Heart, CheckCircle, Calendar, Award, Brain, Sparkles } from "lucide-react";
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { PageTransition, ScaleIn } from "@/components/ui/page-transition";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";

const translations = {
  fr: {
    title: "Suivi de vos progrès",
    subtitle: "Visualisez votre évolution au fil du temps",
    overview: "Vue d'ensemble",
    moodTrends: "Tendances d'humeur",
    goals: "Objectifs",
    exercises: "Exercices",
    assessments: "Évaluations",
    moodScore: "Score d'humeur",
    wellnessScore: "Bien-être",
    consistency: "Régularité",
    totalEntries: "Entrées totales",
    currentStreak: "Série actuelle",
    longestStreak: "Meilleure série",
    days: "jours",
    thisWeek: "Cette semaine",
    thisMonth: "Ce mois-ci",
    allTime: "Tout le temps",
    completed: "Complété",
    inProgress: "En cours",
    avgMood: "Humeur moyenne",
    improvement: "Amélioration",
    exercisesCompleted: "Exercices complétés",
    goalProgress: "Progression des objectifs"
  },
  en: {
    title: "Track Your Progress",
    subtitle: "Visualize your evolution over time",
    overview: "Overview",
    moodTrends: "Mood Trends",
    goals: "Goals",
    exercises: "Exercises",
    assessments: "Assessments",
    moodScore: "Mood Score",
    wellnessScore: "Wellness",
    consistency: "Consistency",
    totalEntries: "Total Entries",
    currentStreak: "Current Streak",
    longestStreak: "Best Streak",
    days: "days",
    thisWeek: "This Week",
    thisMonth: "This Month",
    allTime: "All Time",
    completed: "Completed",
    inProgress: "In Progress",
    avgMood: "Average Mood",
    improvement: "Improvement",
    exercisesCompleted: "Exercises Completed",
    goalProgress: "Goal Progress"
  }
};

const MOOD_VALUES = {
  joyful: 10,
  happy: 8,
  calm: 7,
  neutral: 5,
  anxious: 3,
  sad: 2,
  stressed: 3,
  angry: 2
};

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

export default function ProgressTrackingPage() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [timeRange, setTimeRange] = useState("thisMonth");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: personalization, isLoading: loadingPersonalization } = useQuery({
    queryKey: ['userPersonalization'],
    queryFn: () => base44.entities.UserPersonalization.list(),
    enabled: !!user,
    initialData: [],
  });

  const { data: moodEntries, isLoading: loadingMood } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 90),
    initialData: [],
  });

  const { data: assessments, isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 50),
    initialData: [],
  });

  const { data: goals, isLoading: loadingGoals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.list(),
    initialData: [],
  });

  const { data: gratitudeEntries } = useQuery({
    queryKey: ['gratitudeEntries'],
    queryFn: () => base44.entities.GratitudeEntry.list('-date', 90),
    initialData: [],
  });

  const { data: userProgress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: () => base44.entities.UserProgress.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const getFilteredData = () => {
    const now = new Date();
    let startDate;

    if (timeRange === "thisWeek") {
      startDate = startOfWeek(now, { locale });
    } else if (timeRange === "thisMonth") {
      startDate = subDays(now, 30);
    } else {
      return { moodEntries, assessments };
    }

    return {
      moodEntries: moodEntries.filter(e => new Date(e.date) >= startDate),
      assessments: assessments.filter(a => new Date(a.date) >= startDate)
    };
  };

  const { moodEntries: filteredMood, assessments: filteredAssessments } = getFilteredData();

  // Calculate mood chart data
  const getMoodChartData = () => {
    return filteredMood.map(entry => ({
      date: format(new Date(entry.date), "dd/MM", { locale }),
      score: MOOD_VALUES[entry.primary_mood] || 5,
      mood: entry.primary_mood
    })).reverse();
  };

  // Calculate wellness chart data
  const getWellnessChartData = () => {
    return filteredAssessments.map(a => ({
      date: format(new Date(a.date), "dd/MM", { locale }),
      score: 100 - a.total_score,
      type: a.assessment_type
    })).reverse();
  };

  // Calculate streak
  const calculateStreak = () => {
    if (moodEntries.length === 0) return { current: 0, longest: 0 };
    
    const sortedDates = [...moodEntries]
      .map(e => e.date)
      .sort()
      .reverse();

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = subDays(new Date(), 1).toISOString().split('T')[0];

    if (sortedDates[0] === today || sortedDates[0] === yesterday) {
      currentStreak = 1;
      
      for (let i = 1; i < sortedDates.length; i++) {
        const prevDate = new Date(sortedDates[i - 1]);
        const currDate = new Date(sortedDates[i]);
        const diff = Math.floor((prevDate - currDate) / (1000 * 60 * 60 * 24));
        
        if (diff === 1) {
          currentStreak++;
          tempStreak++;
        } else {
          break;
        }
      }
    }

    tempStreak = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1]);
      const currDate = new Date(sortedDates[i]);
      const diff = Math.floor((prevDate - currDate) / (1000 * 60 * 60 * 24));
      
      if (diff === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }

    return { current: currentStreak, longest: Math.max(longestStreak, currentStreak) };
  };

  // Goal completion stats
  const getGoalStats = () => {
    const completed = goals.filter(g => g.status === 'completed').length;
    const active = goals.filter(g => g.status === 'active').length;
    return [
      { name: t.completed, value: completed },
      { name: t.inProgress, value: active }
    ];
  };

  // Average mood
  const getAverageMood = () => {
    if (filteredMood.length === 0) return 0;
    const sum = filteredMood.reduce((acc, e) => acc + (MOOD_VALUES[e.primary_mood] || 5), 0);
    return Math.round((sum / filteredMood.length) * 10);
  };

  // Wellness improvement
  const getWellnessImprovement = () => {
    if (filteredAssessments.length < 2) return 0;
    const recent = filteredAssessments.slice(0, 3);
    const older = filteredAssessments.slice(-3);
    const recentAvg = recent.reduce((acc, a) => acc + (100 - a.total_score), 0) / recent.length;
    const olderAvg = older.reduce((acc, a) => acc + (100 - a.total_score), 0) / older.length;
    return Math.round(recentAvg - olderAvg);
  };

  const streakData = calculateStreak();
  const currentProgress = userProgress[0];
  const isLoading = loadingMood || loadingAssessments || loadingGoals || loadingPersonalization;

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-gray-600">{t.subtitle}</p>
          </div>

          {/* Time Range Selector */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            <button
              onClick={() => setTimeRange("thisWeek")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                timeRange === "thisWeek"
                  ? "bg-blue-500 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {t.thisWeek}
            </button>
            <button
              onClick={() => setTimeRange("thisMonth")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                timeRange === "thisMonth"
                  ? "bg-blue-500 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {t.thisMonth}
            </button>
            <button
              onClick={() => setTimeRange("allTime")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                timeRange === "allTime"
                  ? "bg-blue-500 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {t.allTime}
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <ScaleIn delay={0.1}>
                  <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50">
                    <CardContent className="p-4 md:p-6">
                      <div className="flex items-center justify-between mb-2">
                        <Heart className="w-8 h-8 text-blue-500" />
                        <TrendingUp className="w-5 h-5 text-green-500" />
                      </div>
                      <p className="text-3xl md:text-4xl font-bold text-gray-900">{getAverageMood()}%</p>
                      <p className="text-xs md:text-sm text-gray-600 mt-1">{t.avgMood}</p>
                    </CardContent>
                  </Card>
                </ScaleIn>

                <ScaleIn delay={0.15}>
                  <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
                    <CardContent className="p-4 md:p-6">
                      <div className="flex items-center justify-between mb-2">
                        <Sparkles className="w-8 h-8 text-purple-500" />
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          +{getWellnessImprovement()}%
                        </Badge>
                      </div>
                      <p className="text-3xl md:text-4xl font-bold text-gray-900">{filteredAssessments.length}</p>
                      <p className="text-xs md:text-sm text-gray-600 mt-1">{t.assessments}</p>
                    </CardContent>
                  </Card>
                </ScaleIn>

                <ScaleIn delay={0.2}>
                  <Card className="border-none shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
                    <CardContent className="p-4 md:p-6">
                      <div className="flex items-center justify-between mb-2">
                        <Calendar className="w-8 h-8 text-green-500" />
                        <span className="text-xs font-semibold text-green-600">🔥</span>
                      </div>
                      <p className="text-3xl md:text-4xl font-bold text-gray-900">{streakData.current}</p>
                      <p className="text-xs md:text-sm text-gray-600 mt-1">{t.currentStreak}</p>
                    </CardContent>
                  </Card>
                </ScaleIn>

                <ScaleIn delay={0.25}>
                  <Card className="border-none shadow-xl bg-gradient-to-br from-orange-50 to-red-50">
                    <CardContent className="p-4 md:p-6">
                      <div className="flex items-center justify-between mb-2">
                        <Award className="w-8 h-8 text-orange-500" />
                        <Badge className="bg-orange-100 text-orange-800 text-xs">
                          {currentProgress?.level || 1}
                        </Badge>
                      </div>
                      <p className="text-3xl md:text-4xl font-bold text-gray-900">{gratitudeEntries.length + filteredMood.length}</p>
                      <p className="text-xs md:text-sm text-gray-600 mt-1">{t.totalEntries}</p>
                    </CardContent>
                  </Card>
                </ScaleIn>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <ScaleIn delay={0.3}>
                  <Card className="border-none shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Heart className="w-5 h-5 text-pink-500" />
                        {t.moodTrends}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={getMoodChartData()}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
                          <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} domain={[0, 10]} />
                          <Tooltip />
                          <Line type="monotone" dataKey="score" stroke="#ec4899" strokeWidth={3} dot={{ fill: '#ec4899', r: 5 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </ScaleIn>

                <ScaleIn delay={0.35}>
                  <Card className="border-none shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Brain className="w-5 h-5 text-blue-500" />
                        {t.wellnessScore}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={getWellnessChartData()}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
                          <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} domain={[0, 100]} />
                          <Tooltip />
                          <Bar dataKey="score" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </ScaleIn>
              </div>

              {/* Goals Progress */}
              <ScaleIn delay={0.4}>
                <Card className="border-none shadow-xl mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Target className="w-5 h-5 text-green-500" />
                      {t.goalProgress}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <ResponsiveContainer width="100%" height={200}>
                          <PieChart>
                            <Pie
                              data={getGoalStats()}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              label
                            >
                              {getGoalStats().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-3">
                        {goals.slice(0, 5).map((goal, idx) => (
                          <div key={goal.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                            <CheckCircle className={`w-5 h-5 ${goal.status === 'completed' ? 'text-green-500' : 'text-gray-300'}`} />
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-900">{goal.title}</p>
                              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                                <div
                                  className="bg-green-500 h-2 rounded-full transition-all"
                                  style={{ width: `${goal.progress_percentage || 0}%` }}
                                />
                              </div>
                            </div>
                            <span className="text-sm font-bold text-gray-600">{goal.progress_percentage || 0}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
}