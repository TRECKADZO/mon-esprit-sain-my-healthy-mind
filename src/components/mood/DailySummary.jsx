import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sun, Moon, Heart, Target, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Résumé quotidien",
    subtitle: "Réflexion sur votre journée",
    highlight: "Point fort de la journée",
    highlightPlaceholder: "Qu'est-ce qui vous a rendu heureux aujourd'hui ?",
    lowlight: "Moment difficile",
    lowlightPlaceholder: "Qu'est-ce qui a été difficile ?",
    gratitude: "Gratitude",
    gratitudePlaceholder: "Pour quoi êtes-vous reconnaissant aujourd'hui ?",
    tomorrow: "Intention pour demain",
    tomorrowPlaceholder: "Quel est votre objectif pour demain ?",
    optional: "Optionnel"
  },
  en: {
    title: "Daily Summary",
    subtitle: "Reflect on your day",
    highlight: "Day's highlight",
    highlightPlaceholder: "What made you happy today?",
    lowlight: "Difficult moment",
    lowlightPlaceholder: "What was challenging?",
    gratitude: "Gratitude",
    gratitudePlaceholder: "What are you grateful for today?",
    tomorrow: "Tomorrow's intention",
    tomorrowPlaceholder: "What's your goal for tomorrow?",
    optional: "Optional"
  }
};

export default function DailySummary({ summary = {}, onChange, language = "fr" }) {
  const t = translations[language];

  const handleChange = (field, value) => {
    onChange({
      ...summary,
      [field]: value
    });
  };

  const sections = [
    {
      key: "highlight",
      icon: Sun,
      gradient: "from-yellow-400 to-orange-400",
      label: t.highlight,
      placeholder: t.highlightPlaceholder
    },
    {
      key: "lowlight",
      icon: Moon,
      gradient: "from-indigo-400 to-purple-400",
      label: t.lowlight,
      placeholder: t.lowlightPlaceholder
    },
    {
      key: "gratitude",
      icon: Heart,
      gradient: "from-pink-400 to-rose-400",
      label: t.gratitude,
      placeholder: t.gratitudePlaceholder
    },
    {
      key: "tomorrow_intention",
      icon: Target,
      gradient: "from-blue-400 to-cyan-400",
      label: t.tomorrow,
      placeholder: t.tomorrowPlaceholder
    }
  ];

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-xl">{t.title}</CardTitle>
            <p className="text-sm text-gray-600">{t.subtitle}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {sections.map((section, index) => {
          const Icon = section.icon;
          
          return (
            <motion.div
              key={section.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="space-y-2"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-8 h-8 bg-gradient-to-br ${section.gradient} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <label className="text-sm font-semibold text-gray-900">
                  {section.label}
                </label>
                <Badge variant="outline" className="text-xs ml-auto">
                  {t.optional}
                </Badge>
              </div>
              <Textarea
                value={summary[section.key] || ""}
                onChange={(e) => handleChange(section.key, e.target.value)}
                placeholder={section.placeholder}
                className="min-h-[80px] bg-white"
              />
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}