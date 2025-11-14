import React, { useState, useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { RefreshCw } from "lucide-react";

export function PullToRefresh({ onRefresh, children, className = "" }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const containerRef = useRef(null);
  const y = useMotionValue(0);
  const rotate = useTransform(y, [0, 80], [0, 360]);
  const opacity = useTransform(y, [0, 80], [0, 1]);

  const handleDragEnd = async (event, info) => {
    if (info.offset.y > 80 && !isRefreshing) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.3}
        onDragEnd={handleDragEnd}
        style={{ y }}
        className="relative"
      >
        <motion.div
          style={{ opacity }}
          className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full py-4"
        >
          <motion.div style={{ rotate }}>
            <RefreshCw className={`w-6 h-6 text-blue-500 ${isRefreshing ? 'animate-spin' : ''}`} />
          </motion.div>
        </motion.div>
        {children}
      </motion.div>
    </div>
  );
}