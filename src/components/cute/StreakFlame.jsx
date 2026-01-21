import React from "react";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";

export default function StreakFlame({ streak = 0, size = "md" }) {
  const sizes = {
    sm: { container: "w-12 h-12", icon: "w-6 h-6", text: "text-xs" },
    md: { container: "w-16 h-16", icon: "w-8 h-8", text: "text-sm" },
    lg: { container: "w-24 h-24", icon: "w-12 h-12", text: "text-lg" }
  };

  const getFlameColor = () => {
    if (streak >= 30) return "from-purple-500 via-pink-500 to-orange-500";
    if (streak >= 14) return "from-orange-500 via-red-500 to-pink-500";
    if (streak >= 7) return "from-yellow-500 via-orange-500 to-red-500";
    return "from-yellow-400 via-orange-400 to-red-400";
  };

  const getFlameIntensity = () => {
    if (streak >= 30) return 1.3;
    if (streak >= 14) return 1.2;
    if (streak >= 7) return 1.1;
    return 1;
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <motion.div
        className={`${sizes[size].container} rounded-full bg-gradient-to-br ${getFlameColor()} flex items-center justify-center shadow-lg relative`}
        animate={{
          scale: [1, getFlameIntensity(), 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        {/* Glow effect */}
        <motion.div
          className={`absolute inset-0 rounded-full bg-gradient-to-br ${getFlameColor()} blur-xl opacity-50`}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        {/* Flame icon */}
        <motion.div
          className="relative z-10"
          animate={{
            y: [0, -3, 0]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Flame className={`${sizes[size].icon} text-white`} />
        </motion.div>
      </motion.div>

      {/* Streak number */}
      <motion.div
        className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-white rounded-full px-3 py-1 shadow-md border-2 border-orange-200`}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
      >
        <span className={`${sizes[size].text} font-bold text-orange-600`}>
          {streak}
        </span>
      </motion.div>

      {/* Milestone badges */}
      {streak >= 7 && (
        <motion.div
          className="absolute -top-1 -right-1 bg-yellow-400 rounded-full w-6 h-6 flex items-center justify-center shadow-md"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring" }}
        >
          <span className="text-xs">⭐</span>
        </motion.div>
      )}
    </div>
  );
}