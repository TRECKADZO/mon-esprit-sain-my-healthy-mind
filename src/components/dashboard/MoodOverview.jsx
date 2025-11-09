import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Smile, Frown, Meh, Zap, CloudRain } from "lucide-react";

const translations = {
  fr: { 
    title: "Répartition de vos humeurs",
    joyful: "Joyeux",
    happy: "Heureux",
    calm: "Calme",
    neutral: "Neutre",
    anxious: "Anxieux",
    sad: "Triste",
    stressed: "Stressé",
    angry: "En colère"
  },
  en: { 
    title: "Your Mood Distribution",
    joyful: "Joyful",
    happy: "Happy",
    calm: "Calm",
    neutral: "Neutral",
    anxious: "Anxious",
    sad: "Sad",
    stressed: "Stressed",
    angry: "Angry"
  }
};

const moodIcons = {
  joyful: { icon: Smile, color: "text-yellow-500", bg: "bg-yellow-100" },
  happy: { icon: Smile, color: "text-green-500", bg: "bg-green-100" },
  calm: { icon: Meh, color: "text-blue-500", bg: "bg-blue-100" },
  neutral: { icon: Meh, color: "text-gray-500", bg: "bg-gray-100" },
  anxious: { icon: Zap, color: "text-orange-500", bg: "bg-orange-100" },
  sad: { icon: Frown, color: "text-indigo-500", bg: "bg-indigo-100" },
  stressed: { icon: CloudRain, color: "text-red-500", bg: "bg-red-100" },
  angry: { icon: Frown, color: "text-red-600", bg: "bg-red-100" }
};

export default function MoodOverview({ moodEntries, language }) {
  const t = translations[language];

  const moodCount = moodEntries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});

  const total = moodEntries.length;
  const sortedMoods = Object.entries(moodCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900">{t.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {sortedMoods.map(([mood, count]) => {
            const { icon: Icon, color, bg } = moodIcons[mood] || moodIcons.neutral;
            const percentage = total > 0 ? ((count / total) * 100).toFixed(0) : 0;

            return (
              <div key={mood} className="p-4 rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${bg}`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <span className="font-semibold text-gray-900 capitalize">{t[mood]}</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold text-gray-900">{percentage}%</span>
                  <span className="text-sm text-gray-500 mb-1">{count} fois</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}