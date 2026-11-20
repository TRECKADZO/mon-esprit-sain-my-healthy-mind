import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Brain,
  Heart,
  Activity,
  Target,
  ArrowRight,
  Info,
  Sparkles
} from "lucide-react";
import { format, subDays, subMonths, parseISO } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Tableau de bord des évaluations",
    subtitle: "Suivez vos progrès et identifiez les domaines à améliorer",
    overview: "Vue d'ensemble",
    trends: "Tendances",
    areas: "Domaines",
    insights: "Analyses",
    totalAssessments: "Évaluations totales",
    averageScore: "Score moyen",
    improvement: "Amélioration",
    lastAssessment: "Dernière évaluation",
    wellbeingTrend: "Tendance du bien-être",
    scoreEvolution: "Évolution des scores",
    assessmentTypes: "Types d'évaluations",
    areasOfConcern: "Domaines à surveiller",
    areasOfStrength: "Points forts",
    recommendations: "Recommandations personnalisées",
    noData: "Pas encore d'évaluations",
    startAssessment: "Commencer une évaluation",
    last30Days: "30 derniers jours",
    last90Days: "90 derniers jours",
    allTime: "Tout le temps",
    depression: "Dépression",
    anxiety: "Anxiété",
    stress: "Stress",
    wellbeing: "Bien-être",
    work: "Travail",
    minimal: "Minimal",
    mild: "Léger",
    moderate: "Modéré",
    moderately_severe: "Assez sévère",
    severe: "Sévère",
    other: "Autre",
    noDataForPeriod: "Aucune évaluation sur cette période",
    showAll: "Voir tout l'historique",
    improving: "En amélioration",
    stable: "Stable",
    declining: "En déclin",
    needsAttention: "Nécessite attention",
    onTrack: "Sur la bonne voie",
    daysAgo: "il y a {n} jours",
    today: "Aujourd'hui",
    assessmentDistribution: "Répartition des évaluations",
    weeklyProgress: "Progrès hebdomadaire",
    monthlyComparison: "Comparaison mensuelle"
  },
  en: {
    title: "Assessment Dashboard",
    subtitle: "Track your progress and identify areas for improvement",
    overview: "Overview",
    trends: "Trends",
    areas: "Areas",
    insights: "Insights",
    totalAssessments: "Total Assessments",
    averageScore: "Average Score",
    improvement: "Improvement",
    lastAssessment: "Last Assessment",
    wellbeingTrend: "Well-being Trend",
    scoreEvolution: "Score Evolution",
    assessmentTypes: "Assessment Types",
    areasOfConcern: "Areas of Concern",
    areasOfStrength: "Strengths",
    recommendations: "Personalized Recommendations",
    noData: "No assessments yet",
    startAssessment: "Start an assessment",
    last30Days: "Last 30 days",
    last90Days: "Last 90 days",
    allTime: "All time",
    depression: "Depression",
    anxiety: "Anxiety",
    stress: "Stress",
    wellbeing: "Well-being",
    work: "Work",
    minimal: "Minimal",
    mild: "Mild",
    moderate: "Moderate",
    moderately_severe: "Moderately Severe",
    severe: "Severe",
    other: "Other",
    noDataForPeriod: "No assessment in this period",
    showAll: "View full history",
    improving: "Improving",
    stable: "Stable",
    declining: "Declining",
    needsAttention: "Needs Attention",
    onTrack: "On Track",
    daysAgo: "{n} days ago",
    today: "Today",
    assessmentDistribution: "Assessment Distribution",
    weeklyProgress: "Weekly Progress",
    monthlyComparison: "Monthly Comparison"
  }
};

const COLORS = {
  depression: "#8B5CF6",
  anxiety: "#EC4899",
  stress: "#F59E0B",
  wellbeing: "#10B981",
  work: "#3B82F6",
  minimal: "#10B981",
  mild: "#84CC16",
  moderate: "#F59E0B",
  moderately_severe: "#F97316",
  severe: "#EF4444"
};

const PIE_COLORS = ["#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#3B82F6", "#6366F1", "#14B8A6", "#F43F5E"];

// 0-100 well-being index per severity, so every scale (whatever its direction) reads the same way
const SEVERITY_INDEX = {
  minimal: 85,
  mild: 65,
  moderate: 45,
  moderately_severe: 25,
  severe: 10
};

const SEVERITY_BADGES = {
  minimal: "bg-green-100 text-green-700",
  mild: "bg-lime-100 text-lime-700",
  moderate: "bg-yellow-100 text-yellow-700",
  moderately_severe: "bg-orange-100 text-orange-700",
  severe: "bg-red-100 text-red-700"
};

const getAssessmentCategory = (type) => {
  if (["PHQ-9", "PHQ-2"].includes(type)) return "depression";
  if (["GAD-7"].includes(type)) return "anxiety";
  if (["PSS-10", "K10", "DASS"].includes(type)) return "stress";
  if (["WHO-5", "WEMWBS"].includes(type)) return "wellbeing";
  if (["COPSOQ", "COPSOQ-FULL", "UWES-9", "ERI", "JAWS", "MAYO-WBI", "NIOSH", "SATIN", "CDC-WORKSITE"].includes(type)) return "work";
  return "other";
};

export default function AssessmentDashboard({ assessments = [], language = "fr", onStartAssessment }) {
  const [timeRange, setTimeRange] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const t = translations[language];
  const dateLocale = language === "fr" ? fr : enUS;

  const filteredAssessments = useMemo(() => {
    if (timeRange === "all") return assessments;
    const cutoff = timeRange === "30" ? subDays(new Date(), 30) : subMonths(new Date(), 3);
    return assessments.filter(a => new Date(a.date) >= cutoff);
  }, [assessments, timeRange]);

  const stats = useMemo(() => {
    if (filteredAssessments.length === 0) return null;

    const total = filteredAssessments.length;
    const avgScore = Math.round(
      filteredAssessments.reduce((sum, a) => sum + a.total_score, 0) / total
    );

    // Calculate improvement (compare first half vs second half)
    const midpoint = Math.floor(total / 2);
    const firstHalf = filteredAssessments.slice(midpoint);
    const secondHalf = filteredAssessments.slice(0, midpoint);
    
    const firstAvg = firstHalf.length > 0 
      ? firstHalf.reduce((sum, a) => sum + a.total_score, 0) / firstHalf.length 
      : 0;
    const secondAvg = secondHalf.length > 0 
      ? secondHalf.reduce((sum, a) => sum + a.total_score, 0) / secondHalf.length 
      : 0;
    
    const improvement = firstAvg > 0 ? Math.round(((firstAvg - secondAvg) / firstAvg) * 100) : 0;

    const lastAssessment = filteredAssessments[0];
    const daysSince = Math.floor((new Date() - new Date(lastAssessment.date)) / (1000 * 60 * 60 * 24));

    return { total, avgScore, improvement, lastAssessment, daysSince };
  }, [filteredAssessments]);

  const trendData = useMemo(() => {
    if (filteredAssessments.length === 0) return [];

    const grouped = {};
    filteredAssessments.forEach(a => {
      const dateKey = format(new Date(a.date), "MM/dd", { locale: dateLocale });
      if (!grouped[dateKey]) {
        grouped[dateKey] = { date: dateKey, scores: [], types: {} };
      }
      grouped[dateKey].scores.push(a.total_score);
      const category = getAssessmentCategory(a.assessment_type);
      if (!grouped[dateKey].types[category]) {
        grouped[dateKey].types[category] = [];
      }
      grouped[dateKey].types[category].push(a.total_score);
    });

    return Object.values(grouped)
      .map(g => ({
        date: g.date,
        score: Math.round(g.scores.reduce((a, b) => a + b, 0) / g.scores.length),
        depression: g.types.depression ? Math.round(g.types.depression.reduce((a, b) => a + b, 0) / g.types.depression.length) : null,
        anxiety: g.types.anxiety ? Math.round(g.types.anxiety.reduce((a, b) => a + b, 0) / g.types.anxiety.length) : null,
        stress: g.types.stress ? Math.round(g.types.stress.reduce((a, b) => a + b, 0) / g.types.stress.length) : null,
        wellbeing: g.types.wellbeing ? Math.round(g.types.wellbeing.reduce((a, b) => a + b, 0) / g.types.wellbeing.length) : null,
        work: g.types.work ? Math.round(g.types.work.reduce((a, b) => a + b, 0) / g.types.work.length) : null
      }))
      .reverse();
  }, [filteredAssessments, dateLocale]);

  const categoryStats = useMemo(() => {
    const categories = {};
    filteredAssessments.forEach(a => {
      const cat = getAssessmentCategory(a.assessment_type);
      if (!categories[cat]) {
        categories[cat] = { count: 0, scores: [], latestSeverity: null };
      }
      categories[cat].count++;
      categories[cat].scores.push(a.total_score);
      if (!categories[cat].latestSeverity || new Date(a.date) > categories[cat].latestDate) {
        categories[cat].latestSeverity = a.severity_level;
        categories[cat].latestDate = new Date(a.date);
      }
    });

    return Object.entries(categories).map(([key, val]) => ({
      category: key,
      count: val.count,
      avgScore: Math.round(val.scores.reduce((a, b) => a + b, 0) / val.scores.length),
      latestSeverity: val.latestSeverity,
      trend: val.scores.length > 1 
        ? (val.scores[0] < val.scores[val.scores.length - 1] ? "improving" : 
           val.scores[0] > val.scores[val.scores.length - 1] ? "declining" : "stable")
        : "stable"
    }));
  }, [filteredAssessments]);

  const pieData = useMemo(() => {
    const typeCount = {};
    filteredAssessments.forEach(a => {
      typeCount[a.assessment_type] = (typeCount[a.assessment_type] || 0) + 1;
    });
    return Object.entries(typeCount).map(([name, value]) => ({ name, value }));
  }, [filteredAssessments]);

  const radarData = useMemo(() => {
    const categories = ["depression", "anxiety", "stress", "wellbeing", "work"];
    return categories.map(cat => {
      // Assessments are sorted newest first: the first match is the latest one.
      const latest = filteredAssessments.find(a => getAssessmentCategory(a.assessment_type) === cat);
      return {
        category: t[cat] || cat,
        value: latest ? (SEVERITY_INDEX[latest.severity_level] ?? 0) : 0,
        fullMark: 100
      };
    });
  }, [filteredAssessments, t]);

  const areasOfConcern = useMemo(() => {
    return categoryStats
      .filter(c => c.latestSeverity === "moderate" || c.latestSeverity === "moderately_severe" || c.latestSeverity === "severe")
      .sort((a, b) => {
        const severityOrder = { severe: 0, moderately_severe: 1, moderate: 2 };
        return (severityOrder[a.latestSeverity] || 3) - (severityOrder[b.latestSeverity] || 3);
      });
  }, [categoryStats]);

  const areasOfStrength = useMemo(() => {
    return categoryStats
      .filter(c => c.latestSeverity === "minimal" || c.latestSeverity === "mild")
      .sort((a, b) => a.avgScore - b.avgScore);
  }, [categoryStats]);

  if (assessments.length === 0) {
    return (
      <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-purple-50">
        <CardContent className="p-8 text-center">
          <Brain className="w-16 h-16 mx-auto text-blue-400 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">{t.noData}</h3>
          <p className="text-gray-600 mb-6">{t.subtitle}</p>
          <Button 
            onClick={onStartAssessment}
            className="bg-gradient-to-r from-blue-500 to-purple-500"
          >
            {t.startAssessment}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Time Range Filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={timeRange === "30" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("30")}
            className={timeRange === "30" ? "bg-blue-500" : ""}
          >
            {t.last30Days}
          </Button>
          <Button
            variant={timeRange === "90" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("90")}
            className={timeRange === "90" ? "bg-blue-500" : ""}
          >
            {t.last90Days}
          </Button>
          <Button
            variant={timeRange === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("all")}
            className={timeRange === "all" ? "bg-blue-500" : ""}
          >
            {t.allTime}
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-none shadow-lg bg-gradient-to-br from-blue-500 to-blue-600">
              <CardContent className="p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">{t.totalAssessments}</p>
                    <p className="text-3xl font-bold">{stats.total}</p>
                  </div>
                  <Activity className="w-10 h-10 text-blue-200" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-none shadow-lg bg-gradient-to-br from-purple-500 to-purple-600">
              <CardContent className="p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm">{t.averageScore}</p>
                    <p className="text-3xl font-bold">{stats.avgScore}</p>
                  </div>
                  <Target className="w-10 h-10 text-purple-200" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className={`border-none shadow-lg bg-gradient-to-br ${
              stats.improvement > 0 ? "from-green-500 to-green-600" : 
              stats.improvement < 0 ? "from-red-500 to-red-600" : "from-gray-500 to-gray-600"
            }`}>
              <CardContent className="p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm">{t.improvement}</p>
                    <p className="text-3xl font-bold flex items-center gap-1">
                      {stats.improvement > 0 ? "+" : ""}{stats.improvement}%
                      {stats.improvement > 0 ? <TrendingUp className="w-5 h-5" /> : 
                       stats.improvement < 0 ? <TrendingDown className="w-5 h-5" /> : 
                       <Minus className="w-5 h-5" />}
                    </p>
                  </div>
                  <Sparkles className="w-10 h-10 text-white/60" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-none shadow-lg bg-gradient-to-br from-orange-500 to-orange-600">
              <CardContent className="p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100 text-sm">{t.lastAssessment}</p>
                    <p className="text-xl font-bold">
                      {stats.daysSince === 0 ? t.today : t.daysAgo.replace("{n}", stats.daysSince)}
                    </p>
                  </div>
                  <Calendar className="w-10 h-10 text-orange-200" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      {filteredAssessments.length === 0 && (
        <Card className="border-none shadow-md">
          <CardContent className="p-8 text-center">
            <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-600 mb-4">{t.noDataForPeriod}</p>
            <Button variant="outline" onClick={() => setTimeRange("all")}>
              {t.showAll}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      {filteredAssessments.length > 0 && (
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="overview">{t.overview}</TabsTrigger>
          <TabsTrigger value="trends">{t.trends}</TabsTrigger>
          <TabsTrigger value="areas">{t.areas}</TabsTrigger>
          <TabsTrigger value="insights">{t.insights}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Score Evolution Chart */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  {t.scoreEvolution}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                      <YAxis stroke="#9CA3AF" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'white', 
                          border: 'none', 
                          borderRadius: '12px',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#8B5CF6" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorScore)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Assessment Distribution Pie */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-500" />
                  {t.assessmentDistribution}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        labelLine={false}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Radar Chart for Categories */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-green-500" />
                {t.wellbeingTrend}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#E5E7EB" />
                    <PolarAngleAxis dataKey="category" tick={{ fontSize: 12, fill: '#6B7280' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Radar
                      name="Score"
                      dataKey="value"
                      stroke="#8B5CF6"
                      fill="#8B5CF6"
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {/* Multi-line Trend Chart */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{t.scoreEvolution}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: 'none', 
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="depression" stroke={COLORS.depression} strokeWidth={2} dot={{ r: 4 }} name={t.depression} connectNulls />
                    <Line type="monotone" dataKey="anxiety" stroke={COLORS.anxiety} strokeWidth={2} dot={{ r: 4 }} name={t.anxiety} connectNulls />
                    <Line type="monotone" dataKey="stress" stroke={COLORS.stress} strokeWidth={2} dot={{ r: 4 }} name={t.stress} connectNulls />
                    <Line type="monotone" dataKey="wellbeing" stroke={COLORS.wellbeing} strokeWidth={2} dot={{ r: 4 }} name={t.wellbeing} connectNulls />
                    <Line type="monotone" dataKey="work" stroke={COLORS.work} strokeWidth={2} dot={{ r: 4 }} name={t.work} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Category Comparison Bar Chart */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{t.monthlyComparison}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="category" tickFormatter={(cat) => t[cat] || cat} stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} />
                    <Tooltip 
                      formatter={(value, name) => [value, name === "avgScore" ? t.averageScore : name]}
                      labelFormatter={(label) => t[label] || label}
                    />
                    <Bar dataKey="avgScore" fill="#8B5CF6" radius={[8, 8, 0, 0]}>
                      {categoryStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.category] || "#8B5CF6"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="areas" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Areas of Concern */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-600">
                  <AlertTriangle className="w-5 h-5" />
                  {t.areasOfConcern}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {areasOfConcern.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="w-12 h-12 mx-auto text-green-400 mb-2" />
                    <p>{t.onTrack}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {areasOfConcern.map((area, index) => (
                      <motion.div
                        key={area.category}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 bg-orange-50 rounded-xl border border-orange-100"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-900">{t[area.category] || area.category}</p>
                            <p className="text-sm text-gray-600">{area.count} {t.totalAssessments.toLowerCase()}</p>
                          </div>
                          <div className="text-right">
                            <Badge className={SEVERITY_BADGES[area.latestSeverity] || SEVERITY_BADGES.moderate}>
                              {t[area.latestSeverity] || area.latestSeverity}
                            </Badge>
                            <div className="flex items-center gap-1 mt-1 text-sm">
                              {area.trend === "improving" && <TrendingUp className="w-4 h-4 text-green-500" />}
                              {area.trend === "declining" && <TrendingDown className="w-4 h-4 text-red-500" />}
                              {area.trend === "stable" && <Minus className="w-4 h-4 text-gray-500" />}
                              <span className={`${
                                area.trend === "improving" ? "text-green-600" : 
                                area.trend === "declining" ? "text-red-600" : "text-gray-600"
                              }`}>
                                {t[area.trend]}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Areas of Strength */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-5 h-5" />
                  {t.areasOfStrength}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {areasOfStrength.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Info className="w-12 h-12 mx-auto text-blue-400 mb-2" />
                    <p>{t.needsAttention}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {areasOfStrength.map((area, index) => (
                      <motion.div
                        key={area.category}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 bg-green-50 rounded-xl border border-green-100"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-900">{t[area.category] || area.category}</p>
                            <p className="text-sm text-gray-600">{area.count} {t.totalAssessments.toLowerCase()}</p>
                          </div>
                          <div className="text-right">
                            <Badge className="bg-green-100 text-green-700">
                              {t[area.latestSeverity] || area.latestSeverity}
                            </Badge>
                            <div className="flex items-center gap-1 mt-1 text-sm">
                              {area.trend === "improving" && <TrendingUp className="w-4 h-4 text-green-500" />}
                              {area.trend === "declining" && <TrendingDown className="w-4 h-4 text-red-500" />}
                              {area.trend === "stable" && <Minus className="w-4 h-4 text-gray-500" />}
                              <span className={`${
                                area.trend === "improving" ? "text-green-600" : 
                                area.trend === "declining" ? "text-red-600" : "text-gray-600"
                              }`}>
                                {t[area.trend]}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                {t.recommendations}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {areasOfConcern.length > 0 && (
                  <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">
                          {language === "fr" 
                            ? `Concentrez-vous sur ${areasOfConcern.map(a => t[a.category] || a.category).join(", ")}`
                            : `Focus on ${areasOfConcern.map(a => t[a.category] || a.category).join(", ")}`
                          }
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {language === "fr"
                            ? "Ces domaines montrent des niveaux préoccupants et méritent une attention particulière."
                            : "These areas show concerning levels and deserve special attention."
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {stats && stats.improvement < 0 && (
                  <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="flex items-start gap-3">
                      <TrendingDown className="w-5 h-5 text-red-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">
                          {language === "fr" 
                            ? "Vos scores ont légèrement augmenté récemment"
                            : "Your scores have slightly increased recently"
                          }
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {language === "fr"
                            ? "Envisagez de consulter un professionnel ou d'utiliser nos ressources de bien-être."
                            : "Consider consulting a professional or using our wellness resources."
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {stats && stats.daysSince > 14 && (
                  <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">
                          {language === "fr" 
                            ? "Il est temps de faire une nouvelle évaluation"
                            : "It's time for a new assessment"
                          }
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {language === "fr"
                            ? `Votre dernière évaluation remonte à ${stats.daysSince} jours. Des évaluations régulières aident à suivre vos progrès.`
                            : `Your last assessment was ${stats.daysSince} days ago. Regular assessments help track your progress.`
                          }
                        </p>
                        <Button 
                          className="mt-3 bg-blue-500"
                          size="sm"
                          onClick={onStartAssessment}
                        >
                          {t.startAssessment}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {areasOfStrength.length > 0 && (
                  <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">
                          {language === "fr" 
                            ? `Continuez vos efforts sur ${areasOfStrength.map(a => t[a.category] || a.category).join(", ")}`
                            : `Keep up your efforts on ${areasOfStrength.map(a => t[a.category] || a.category).join(", ")}`
                          }
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {language === "fr"
                            ? "Ces domaines montrent des résultats positifs. Maintenez vos bonnes habitudes."
                            : "These areas show positive results. Maintain your good habits."
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      )}
    </div>
  );
}