import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { Smile, Frown, Meh, Zap, CloudRain, Sun, Cloud, Pencil, Heart } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: { 
    title: "Historique récent", 
    noEntries: "Aucune entrée",
    edit: "Modifier",
    intensity: "Intensité"
  },
  en: { 
    title: "Recent History", 
    noEntries: "No entries",
    edit: "Edit",
    intensity: "Intensity"
  }
};

const moodIcons = {
  joyful: { icon: Sun, color: "text-yellow-500", bg: "bg-yellow-100", gradient: "from-yellow-400 to-orange-400" },
  happy: { icon: Smile, color: "text-green-500", bg: "bg-green-100", gradient: "from-green-400 to-emerald-400" },
  calm: { icon: Cloud, color: "text-blue-500", bg: "bg-blue-100", gradient: "from-blue-400 to-cyan-400" },
  neutral: { icon: Meh, color: "text-gray-500", bg: "bg-gray-100", gradient: "from-gray-400 to-slate-400" },
  anxious: { icon: Zap, color: "text-orange-500", bg: "bg-orange-100", gradient: "from-orange-400 to-amber-400" },
  sad: { icon: Frown, color: "text-indigo-500", bg: "bg-indigo-100", gradient: "from-indigo-400 to-purple-400" },
  stressed: { icon: CloudRain, color: "text-red-500", bg: "bg-red-100", gradient: "from-red-400 to-pink-400" },
  angry: { icon: Frown, color: "text-red-600", bg: "bg-red-100", gradient: "from-red-500 to-rose-500" }
};

const moodLabels = {
  fr: {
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

export default function MoodHistory({ entries = [], onEdit, language = "fr" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const labels = moodLabels[language];

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl">{t.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length > 0 ? (
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {entries.slice(0, 30).map((entry, index) => {
              const { icon: Icon, color, bg, gradient } = moodIcons[entry.primary_mood || entry.mood] || moodIcons.neutral;
              const intensity = entry.overall_intensity || entry.intensity || 0;
              
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-all group"
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-bold text-gray-900 capitalize">
                      {labels[entry.primary_mood || entry.mood] || entry.primary_mood || entry.mood}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-gray-500">
                        {format(new Date(entry.date), "EEEE d MMMM yyyy", { locale })}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {t.intensity}: {intensity}/10
                      </Badge>
                    </div>
                    {entry.notes && (
                      <p className="text-xs text-gray-600 mt-2 line-clamp-1 italic">
                        "{entry.notes}"
                      </p>
                    )}
                  </div>

                  {onEdit && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(entry)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noEntries}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}