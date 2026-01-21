import React from "react";
import { motion } from "framer-motion";

const stickers = {
  // Happy moods
  joyful: { emoji: "🎉", label: "Joyeux", color: "from-yellow-400 to-orange-400" },
  happy: { emoji: "😊", label: "Heureux", color: "from-green-400 to-teal-400" },
  excited: { emoji: "🤩", label: "Excité", color: "from-pink-400 to-purple-400" },
  grateful: { emoji: "🙏", label: "Reconnaissant", color: "from-purple-400 to-pink-400" },
  
  // Calm moods
  calm: { emoji: "😌", label: "Calme", color: "from-blue-400 to-cyan-400" },
  peaceful: { emoji: "☮️", label: "Paisible", color: "from-teal-400 to-green-400" },
  relaxed: { emoji: "😴", label: "Détendu", color: "from-indigo-400 to-blue-400" },
  
  // Neutral moods
  neutral: { emoji: "😐", label: "Neutre", color: "from-gray-400 to-gray-500" },
  thoughtful: { emoji: "🤔", label: "Pensif", color: "from-purple-400 to-indigo-400" },
  
  // Difficult moods
  anxious: { emoji: "😰", label: "Anxieux", color: "from-yellow-400 to-red-400" },
  sad: { emoji: "😢", label: "Triste", color: "from-blue-400 to-indigo-400" },
  stressed: { emoji: "😫", label: "Stressé", color: "from-red-400 to-orange-400" },
  angry: { emoji: "😠", label: "En colère", color: "from-red-500 to-pink-500" },
  tired: { emoji: "😴", label: "Fatigué", color: "from-purple-400 to-blue-400" },
  
  // Special
  loved: { emoji: "🥰", label: "Aimé", color: "from-pink-400 to-red-400" },
  hopeful: { emoji: "🌟", label: "Plein d'espoir", color: "from-yellow-400 to-pink-400" },
  motivated: { emoji: "💪", label: "Motivé", color: "from-orange-400 to-red-400" }
};

export default function MoodStickers({ selected, onSelect, size = "md" }) {
  const sizes = {
    sm: "w-12 h-12 text-xl",
    md: "w-16 h-16 text-2xl",
    lg: "w-20 h-20 text-3xl"
  };

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
      {Object.entries(stickers).map(([key, sticker]) => (
        <motion.button
          key={key}
          onClick={() => onSelect(key)}
          className={`
            ${sizes[size]} 
            rounded-2xl 
            bg-gradient-to-br ${sticker.color}
            flex items-center justify-center
            shadow-lg
            transition-all
            ${selected === key ? 'ring-4 ring-purple-400 scale-110' : 'hover:scale-105'}
          `}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 200,
            damping: 15,
            delay: Math.random() * 0.2
          }}
          title={sticker.label}
        >
          <motion.span
            animate={selected === key ? {
              scale: [1, 1.2, 1],
              rotate: [0, 10, -10, 0]
            } : {}}
            transition={{
              duration: 0.5,
              repeat: selected === key ? Infinity : 0,
              repeatDelay: 2
            }}
          >
            {sticker.emoji}
          </motion.span>
        </motion.button>
      ))}
    </div>
  );
}

export { stickers };