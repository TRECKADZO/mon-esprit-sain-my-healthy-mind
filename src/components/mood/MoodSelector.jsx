import React from "react";
import { Smile, Frown, Meh, Zap, CloudRain, Sun, Cloud, Heart } from "lucide-react";
import { motion } from "framer-motion";

const moods = {
  fr: [
    { id: "joyful", label: "Joyeux", icon: Sun, color: "from-yellow-400 to-orange-400" },
    { id: "happy", label: "Heureux", icon: Smile, color: "from-green-400 to-emerald-400" },
    { id: "calm", label: "Calme", icon: Cloud, color: "from-blue-400 to-cyan-400" },
    { id: "neutral", label: "Neutre", icon: Meh, color: "from-gray-400 to-slate-400" },
    { id: "anxious", label: "Anxieux", icon: Zap, color: "from-orange-400 to-amber-400" },
    { id: "sad", label: "Triste", icon: Frown, color: "from-indigo-400 to-purple-400" },
    { id: "stressed", label: "Stressé", icon: CloudRain, color: "from-red-400 to-pink-400" },
    { id: "angry", label: "En colère", icon: Frown, color: "from-red-500 to-rose-500" }
  ],
  en: [
    { id: "joyful", label: "Joyful", icon: Sun, color: "from-yellow-400 to-orange-400" },
    { id: "happy", label: "Happy", icon: Smile, color: "from-green-400 to-emerald-400" },
    { id: "calm", label: "Calm", icon: Cloud, color: "from-blue-400 to-cyan-400" },
    { id: "neutral", label: "Neutral", icon: Meh, color: "from-gray-400 to-slate-400" },
    { id: "anxious", label: "Anxious", icon: Zap, color: "from-orange-400 to-amber-400" },
    { id: "sad", label: "Sad", icon: Frown, color: "from-indigo-400 to-purple-400" },
    { id: "stressed", label: "Stressed", icon: CloudRain, color: "from-red-400 to-pink-400" },
    { id: "angry", label: "Angry", icon: Frown, color: "from-red-500 to-rose-500" }
  ]
};

export default function MoodSelector({ selectedMood, onSelect, language }) {
  const moodList = moods[language];

  return (
    <div className="grid grid-cols-4 gap-3">
      {moodList.map((mood) => {
        const Icon = mood.icon;
        const isSelected = selectedMood === mood.id;

        return (
          <motion.button
            key={mood.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(mood.id)}
            className={`relative p-4 rounded-2xl transition-all ${
              isSelected 
                ? 'ring-4 ring-purple-400 shadow-xl' 
                : 'hover:shadow-lg'
            }`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${mood.color} rounded-2xl opacity-${isSelected ? '100' : '70'}`} />
            <div className="relative flex flex-col items-center gap-2">
              <Icon className="w-8 h-8 text-white" />
              <span className="text-xs font-medium text-white">{mood.label}</span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}