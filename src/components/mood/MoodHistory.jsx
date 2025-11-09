import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { Smile, Frown, Meh, Zap, CloudRain, Sun, Cloud } from "lucide-react";

const translations = {
  fr: { title: "Historique récent", noEntries: "Aucune entrée" },
  en: { title: "Recent History", noEntries: "No entries" }
};

const moodIcons = {
  joyful: { icon: Sun, color: "text-yellow-500", bg: "bg-yellow-100" },
  happy: { icon: Smile, color: "text-green-500", bg: "bg-green-100" },
  calm: { icon: Cloud, color: "text-blue-500", bg: "bg-blue-100" },
  neutral: { icon: Meh, color: "text-gray-500", bg: "bg-gray-100" },
  anxious: { icon: Zap, color: "text-orange-500", bg: "bg-orange-100" },
  sad: { icon: Frown, color: "text-indigo-500", bg: "bg-indigo-100" },
  stressed: { icon: CloudRain, color: "text-red-500", bg: "bg-red-100" },
  angry: { icon: Frown, color: "text-red-600", bg: "bg-red-100" }
};

export default function MoodHistory({ moodEntries, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-lg">{t.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {moodEntries.length > 0 ? (
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {moodEntries.slice(0, 10).map((entry) => {
              const { icon: Icon, color, bg } = moodIcons[entry.mood] || moodIcons.neutral;
              
              return (
                <div key={entry.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                  <div className={`p-2 rounded-lg ${bg}`}>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 capitalize">{entry.mood}</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(entry.date), "d MMM", { locale })}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-gray-700">{entry.intensity}/10</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-400 py-8">{t.noEntries}</p>
        )}
      </CardContent>
    </Card>
  );
}