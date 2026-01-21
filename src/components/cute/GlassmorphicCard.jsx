import React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

export default function GlassmorphicCard({ 
  children, 
  className = "",
  gradient = "from-white/60 to-white/40",
  hover = true,
  blur = "md",
  ...props 
}) {
  const blurLevels = {
    sm: "backdrop-blur-sm",
    md: "backdrop-blur-md",
    lg: "backdrop-blur-lg",
    xl: "backdrop-blur-xl"
  };

  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -5 } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Card 
        className={`
          bg-gradient-to-br ${gradient} 
          ${blurLevels[blur]}
          border border-white/20 
          shadow-xl shadow-purple-100/50
          ${className}
        `}
        {...props}
      >
        {children}
      </Card>
    </motion.div>
  );
}