import React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Sparkles, Star, Heart, Award, Trophy, Crown, Zap, Target } from "lucide-react";

const badgeCharacters = {
  beginner: { emoji: "🌱", color: "from-green-400 to-emerald-500", glow: "shadow-green-400/50" },
  consistent: { emoji: "🔥", color: "from-orange-400 to-red-500", glow: "shadow-orange-400/50" },
  achiever: { emoji: "⭐", color: "from-yellow-400 to-orange-500", glow: "shadow-yellow-400/50" },
  master: { emoji: "👑", color: "from-purple-400 to-pink-500", glow: "shadow-purple-400/50" },
  champion: { emoji: "🏆", color: "from-blue-400 to-cyan-500", glow: "shadow-blue-400/50" },
  legend: { emoji: "💎", color: "from-pink-400 to-purple-600", glow: "shadow-pink-400/50" },
  warrior: { emoji: "⚔️", color: "from-red-500 to-pink-500", glow: "shadow-red-400/50" },
  wise: { emoji: "🦉", color: "from-indigo-400 to-purple-500", glow: "shadow-indigo-400/50" },
  zen: { emoji: "🧘", color: "from-teal-400 to-blue-500", glow: "shadow-teal-400/50" },
  star: { emoji: "🌟", color: "from-yellow-300 to-amber-500", glow: "shadow-yellow-300/50" }
};

export default function AnimatedBadge({ 
  type = "beginner", 
  title, 
  description,
  size = "md",
  earned = false,
  progress = 0,
  onClick 
}) {
  const badge = badgeCharacters[type] || badgeCharacters.beginner;
  
  const sizes = {
    sm: { container: "w-20 h-20", emoji: "text-3xl", card: "p-3" },
    md: { container: "w-28 h-28", emoji: "text-5xl", card: "p-4" },
    lg: { container: "w-36 h-36", emoji: "text-6xl", card: "p-6" }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="cursor-pointer"
    >
      <Card className={`${sizes[size].card} glass-card text-center relative overflow-hidden`}>
        {/* Shimmer effect for earned badges */}
        {earned && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            animate={{
              x: ["-100%", "200%"]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              repeatDelay: 5
            }}
          />
        )}

        {/* Badge icon */}
        <div className="flex justify-center mb-3">
          <motion.div
            className={`
              ${sizes[size].container} 
              rounded-3xl 
              bg-gradient-to-br ${badge.color}
              flex items-center justify-center
              shadow-2xl ${badge.glow}
              ${!earned && 'grayscale opacity-40'}
            `}
            animate={earned ? {
              scale: [1, 1.05, 1],
              rotate: [0, 5, -5, 0]
            } : {}}
            transition={{
              duration: 3,
              repeat: earned ? Infinity : 0,
              repeatDelay: 2
            }}
          >
            {/* Inner glow */}
            {earned && (
              <motion.div
                className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${badge.color} blur-xl opacity-50`}
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity
                }}
              />
            )}

            {/* Character emoji */}
            <motion.div
              className={`relative z-10 ${sizes[size].emoji}`}
              animate={earned ? {
                y: [0, -5, 0]
              } : {}}
              transition={{
                duration: 2,
                repeat: earned ? Infinity : 0
              }}
            >
              {badge.emoji}
            </motion.div>

            {/* Sparkles for earned badges */}
            {earned && (
              <>
                {[...Array(4)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute"
                    animate={{
                      x: [0, Math.cos(i * 90 * Math.PI / 180) * 30],
                      y: [0, Math.sin(i * 90 * Math.PI / 180) * 30],
                      opacity: [0, 1, 0],
                      scale: [0, 1, 0]
                    }}
                    transition={{
                      duration: 2,
                      delay: i * 0.2,
                      repeat: Infinity,
                      repeatDelay: 3
                    }}
                  >
                    <Sparkles className="w-4 h-4 text-white" />
                  </motion.div>
                ))}
              </>
            )}
          </motion.div>
        </div>

        {/* Badge info */}
        <h4 className={`font-bold mb-1 ${earned ? 'text-gray-900' : 'text-gray-400'}`}>
          {title}
        </h4>
        {description && (
          <p className={`text-xs ${earned ? 'text-gray-600' : 'text-gray-400'}`}>
            {description}
          </p>
        )}

        {/* Progress bar for unearned badges */}
        {!earned && progress > 0 && (
          <div className="mt-3">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${badge.color}`}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1 }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{progress}%</p>
          </div>
        )}

        {/* Earned indicator */}
        {earned && (
          <motion.div
            className="absolute top-2 right-2"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring" }}
          >
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white text-sm">✓</span>
            </div>
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
}