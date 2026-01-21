import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Sparkles, Heart, Star, Wind, Cloud, Smile } from "lucide-react";

export function FloatingParticles({ type = "default", count = 12, intensity = 0.3 }) {
  const particleTypes = {
    petals: [
      { icon: Heart, color: "text-pink-300", size: 16 },
      { icon: Heart, color: "text-rose-300", size: 14 },
    ],
    stars: [
      { icon: Star, color: "text-yellow-300", size: 16 },
      { icon: Sparkles, color: "text-amber-300", size: 18 },
    ],
    bubbles: [
      { icon: Cloud, color: "text-blue-200", size: 20 },
      { icon: Wind, color: "text-cyan-200", size: 16 },
    ],
    joy: [
      { icon: Smile, color: "text-purple-300", size: 18 },
      { icon: Heart, color: "text-purple-200", size: 14 },
      { icon: Sparkles, color: "text-purple-400", size: 16 },
    ]
  };

  const particles = useMemo(() => {
    const config = particleTypes[type] || particleTypes.default;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      ...config[i % config.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 15 + Math.random() * 10,
      opacity: intensity * (0.2 + Math.random() * 0.3),
    }));
  }, [type, count, intensity]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => {
        const Icon = particle.icon;
        return (
          <motion.div
            key={particle.id}
            className="absolute"
            initial={{ x: `${particle.x}vw`, y: `${particle.y}vh`, opacity: 0, scale: 0.5 }}
            animate={{
              x: [`${particle.x}vw`, `${(particle.x + 15) % 100}vw`],
              y: [`${particle.y}vh`, `${(particle.y - 40) % 100}vh`],
              opacity: [0, particle.opacity, 0],
              scale: [0.5, 1, 0.3],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Icon size={particle.size} className={`${particle.color} drop-shadow-sm`} />
          </motion.div>
        );
      })}
    </div>
  );
}