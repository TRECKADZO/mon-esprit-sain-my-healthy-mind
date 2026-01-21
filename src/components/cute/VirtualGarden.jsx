import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Sprout, Flower2, Trees, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

const translations = {
  fr: {
    title: "Votre Jardin du Bien-être",
    subtitle: "Votre jardin grandit avec vos progrès",
    stage0: "Graine plantée 🌱",
    stage1: "Pousse qui grandit 🌿",
    stage2: "Belle plante 🪴",
    stage3: "Fleur épanouie 🌸",
    stage4: "Arbre majestueux 🌳",
    progress: "Progrès"
  },
  en: {
    title: "Your Wellness Garden",
    subtitle: "Your garden grows with your progress",
    stage0: "Seed planted 🌱",
    stage1: "Growing sprout 🌿",
    stage2: "Beautiful plant 🪴",
    stage3: "Blooming flower 🌸",
    stage4: "Majestic tree 🌳",
    progress: "Progress"
  }
};

const gardenStages = [
  { emoji: "🌱", component: Sprout, color: "from-green-200 to-green-300", minPoints: 0 },
  { emoji: "🌿", component: Sprout, color: "from-green-300 to-green-400", minPoints: 50 },
  { emoji: "🪴", component: Flower2, color: "from-green-400 to-emerald-400", minPoints: 150 },
  { emoji: "🌸", component: Flower2, color: "from-pink-400 to-purple-400", minPoints: 300 },
  { emoji: "🌳", component: Trees, color: "from-emerald-500 to-green-600", minPoints: 500 }
];

export default function VirtualGarden({ language = "fr" }) {
  const t = translations[language];

  const { data: progress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: () => base44.entities.UserProgress.list(),
    initialData: [],
  });

  const totalPoints = progress[0]?.total_points || 0;
  
  const currentStage = [...gardenStages].reverse().find(stage => totalPoints >= stage.minPoints) || gardenStages[0];
  const stageIndex = gardenStages.indexOf(currentStage);
  const nextStage = gardenStages[stageIndex + 1];
  const progressToNext = nextStage 
    ? ((totalPoints - currentStage.minPoints) / (nextStage.minPoints - currentStage.minPoints)) * 100
    : 100;

  // Generate background elements
  const [butterflies] = useState(() => 
    Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5
    }))
  );

  return (
    <Card className="p-6 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 border-2 border-green-200/30 shadow-xl overflow-hidden relative">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating butterflies */}
        {butterflies.map((butterfly) => (
          <motion.div
            key={butterfly.id}
            className="absolute text-2xl"
            initial={{ x: `${butterfly.x}%`, y: `${butterfly.y}%` }}
            animate={{
              x: [`${butterfly.x}%`, `${(butterfly.x + 30) % 100}%`, `${butterfly.x}%`],
              y: [`${butterfly.y}%`, `${(butterfly.y - 20) % 100}%`, `${butterfly.y}%`]
            }}
            transition={{
              duration: 10 + Math.random() * 5,
              delay: butterfly.delay,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            🦋
          </motion.div>
        ))}

        {/* Sparkles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ 
              x: `${Math.random() * 100}%`,
              y: `${Math.random() * 100}%`,
              opacity: 0
            }}
            animate={{
              opacity: [0, 0.6, 0],
              scale: [0, 1, 0]
            }}
            transition={{
              duration: 3,
              delay: i * 0.5,
              repeat: Infinity
            }}
          >
            <Sparkles className="w-4 h-4 text-yellow-400" />
          </motion.div>
        ))}
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-1">{t.title}</h3>
          <p className="text-sm text-gray-600">{t.subtitle}</p>
        </div>

        {/* Garden display */}
        <div className="flex justify-center mb-6">
          <motion.div
            className={`relative w-48 h-48 rounded-full bg-gradient-to-br ${currentStage.color} flex items-center justify-center shadow-2xl`}
            animate={{
              scale: [1, 1.05, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {/* Glow effect */}
            <motion.div
              className={`absolute inset-0 rounded-full bg-gradient-to-br ${currentStage.color} blur-2xl opacity-50`}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{
                duration: 3,
                repeat: Infinity
              }}
            />

            {/* Main plant */}
            <motion.div
              className="relative z-10 text-8xl"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", duration: 1 }}
            >
              {currentStage.emoji}
            </motion.div>

            {/* Particles around plant */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-xl"
                animate={{
                  x: [0, Math.cos(i * 60 * Math.PI / 180) * 60],
                  y: [0, Math.sin(i * 60 * Math.PI / 180) * 60],
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0]
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.3,
                  repeat: Infinity,
                  repeatDelay: 3
                }}
              >
                ✨
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Stage info */}
        <div className="text-center mb-4">
          <p className="text-lg font-semibold text-gray-700">
            {t[`stage${stageIndex}`]}
          </p>
          <p className="text-sm text-gray-500">{totalPoints} points</p>
        </div>

        {/* Progress bar */}
        {nextStage && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-600">
              <span>{t.progress}</span>
              <span>{nextStage.emoji} à {nextStage.minPoints} pts</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${nextStage.color}`}
                initial={{ width: 0 }}
                animate={{ width: `${progressToNext}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        )}

        {/* Growth stages timeline */}
        <div className="flex justify-between mt-6 pt-4 border-t border-gray-200">
          {gardenStages.map((stage, index) => (
            <motion.div
              key={index}
              className={`text-3xl ${totalPoints >= stage.minPoints ? 'opacity-100 scale-110' : 'opacity-30'}`}
              whileHover={{ scale: 1.2 }}
              initial={{ scale: 0 }}
              animate={{ scale: totalPoints >= stage.minPoints ? 1.1 : 1 }}
              transition={{ delay: index * 0.1 }}
            >
              {stage.emoji}
            </motion.div>
          ))}
        </div>
      </div>
    </Card>
  );
}