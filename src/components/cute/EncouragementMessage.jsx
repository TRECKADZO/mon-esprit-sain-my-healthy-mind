import React, { useMemo } from "react";
import { motion } from "framer-motion";

const messages = {
  fr: [
    { text: "Tu es incroyable! 🌟", icon: "✨" },
    { text: "Continue comme ça! 💪", icon: "🎯" },
    { text: "Fier de toi! 🌈", icon: "💚" },
    { text: "Magnifique! 🌺", icon: "🌸" },
    { text: "Bravo champion! 🏆", icon: "⭐" },
    { text: "Parfait! 💫", icon: "✨" },
    { text: "Extraordinaire! 🎨", icon: "🎭" },
    { text: "Tu déchires! 🚀", icon: "🌠" },
    { text: "Belle âme! 💝", icon: "🦋" },
    { text: "Merveilleux! 🌙", icon: "✨" },
  ],
  en: [
    { text: "You're amazing! 🌟", icon: "✨" },
    { text: "Keep going! 💪", icon: "🎯" },
    { text: "Proud of you! 🌈", icon: "💚" },
    { text: "Beautiful! 🌺", icon: "🌸" },
    { text: "You rock! 🏆", icon: "⭐" },
    { text: "Perfect! 💫", icon: "✨" },
    { text: "Extraordinary! 🎨", icon: "🎭" },
    { text: "Crushing it! 🚀", icon: "🌠" },
    { text: "Sweet soul! 💝", icon: "🦋" },
    { text: "Wonderful! 🌙", icon: "✨" },
  ],
};

export function EncouragementMessage({ language = "fr", variant = "default" }) {
  const msg = useMemo(() => {
    const messageList = messages[language] || messages.fr;
    return messageList[Math.floor(Math.random() * messageList.length)];
  }, [language]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: -20 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`text-center ${
        variant === "floating"
          ? "fixed inset-0 flex items-center justify-center pointer-events-none z-40"
          : ""
      }`}
    >
      <motion.div
        animate={{ scale: [1, 1.05, 1], rotate: [0, 2, -2, 0] }}
        transition={{ duration: 4, repeat: Infinity }}
        className={`text-2xl font-bold ${
          variant === "floating"
            ? "bg-gradient-to-r from-purple-400 to-pink-400 text-white px-6 py-3 rounded-full shadow-xl"
            : ""
        }`}
      >
        <span className="inline-block mr-2">{msg.icon}</span>
        {msg.text}
      </motion.div>
    </motion.div>
  );
}