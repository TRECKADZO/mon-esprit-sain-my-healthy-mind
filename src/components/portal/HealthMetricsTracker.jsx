import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Heart, 
  Moon, 
  Activity, 
  TrendingUp,
  TrendingDown,
  Calendar,
  BarChart3,
  ArrowRight
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend 
} from "recharts";
import { format, subDays, startOfWeek, endOfWeek } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Suivi Santé",
    mood: "Humeur",
    sleep: "Sommeil",
    activity: "Activité",
    week: "Semaine",
    month: "Mois",
    year: "Année",
    average: "Moyenne",
    hours: "heures",
    quality: "Qualité",
    energy: "Énergie",
    trend: "Tendance",
    improving: "En amélioration",
    declining: "En baisse",
    stable: "Stable",
    trackNow: "Enregistrer",
    noData: "Pas de données",
    startTracking: "Commencer suivi",
    highestMood: "Meilleure humeur",
    lowestMood: "Plus bas",
    avgSleep: "Sommeil moyen",
    avgEnergy: "Énergie moyenne"
  },
  en: {
    title: "Health Tracking",
    mood: "Mood",
    sleep: "Sleep",
    activity: "Activity",
    week: "Week",
    month: "Month",
    year: "Year",
    average: "Average",
    hours: "hours",
    quality: "Quality",
    energy: "Energy",
    trend: "Trend",
    improving: "Improving",
    declining: "Declining",
    stable: "Stable",
    trackNow: "Track now",
    noData: "No data",
    startTracking: "Start tracking",
    highestMood: "Highest mood",
    lowestMood: "Lowest mood",
    avgSleep: "Avg sleep",
    avgEnergy: "Avg energy"
  }
};

const moodEmojis = {
  joyful: "😊",
  happy: "🙂",
  calm: "😌",
  neutral: "😐",
  anxious: "😰",
  sad: "😢",
  stressed: "😫",
  angry: "😠"
};

export default function HealthMetricsTracker({ language, moodEntries }) {
  const [timeRange, setTimeRange] = useState("week");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const getFilteredEntries = () => {
    const now = new Date();
    const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365;
    const startDate = subDays(now, days);
    return moodEntries.filter(e => new Date(e.date) >= startDate);
  };

  const filteredEntries = getFilteredEntries();

  const moodData = filteredEntries.map(entry => ({
    date: format(new Date(entry.date), 'dd MMM', { locale }),
    mood: entry.overall_intensity,
    sleep: entry.sleep_quality || 0,
    energy: entry.energy_level || 0
  }));

  const sleepData = filteredEntries
    .filter(e => e.sleep_hours)
    .map(entry => ({
      date: format(new Date(entry.date), 'dd MMM', { locale }),
      hours: entry.sleep_hours,
      quality: entry.sleep_quality || 0
    }));

  const avgMood = filteredEntries.length > 0 
    ? (filteredEntries.reduce((sum, e) => sum + (e.overall_intensity || 5), 0) / filteredEntries.length).toFixed(1)
    : 0;

  const avgSleep = sleepData.length > 0
    ? (sleepData.reduce((sum, e) => sum + e.hours, 0) / sleepData.length).toFixed(1)
    : 0;

  const avgEnergy = filteredEntries.length > 0
    ? (filteredEntries.reduce((sum, e) => sum + (e.energy_level || 5), 0) / filteredEntries.length).toFixed(1)
    : 0;

  const getMoodTrend = () => {
    if (filteredEntries.length < 2) return "stable";
    const recent = filteredEntries.slice(0, 3);
    const older = filteredEntries.slice(-3);
    const recentAvg = recent.reduce((sum, e) => sum + e.overall_intensity, 0) / recent.length;
    const olderAvg = older.reduce((sum, e) => sum + e.overall_intensity, 0) / older.length;
    const diff = recentAvg - olderAvg;
    return diff > 0.5 ? "improving" : diff < -0.5 ? "declining" : "stable";
  };

  const trend = getMoodTrend();
  const TrendIcon = trend === "improving" ? TrendingUp : trend === "declining" ? TrendingDown : Activity;
  const trendColor = trend === "improving" ? "text-green-500" : trend === "declining" ? "text-red-500" : "text-gray-500";

  if (filteredEntries.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-8 text-center">
          <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">{t.noData}</p>
          <Link to={createPageUrl("MoodJournal")}>
            <Button className="bg-gradient-to-r from-pink-500 to-purple-500 text-white">
              {t.startTracking}
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-lg overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <BarChart3 className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <span className="truncate">{t.title}</span>
          </CardTitle>
          <div className="flex gap-1">
            {['week', 'month', 'year'].map(range => (
              <Button
                key={range}
                variant={timeRange === range ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeRange(range)}
                className="h-7 px-2 text-xs"
              >
                {t[range]}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="p-2 bg-purple-50 rounded-lg text-center">
            <p className="text-lg font-bold text-gray-900">{avgMood}</p>
            <p className="text-[9px] text-gray-600 truncate">{t.average}</p>
          </div>
          <div className="p-2 bg-blue-50 rounded-lg text-center">
            <p className="text-lg font-bold text-gray-900">{avgSleep}</p>
            <p className="text-[9px] text-gray-600 truncate">{t.avgSleep}</p>
          </div>
          <div className="p-2 bg-green-50 rounded-lg text-center">
            <p className="text-lg font-bold text-gray-900">{avgEnergy}</p>
            <p className="text-[9px] text-gray-600 truncate">{t.avgEnergy}</p>
          </div>
          <div className="p-2 bg-orange-50 rounded-lg text-center flex flex-col items-center justify-center">
            <TrendIcon className={`w-5 h-5 ${trendColor}`} />
            <p className="text-[9px] text-gray-600 truncate">{t.trend}</p>
          </div>
        </div>

        <Tabs defaultValue="mood" className="w-full">
          <TabsList className="grid grid-cols-3 w-full h-9">
            <TabsTrigger value="mood" className="text-xs">{t.mood}</TabsTrigger>
            <TabsTrigger value="sleep" className="text-xs">{t.sleep}</TabsTrigger>
            <TabsTrigger value="energy" className="text-xs">{t.energy}</TabsTrigger>
          </TabsList>

          <TabsContent value="mood" className="mt-4">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={moodData}>
                <defs>
                  <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#6B7280" style={{ fontSize: '10px' }} />
                <YAxis stroke="#6B7280" style={{ fontSize: '10px' }} domain={[0, 10]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="#8B5CF6" 
                  strokeWidth={2}
                  fill="url(#moodGradient)"
                  dot={{ fill: '#8B5CF6', r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="sleep" className="mt-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sleepData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#6B7280" style={{ fontSize: '10px' }} />
                <YAxis stroke="#6B7280" style={{ fontSize: '10px' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Bar dataKey="hours" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="energy" className="mt-4">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={moodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#6B7280" style={{ fontSize: '10px' }} />
                <YAxis stroke="#6B7280" style={{ fontSize: '10px' }} domain={[0, 10]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="energy" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  dot={{ fill: '#10B981', r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>

        <Link to={createPageUrl("MoodAnalytics")} className="block mt-3">
          <Button 
            variant="outline" 
            size="sm"
            className="w-full h-9 text-xs"
          >
            Voir analyse complète
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}