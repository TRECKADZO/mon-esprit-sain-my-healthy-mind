import React from "react";
import { motion } from "framer-motion";

const expressions = {
  happy: "😊",
  excited: "🤗",
  proud: "🌟",
  sleepy: "😴",
  motivated: "💪",
  peaceful: "🧘",
  celebrating: "🎉",
  thinking: "🤔",
  loving: "💖"
};

export default function Mascot({ 
  expression = "happy", 
  message, 
  size = "md",
  bounce = true,
  float = true 
}) {
  const sizes = {
    sm: "w-12 h-12 text-2xl",
    md: "w-16 h-16 text-3xl",
    lg: "w-24 h-24 text-5xl",
    xl: "w-32 h-32 text-6xl"
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        className={`${sizes[size]} rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center shadow-lg`}
        animate={float ? {
          y: [0, -10, 0],
          rotate: [0, 5, -5, 0]
        } : {}}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        whileHover={bounce ? { scale: 1.1 } : {}}
        whileTap={bounce ? { scale: 0.95 } : {}}
      >
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ 
            type: "spring",
            stiffness: 200,
            damping: 10
          }}
        >
          {expressions[expression]}
        </motion.span>
      </motion.div>
      
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-2 rounded-2xl bg-white/90 backdrop-blur-md shadow-lg max-w-xs text-center"
        >
          <p className="text-sm font-medium text-gray-700">{message}</p>
        </motion.div>
      )}
    </div>
  );
}