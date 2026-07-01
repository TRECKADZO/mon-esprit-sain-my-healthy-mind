import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { TrendingDown, TrendingUp, Minus, Calendar } from "lucide-react";

const translations = {
  fr: {
    title: "Évolution de vos scores",
    selectTest: "Sélectionner un test",
    allTests: "Tous les tests",
    score: "Score",
    date: "Date",
    improvement: "Amélioration",
    stable: "Stable",
    needsAttention: "Nécessite attention",
    trend: "Tendance",
    lastScore: "Dernier score",
    firstScore: "Premier score",
    change: "Évolution",
    noData: "Pas encore de données",
    startAssessment: "Faire une évaluation",
    sessions: "Sessions de thérapie",
    sessionCount: "Nombre de sessions",
    totalSessions: "Total de sessions"
  },
  en: {
    title: "Your Score Evolution",
    selectTest: "Select a test",
    allTests: "All tests",
    score: "Score",
    date: "Date",
    improvement: "Improvement",
    stable: "Stable",
    needsAttention: "Needs Attention",
    trend: "Trend",
    lastScore: "Last score",
    firstScore: "First score",
    change: "Change",
    noData: "No data yet",
    startAssessment: "Take an assessment",
    sessions: "Therapy Sessions",
    sessionCount: "Number of sessions",
    totalSessions: "Total sessions"
  }
};

const testColors = {
  "PHQ-9": "#3B82F6",
  "PHQ-2": "#06B6D4",
  "GAD-7": "#8B5CF6",
  "DASS": "#EC4899",
  "PCL-5": "#F59E0B",
  "WHO-5": "#10B981",
  "K10": "#EF4444",
  "COPSOQ": "#6366F1",
  "AUDIT": "#F97316"
};

export default function ProgressTracking({ assessments, sessions, language }) {
  const [selectedTest, setSelectedTest] = useState("all");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const availableTests = [...new Set(assessments.map(a => a.assessment_type))];

  const getFilteredAssessments = () => {
    if (selectedTest === "all") return assessments;
    return assessments.filter(a => a.assessment_type === selectedTest);
  };

  const filteredAssessments = getFilteredAssessments();

  const chartData = filteredAssessments
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(assessment => ({
      date: format(new Date(assessment.date), "dd MMM", { locale }),
      score: assessment.total_score,
      type: assessment.assessment_type,
      severity: assessment.severity_level
    }));

  const sessionChartData = sessions
    .filter(s => s.status === "completed")
    .reduce((acc, session) => {
      const monthYear = format(new Date(session.session_date), "MMM yyyy", { locale });
      const existing = acc.find(item => item.month === monthYear);
      if (existing) {
        existing.count += 1;
      } else {
        acc.push({ month: monthYear, count: 1 });
      }
      return acc;
    }, [])
    .sort((a, b) => new Date(a.month) - new Date(b.month));

  const getTrend = () => {
    if (filteredAssessments.length < 2) return null;
    
    const sorted = [...filteredAssessments].sort((a, b) => new Date(a.date) - new Date(b.date));
    const first = sorted[0].total_score;
    const last = sorted[sorted.length - 1].total_score;
    const change = last - first;
    const percentChange = ((change / first) * 100).toFixed(1);

    return {
      change,
      percentChange,
      direction: change < 0 ? "down" : change > 0 ? "up" : "stable",
      first,
      last
    };
  };

  const trend = getTrend();

  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.direction === "down") return <TrendingDown className="w-5 h-5 text-green-500" />;
    if (trend.direction === "up") return <TrendingUp className="w-5 h-5 text-red-500" />;
    return <Minus className="w-5 h-5 text-gray-500" />;
  };

  const getTrendBadge = () => {
    if (!trend) return null;
    if (trend.direction === "down") {
      return <Badge className="bg-green-100 text-green-800">{t.improvement}</Badge>;
    }
    if (trend.direction === "up") {
      return <Badge className="bg-red-100 text-red-800">{t.needsAttention}</Badge>;
    }
    return <Badge className="bg-gray-100 text-gray-800">{t.stable}</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-gray-900">{t.title}</CardTitle>
            <div className="flex gap-2">
              <select
                value={selectedTest}
                onChange={(e) => setSelectedTest(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">{t.allTests}</option>
                {availableTests.map(test => (
                  <option key={test} value={test}>{test}</option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <>
              {trend && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
                    <p className="text-sm text-gray-600 mb-1">{t.firstScore}</p>
                    <p className="text-3xl font-bold text-gray-900">{trend.first}</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                    <p className="text-sm text-gray-600 mb-1">{t.lastScore}</p>
                    <p className="text-3xl font-bold text-gray-900">{trend.last}</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm text-gray-600">{t.change}</p>
                      {getTrendIcon()}
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      {trend.change > 0 ? '+' : ''}{trend.change}
                    </p>
                    <div className="mt-2">{getTrendBadge()}</div>
                  </div>
                </div>
              )}

              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6B7280"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="#6B7280"
                    style={{ fontSize: '12px' }}
                    label={{ value: t.score, angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#8B5CF6" 
                    strokeWidth={3}
                    fill="url(#scoreGradient)"
                    dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-4">{t.noData}</p>
              <Button 
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                onClick={() => window.location.href = '/Assessments'}
              >
                {t.startAssessment}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {sessionChartData.length > 0 && (
        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">{t.sessions}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-4 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">{t.totalSessions}</p>
              <p className="text-3xl font-bold text-gray-900">
                {sessions.filter(s => s.status === "completed").length}
              </p>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={sessionChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="month" 
                  stroke="#6B7280"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#6B7280"
                  style={{ fontSize: '12px' }}
                  label={{ value: t.sessionCount, angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#14B8A6" 
                  strokeWidth={3}
                  dot={{ fill: '#14B8A6', strokeWidth: 2, r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}