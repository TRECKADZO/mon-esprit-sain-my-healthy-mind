import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { Calendar, TrendingUp, Clock } from "lucide-react";
import { format, parseISO, getDay } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Tendances émotionnelles",
    subtitle: "Comprendre vos patterns émotionnels",
    moodDistribution: "Distribution des humeurs",
    weeklyPattern: "Tendance hebdomadaire",
    timeOfDay: "Humeur selon l'heure",
    bestDays: "Meilleurs jours",
    worstDays: "Jours difficiles",
    averageIntensity: "Intensité moyenne",
    monday: "Lundi",
    tuesday: "Mardi",
    wednesday: "Mercredi",
    thursday: "Jeudi",
    friday: "Vendredi",
    saturday: "Samedi",
    sunday: "Dimanche"
  },
  en: {
    title: "Emotional Patterns",
    subtitle: "Understand your emotional patterns",
    moodDistribution: "Mood Distribution",
    weeklyPattern: "Weekly Pattern",
    timeOfDay: "Mood by Time",
    bestDays: "Best Days",
    worstDays: "Difficult Days",
    averageIntensity: "Average Intensity",
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday"
  }
};

const moodColors = {
  joyful: "#10B981",
  happy: "#34D399",
  calm: "#6EE7B7",
  neutral: "#9CA3AF",
  anxious: "#FBBF24",
  sad: "#F59E0B",
  stressed: "#F97316",
  angry: "#EF4444"
};

const moodToScore = {
  joyful: 10,
  happy: 8,
  calm: 7,
  neutral: 5,
  anxious: 4,
  sad: 3,
  stressed: 2,
  angry: 1
};

export default function EmotionalPatterns({ moodEntries, assessments, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Mood distribution
  const moodDistribution = {};
  moodEntries.forEach(entry => {
    moodDistribution[entry.mood] = (moodDistribution[entry.mood] || 0) + 1;
  });

  const pieData = Object.entries(moodDistribution).map(([mood, count]) => ({
    name: mood,
    value: count
  }));

  // Weekly pattern
  const dayNames = [t.sunday, t.monday, t.tuesday, t.wednesday, t.thursday, t.friday, t.saturday];
  const weeklyData = {};
  
  moodEntries.forEach(entry => {
    const day = getDay(parseISO(entry.date));
    if (!weeklyData[day]) {
      weeklyData[day] = { scores: [], day: dayNames[day] };
    }
    weeklyData[day].scores.push(moodToScore[entry.mood] || 5);
  });

  const weeklyPattern = Object.values(weeklyData).map(data => ({
    day: data.day,
    average: data.scores.reduce((a, b) => a + b, 0) / data.scores.length
  }));

  // Calculate average intensity
  const avgIntensity = moodEntries.reduce((sum, entry) => sum + (entry.intensity || 0), 0) / moodEntries.length;

  // Find best and worst days
  const sortedWeekly = [...weeklyPattern].sort((a, b) => b.average - a.average);
  const bestDays = sortedWeekly.slice(0, 2);
  const worstDays = sortedWeekly.slice(-2).reverse();

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
            {t.title}
          </CardTitle>
          <p className="text-gray-600">{t.subtitle}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {avgIntensity.toFixed(1)}/10
                    </p>
                    <p className="text-sm text-gray-600">{t.averageIntensity}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {bestDays.map(d => d.day).join(', ')}
                    </p>
                    <p className="text-sm text-gray-600">{t.bestDays}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-red-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {worstDays.map(d => d.day).join(', ')}
                    </p>
                    <p className="text-sm text-gray-600">{t.worstDays}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.moodDistribution}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={moodColors[entry.name] || '#9CA3AF'} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.weeklyPattern}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={weeklyPattern}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis domain={[0, 10]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="average" 
                      stroke="#8B5CF6" 
                      strokeWidth={2}
                      dot={{ fill: '#8B5CF6', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}