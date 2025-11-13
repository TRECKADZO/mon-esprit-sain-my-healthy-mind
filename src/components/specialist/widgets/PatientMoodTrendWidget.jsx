import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, Heart, Activity } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Humeur Moyenne Patients",
    avgMood: "Moyenne",
    trend: "Tendance",
    improving: "En amélioration",
    stable: "Stable",
    declining: "En baisse",
    last7days: "7 derniers jours",
    noData: "Pas de données",
    patients: "patients actifs",
    moodScore: "Score humeur"
  },
  en: {
    title: "Average Patient Mood",
    avgMood: "Average",
    trend: "Trend",
    improving: "Improving",
    stable: "Stable",
    declining: "Declining",
    last7days: "Last 7 days",
    noData: "No data",
    patients: "active patients",
    moodScore: "Mood score"
  }
};

export default function PatientMoodTrendWidget({ patientEmails = [], language = "fr" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: allMoodEntries } = useQuery({
    queryKey: ['allPatientMoodEntries', patientEmails],
    queryFn: async () => {
      if (patientEmails.length === 0) return [];
      const entries = await base44.entities.MoodEntry.list('-date', 100);
      return entries.filter(e => patientEmails.includes(e.created_by));
    },
    enabled: patientEmails.length > 0,
    initialData: [],
  });

  // Calculate average mood per day for last 7 days
  const getLast7DaysData = () => {
    const data = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayEntries = allMoodEntries.filter(e => e.date === dateStr);
      const avgIntensity = dayEntries.length > 0
        ? dayEntries.reduce((sum, e) => sum + e.intensity, 0) / dayEntries.length
        : null;
      
      if (avgIntensity !== null) {
        data.push({
          date: format(date, 'EEE', { locale }),
          intensity: parseFloat(avgIntensity.toFixed(1)),
          count: dayEntries.length
        });
      }
    }
    
    return data;
  };

  const chartData = getLast7DaysData();
  
  const currentAvg = chartData.length > 0
    ? (chartData.reduce((sum, d) => sum + d.intensity, 0) / chartData.length).toFixed(1)
    : 0;

  // Calculate trend
  const getTrend = () => {
    if (chartData.length < 4) return 'stable';
    
    const recent = chartData.slice(-3);
    const older = chartData.slice(0, 3);
    
    const recentAvg = recent.reduce((sum, d) => sum + d.intensity, 0) / recent.length;
    const olderAvg = older.reduce((sum, d) => sum + d.intensity, 0) / older.length;
    
    const diff = recentAvg - olderAvg;
    
    if (diff > 0.5) return 'improving';
    if (diff < -0.5) return 'declining';
    return 'stable';
  };

  const trend = getTrend();
  const TrendIcon = trend === 'improving' ? TrendingUp : trend === 'declining' ? TrendingDown : Minus;
  const trendColor = trend === 'improving' ? 'text-green-600' : trend === 'declining' ? 'text-red-600' : 'text-gray-600';
  const trendBg = trend === 'improving' ? 'bg-green-100' : trend === 'declining' ? 'bg-red-100' : 'bg-gray-100';

  return (
    <Card className="border-none shadow-xl h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="w-5 h-5 text-purple-500" />
            {t.title}
          </CardTitle>
          <Badge className="bg-purple-100 text-purple-800">
            {patientEmails.length} {t.patients}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <div className="space-y-4">
            {/* Stats */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{currentAvg}</p>
                  <p className="text-xs text-gray-500">{t.avgMood} /10</p>
                </div>
              </div>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${trendBg}`}>
                <TrendIcon className={`w-5 h-5 ${trendColor}`} />
                <span className={`text-sm font-semibold ${trendColor}`}>
                  {t[trend]}
                </span>
              </div>
            </div>

            {/* Chart */}
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 10 }} hide />
                  <Tooltip 
                    contentStyle={{ fontSize: 12 }}
                    formatter={(value) => [`${value}/10`, t.moodScore]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="intensity" 
                    stroke="#a855f7" 
                    strokeWidth={2}
                    dot={{ fill: '#a855f7', r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <p className="text-xs text-gray-500 text-center">
              {t.last7days}
            </p>
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">{t.noData}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}