import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import ChatBotEnhanced from "../components/chatbot/ChatBotEnhanced";
import { motion } from "framer-motion";
import { Sparkles, Heart, Brain, Star } from "lucide-react";

export default function AIAssistant() {
  const [language, setLanguage] = useState("fr");
  const [floatingParticles] = useState(() => 
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 15 + Math.random() * 10,
      icon: [Sparkles, Heart, Brain, Star][Math.floor(Math.random() * 4)],
      size: 16 + Math.random() * 16,
      opacity: 0.1 + Math.random() * 0.2
    }))
  );

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Floating particles background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient background */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-gradient-to-br from-purple-50/30 via-pink-50/20 to-blue-50/30"
        />
        
        {/* Animated particles */}
        {floatingParticles.map((particle) => {
          const ParticleIcon = particle.icon;
          return (
            <motion.div
              key={particle.id}
              className="absolute"
              initial={{ 
                x: `${particle.x}vw`,
                y: `${particle.y}vh`,
                opacity: 0,
                scale: 0.5,
                rotate: 0
              }}
              animate={{
                x: [`${particle.x}vw`, `${(particle.x + 20) % 100}vw`, `${particle.x}vw`],
                y: [`${particle.y}vh`, `${(particle.y - 30) % 100}vh`, `${particle.y}vh`],
                opacity: [0, particle.opacity, 0],
                scale: [0.5, 1, 0.5],
                rotate: [0, 180, 360]
              }}
              transition={{
                duration: particle.duration,
                delay: particle.delay,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <ParticleIcon 
                size={particle.size} 
                className="text-purple-400/40"
              />
            </motion.div>
          );
        })}

        {/* Glowing orbs */}
        <motion.div
          className="absolute top-20 left-10 w-64 h-64 rounded-full bg-gradient-to-br from-purple-300/20 to-pink-300/20 blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-gradient-to-br from-blue-300/20 to-teal-300/20 blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 10,
            delay: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      {/* Main content with glass effect */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full h-full"
      >
        <ChatBotEnhanced isFullPage={true} language={language} />
      </motion.div>
    </div>
  );
}