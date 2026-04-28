import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw } from "lucide-react";

const THRESHOLD = 65;
const MAX_PULL = 100;

export function PullToRefresh({ onRefresh, onBeforeLift, children, className = "" }) {
  const [phase, setPhase] = useState("idle");
  const [pullY, setPullY] = useState(0);
  const startY = useRef(null);
  const containerRef = useRef(null);
  const animFrameRef = useRef(null);

  const atTop = () => {
    const el = containerRef.current;
    return !el || el.scrollTop <= 0;
  };

  const handleTouchStart = useCallback((e) => {
    if (!atTop()) return;
    startY.current = e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (startY.current === null || phase === "refreshing") return;
    const delta = e.touches[0].clientY - startY.current;
    if (delta <= 0) {
      startY.current = null;
      setPullY(0);
      setPhase("idle");
      return;
    }
    const eased = Math.min(MAX_PULL, delta * 0.55);
    cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(() => {
      setPullY(eased);
      setPhase(eased >= THRESHOLD ? "ready" : "pulling");
    });
  }, [phase]);

  const handleTouchEnd = useCallback(async () => {
    if (phase === "ready") {
      setPhase("refreshing");
      setPullY(THRESHOLD);
      onBeforeLift?.();
      try {
        await onRefresh();
      } catch (err) {
        console.error("Pull-to-refresh error:", err);
      } finally {
        setPhase("idle");
        setPullY(0);
      }
    } else {
      setPhase("idle");
      setPullY(0);
    }
    startY.current = null;
  }, [phase, onRefresh, onBeforeLift]);

  const progress = Math.min(pullY / THRESHOLD, 1);
  const isRefreshing = phase === "refreshing";
  const showIndicator = phase !== "idle" || isRefreshing;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-y-auto overflow-x-hidden ${className}`}
      style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <AnimatePresence>
        {showIndicator && (
          <motion.div
            key="ptr-indicator"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{
              opacity: isRefreshing ? 1 : progress,
              scale: isRefreshing ? 1 : 0.7 + 0.3 * progress,
            }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.15 }}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-white rounded-full p-2.5 shadow-lg"
            style={{ pointerEvents: "none" }}
          >
            <RefreshCw
              className={`w-5 h-5 text-blue-500 ${isRefreshing ? "animate-spin" : ""}`}
              style={{
                transform: isRefreshing ? "none" : `rotate(${progress * 270}deg)`,
                transition: "transform 0.05s linear",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        style={{
          transform: phase !== "idle" ? `translateY(${Math.min(pullY, MAX_PULL * 0.6)}px)` : "translateY(0)",
          transition: phase === "idle" ? "transform 0.3s cubic-bezier(0.4,0,0.2,1)" : "none",
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default PullToRefresh;