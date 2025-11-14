
import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, Zap, Brain, Target, AlertCircle, Heart,
  BarChart3, Activity, Calendar, Moon, Sun, Coffee,
  Smile, Frown, Meh, Cloud, CloudRain, Award
} from "lucide-react";
import { motion } from "framer-motion";
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { PageTransition, ScaleIn } from "@/components/ui/page-transition";

const translations = {
  fr: {
    title: "Analyse de l'humeur",
    subtitle: "Comprenez vos tendances émotionnelles avec l'IA",
    overview: "Vue d'ensemble",
    trends: "Tendances",
    correlations: "Corrélations",
    insights: "Insights",
    forecasting: "Prédictions",
    insufficientData: "Données insuffisantes",
    needMoreData: "Nous avons besoin de plus de données pour générer des analyses précises. Continuez à enregistrer votre humeur quotidiennement !",
    minEntries: "entrées minimum",
    entries: "entrées",
    accessDenied: "Accès restreint",
    patientsOnly: "L'analyse d'humeur est disponible uniquement pour les patients.",
    moodEvolution: "Évolution de l'humeur",
    moodDistribution: "Répartition des humeurs",
    weeklyPattern: "Schéma hebdomadaire",
    timeOfDay: "Moment de la journée",
    activityImpact: "Impact des activités",
    triggerAnalysis: "Analyse des déclencheurs",
    sleepCorrelation: "Corrélation avec le sommeil",
    energyCorrelation: "Corrélation avec l'énergie",
    avgMood: "Humeur moyenne",
    totalEntries: "Entrées totales",
    streak: "Série actuelle",
    days: "jours",
    personalizedInsights: "Insights personnalisés",
    recommendations: "Recommandations",
    viewMore: "Voir plus",
    last7Days: "7 derniers jours",
    last30Days: "30 derniers jours",
    last90Days: "90 derniers jours",
    allTime: "Tout le temps",
    morning: "Matin",
    afternoon: "Après-midi",
    evening: "Soir",
    night: "Nuit",
    intensity: "Intensité",
    frequency: "Fréquence",
    positiveActivities: "Activités positives",
    negativeTriggers: "Déclencheurs négatifs",
    moodLabels: {
      joyful: "Joyeux",
      happy: "Heureux",
      calm: "Calme",
      neutral: "Neutre",
      anxious: "Anxieux",
      sad: "Triste",
      stressed: "Stressé",
      angry: "En colère"
    }
  },
  en: {
    title: "Mood Analytics",
    subtitle: "Understand your emotional trends with AI",
    overview: "Overview",
    trends: "Trends",
    correlations: "Correlations",
    insights: "Insights",
    forecasting: "Forecasting",
    insufficientData: "Insufficient Data",
    needMoreData: "We need more data to generate accurate analytics. Keep logging your mood daily!",
    minEntries: "minimum entries",
    entries: "entries",
    accessDenied: "Access Restricted",
    patientsOnly: "Mood analytics are only available for patients.",
    moodEvolution: "Mood evolution",
    moodDistribution: "Mood distribution",
    weeklyPattern: "Weekly pattern",
    timeOfDay: "Time of day",
    activityImpact: "Activity impact",
    triggerAnalysis: "Trigger analysis",
    sleepCorrelation: "Sleep correlation",
    energyCorrelation: "Energy correlation",
    avgMood: "Average mood",
    totalEntries: "Total entries",
    streak: "Current streak",
    days: "days",
    personalizedInsights: "Personalized insights",
    recommendations: "Recommendations",
    viewMore: "View more",
    last7Days: "Last 7 days",
    last30Days: "Last 30 days",
    last90Days: "Last 90 days",
    allTime: "All time",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    night: "Night",
    intensity: "Intensity",
    frequency: "Frequency",
    positiveActivities: "Positive activities",
    negativeTriggers: "Negative triggers",
    moodLabels: {
      joyful: "Joyful",
      happy: "Happy",
      calm: "Calm",
      neutral: "Neutral",
      anxious: "Anxious",
      sad: "Sad",
      stressed: "Stressed",
      angry: "Angry"
    }
  }
};

const moodColors = {
  joyful: "#F59E0B",
  happy: "#10B981",
  calm: "#3B82F6",
  neutral: "#6B7280",
  anxious: "#F97316",
  sad: "#8B5CF6",
  stressed: "#EF4444",
  angry: "#DC2626"
};

const moodValues = {
  joyful: 10,
  happy: 8,
  calm: 7,
  neutral: 5,
  anxious: 3,
  sad: 2,
  stressed: 2,
  angry: 1
};

export default function MoodAnalytics() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [timeRange, setTimeRange] = useState("30");

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: allMoodEntries, refetch: refetchMood } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date'),
    initialData: [],
  });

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

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const isPatient = user?.profile_type === 'patient';

  // Filtrer les entrées selon la période
  const moodEntries = useMemo(() => {
    if (timeRange === "all") return allMoodEntries;
    const days = parseInt(timeRange);
    const cutoffDate = subDays(new Date(), days);
    return allMoodEntries.filter(entry => new Date(entry.date) >= cutoffDate);
  }, [allMoodEntries, timeRange]);

  const hasEnoughData = moodEntries.length >= 7;

  // Calcul de la série actuelle
  const currentStreak = useMemo(() => {
    if (moodEntries.length === 0) return 0;
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
      const checkDate = format(subDays(today, i), 'yyyy-MM-dd');
      const hasEntry = moodEntries.some(e => e.date === checkDate);
      if (hasEntry) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, [moodEntries]);

  // Données pour le graphique d'évolution
  const evolutionData = useMemo(() => {
    return moodEntries.map(entry => ({
      date: format(new Date(entry.date), 'dd/MM', { locale }),
      fullDate: entry.date,
      mood: t.moodLabels[entry.mood],
      value: moodValues[entry.mood],
      intensity: entry.intensity,
      energy: entry.energy_level
    })).reverse();
  }, [moodEntries, language]);

  // Distribution des humeurs
  const moodDistribution = useMemo(() => {
    const dist = {};
    moodEntries.forEach(entry => {
      dist[entry.mood] = (dist[entry.mood] || 0) + 1;
    });
    return Object.entries(dist).map(([mood, count]) => ({
      name: t.moodLabels[mood],
      value: count,
      color: moodColors[mood]
    }));
  }, [moodEntries, language]);

  // Schéma hebdomadaire
  const weeklyPattern = useMemo(() => {
    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    const pattern = {};
    
    moodEntries.forEach(entry => {
      const dayOfWeek = new Date(entry.date).getDay();
      const dayName = days[(dayOfWeek + 6) % 7]; // Adjust to start with Monday
      if (!pattern[dayName]) {
        pattern[dayName] = { count: 0, totalValue: 0 };
      }
      pattern[dayName].count++;
      pattern[dayName].totalValue += moodValues[entry.mood];
    });

    return days.map(day => ({
      day,
      avgMood: pattern[day] ? (pattern[day].totalValue / pattern[day].count).toFixed(1) : 0,
      entries: pattern[day]?.count || 0
    }));
  }, [moodEntries]);

  // Corrélation sommeil
  const sleepCorrelation = useMemo(() => {
    const data = moodEntries
      .filter(e => e.sleep_hours)
      .map(entry => ({
        sleep: entry.sleep_hours,
        mood: moodValues[entry.mood],
        intensity: entry.intensity
      }));
    
    return data;
  }, [moodEntries]);

  // Analyse des activités
  const activityAnalysis = useMemo(() => {
    const activityImpact = {};
    
    moodEntries.forEach(entry => {
      if (entry.activities && entry.activities.length > 0) {
        entry.activities.forEach(activity => {
          if (!activityImpact[activity]) {
            activityImpact[activity] = { count: 0, totalValue: 0 };
          }
          activityImpact[activity].count++;
          activityImpact[activity].totalValue += moodValues[entry.mood];
        });
      }
    });

    return Object.entries(activityImpact)
      .map(([activity, data]) => ({
        name: activity,
        avgMood: (data.totalValue / data.count).toFixed(1),
        frequency: data.count
      }))
      .sort((a, b) => b.avgMood - a.avgMood)
      .slice(0, 10);
  }, [moodEntries]);

  // Analyse des déclencheurs
  const triggerAnalysis = useMemo(() => {
    const triggerImpact = {};
    
    moodEntries.forEach(entry => {
      if (entry.triggers && entry.triggers.length > 0) {
        entry.triggers.forEach(trigger => {
          if (!triggerImpact[trigger]) {
            triggerImpact[trigger] = { count: 0, totalValue: 0 };
          }
          triggerImpact[trigger].count++;
          triggerImpact[trigger].totalValue += moodValues[entry.mood];
        });
      }
    });

    return Object.entries(triggerImpact)
      .map(([trigger, data]) => ({
        name: trigger,
        avgMood: (data.totalValue / data.count).toFixed(1),
        frequency: data.count
      }))
      .sort((a, b) => a.avgMood - b.avgMood)
      .slice(0, 10);
  }, [moodEntries]);

  // Calcul humeur moyenne
  const avgMoodValue = useMemo(() => {
    if (moodEntries.length === 0) return 0;
    const total = moodEntries.reduce((sum, entry) => sum + moodValues[entry.mood], 0);
    return (total / moodEntries.length).toFixed(1);
  }, [moodEntries]);

  if (user && !isPatient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.accessDenied}</h2>
              <p className="text-gray-600 text-lg">{t.patientsOnly}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!hasEnoughData) {
    return (
      <PageTransition variant="fade">
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 safe-bottom">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                <Brain className="w-10 h-10 text-purple-500" />
                {t.title}
              </h1>
              <p className="text-lg text-gray-600">{t.subtitle}</p>
            </div>

            <Card className="border-none shadow-2xl">
              <CardContent className="p-12 text-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Brain className="w-10 h-10 text-blue-500" />
                </motion.div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.insufficientData}</h2>
                <p className="text-gray-600 text-lg mb-6">{t.needMoreData}</p>
                <div className="flex items-center justify-center gap-4">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-blue-600">{moodEntries.length}</p>
                    <p className="text-sm text-gray-500">{t.entries}</p>
                  </div>
                  <span className="text-2xl text-gray-400">/</span>
                  <div className="text-center">
                    <p className="text-4xl font-bold text-gray-400">7</p>
                    <p className="text-sm text-gray-500">{t.minEntries}</p>
                  </div>
                </div>
                <Button
                  onClick={() => window.location.href = '/MoodJournal'}
                  className="mt-8 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                >
                  <Heart className="w-5 h-5 mr-2" />
                  Commencer à noter
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={refetchMood}>
          <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex items-start justify-between">
              <ScaleIn>
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                    <Brain className="w-10 h-10 text-purple-500" />
                    {t.title}
                  </h1>
                  <p className="text-lg text-gray-600">{t.subtitle}</p>
                </div>
              </ScaleIn>

              {/* Filtres de période */}
              <ScaleIn delay={0.1}>
                <div className="flex gap-2">
                  {[
                    { value: "7", label: t.last7Days },
                    { value: "30", label: t.last30Days },
                    { value: "90", label: t.last90Days },
                    { value: "all", label: t.allTime }
                  ].map(option => (
                    <Button
                      key={option.value}
                      variant={timeRange === option.value ? "default" : "outline"}
                      onClick={() => setTimeRange(option.value)}
                      className={timeRange === option.value ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : ""}
                      size="sm"
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </ScaleIn>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <ScaleIn delay={0.2}>
                <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center">
                        <TrendingUp className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-gray-900">{avgMoodValue}/10</p>
                        <p className="text-sm text-gray-600">{t.avgMood}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>

              <ScaleIn delay={0.3}>
                <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center">
                        <BarChart3 className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-gray-900">{moodEntries.length}</p>
                        <p className="text-sm text-gray-600">{t.totalEntries}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>

              <ScaleIn delay={0.4}>
                <Card className="border-none shadow-xl bg-gradient-to-br from-orange-50 to-red-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center">
                        <Award className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-gray-900">{currentStreak}</p>
                        <p className="text-sm text-gray-600">{t.streak} {t.days}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>

              <ScaleIn delay={0.5}>
                <Card className="border-none shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center">
                        <Calendar className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-gray-900">{Math.round((currentStreak / timeRange) * 100)}%</p>
                        <p className="text-sm text-gray-600">Régularité</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>
            </div>

            {/* Graphiques principaux */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Évolution de l'humeur */}
              <ScaleIn delay={0.6}>
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-blue-500" />
                      {t.moodEvolution}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={evolutionData}>
                        <defs>
                          <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="date" stroke="#6B7280" style={{ fontSize: '12px' }} />
                        <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} domain={[0, 10]} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                            borderRadius: '12px',
                            border: 'none',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                          }} 
                        />
                        <Area type="monotone" dataKey="value" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorMood)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </ScaleIn>

              {/* Répartition des humeurs */}
              <ScaleIn delay={0.7}>
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-pink-500" />
                      {t.moodDistribution}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={moodDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {moodDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </ScaleIn>
            </div>

            {/* Schéma hebdomadaire */}
            <ScaleIn delay={0.8}>
              <Card className="border-none shadow-xl mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-purple-500" />
                    {t.weeklyPattern}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={weeklyPattern}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="day" stroke="#6B7280" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} domain={[0, 10]} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                          borderRadius: '12px',
                          border: 'none',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }} 
                      />
                      <Bar dataKey="avgMood" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </CardContent>
                </Card>
              </ScaleIn>
            </ScaleIn>

            {/* Corrélations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Corrélation sommeil */}
              <ScaleIn delay={0.9}>
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Moon className="w-5 h-5 text-indigo-500" />
                      {t.sleepCorrelation}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={sleepCorrelation}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="sleep" stroke="#6B7280" style={{ fontSize: '12px' }} />
                        <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} domain={[0, 10]} />
                        <Tooltip />
                        <Bar dataKey="mood" fill="#6366F1" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </ScaleIn>

              {/* Activités positives */}
              <ScaleIn delay={1.0}>
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-orange-500" />
                      {t.positiveActivities}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[250px] overflow-y-auto">
                      {activityAnalysis.map((activity, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">
                              {idx + 1}
                            </div>
                            <span className="font-medium text-gray-900">{activity.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-green-100 text-green-700">
                              {activity.avgMood}/10
                            </Badge>
                            <Badge variant="outline">
                              {activity.frequency}x
                            </Badge>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>
            </div>

            {/* Déclencheurs négatifs */}
            <ScaleIn delay={1.1}>
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-red-500" />
                    {t.negativeTriggers}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {triggerAnalysis.map((trigger, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-orange-500 rounded-lg flex items-center justify-center">
                            <Zap className="w-5 h-5 text-white" />
                          </div>
                          <span className="font-medium text-gray-900">{trigger.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-red-100 text-red-700">
                            {trigger.avgMood}/10
                          </Badge>
                          <Badge variant="outline">
                            {trigger.frequency}x
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}
