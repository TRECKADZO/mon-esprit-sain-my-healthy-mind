import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw } from "lucide-react";

const THRESHOLD = 70;
const MAX_PULL = 110;

/**
 * PullToRefresh - Works by attaching touch listeners to the nearest
 * scrollable ancestor (or window) so it correctly detects the real scroll position.
 */
export function PullToRefresh({ onRefresh, onBeforeLift, children, className = "" }) {
  const [phase, setPhase] = useState("idle"); // idle | pulling | ready | refreshing
  const [pullY, setPullY] = useState(0);

  const wrapperRef = useRef(null);
  const startYRef = useRef(null);
  const phaseRef = useRef("idle");
  const animRef = useRef(null);

  // Keep phaseRef in sync so touch handlers (closures) always see current phase
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  // Find the nearest scrollable ancestor
  const getScrollParent = useCallback(() => {
    let el = wrapperRef.current?.parentElement;
    while (el) {
      const style = window.getComputedStyle(el);
      const overflow = style.overflowY;
      if ((overflow === "auto" || overflow === "scroll") && el.scrollHeight > el.clientHeight) {
        return el;
      }
      el = el.parentElement;
    }
    return window;
  }, []);

  const getScrollTop = useCallback(() => {
    const parent = getScrollParent();
    return parent === window ? window.scrollY : parent.scrollTop;
  }, [getScrollParent]);

  const onTouchStart = useCallback((e) => {
    if (phaseRef.current === "refreshing") return;
    if (getScrollTop() > 2) return; // only fire when truly at top
    startYRef.current = e.touches[0].clientY;
  }, [getScrollTop]);

  const onTouchMove = useCallback((e) => {
    if (startYRef.current === null || phaseRef.current === "refreshing") return;
    if (getScrollTop() > 2) {
      startYRef.current = null;
      setPullY(0);
      setPhase("idle");
      return;
    }
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta <= 0) {
      startYRef.current = null;
      setPullY(0);
      setPhase("idle");
      return;
    }
    // Prevent native scroll when pulling down
    e.preventDefault();
    const eased = Math.min(MAX_PULL, delta * 0.5);
    cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(() => {
      setPullY(eased);
      setPhase(eased >= THRESHOLD ? "ready" : "pulling");
    });
  }, [getScrollTop]);

  const onTouchEnd = useCallback(async () => {
    cancelAnimationFrame(animRef.current);
    const currentPhase = phaseRef.current;
    if (currentPhase === "ready") {
      setPhase("refreshing");
      phaseRef.current = "refreshing";
      setPullY(THRESHOLD);
      onBeforeLift?.();
      try {
        await onRefresh();
      } catch (err) {
        console.error("Pull-to-refresh error:", err);
      } finally {
        setPhase("idle");
        phaseRef.current = "idle";
        setPullY(0);
      }
    } else {
      setPhase("idle");
      phaseRef.current = "idle";
      setPullY(0);
    }
    startYRef.current = null;
  }, [onRefresh, onBeforeLift]);

  // Attach listeners to the wrapper element with passive:false so we can preventDefault
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [onTouchStart, onTouchMove, onTouchEnd]);

  const progress = Math.min(pullY / THRESHOLD, 1);
  const isRefreshing = phase === "refreshing";
  const showIndicator = phase !== "idle";

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {/* Pull indicator */}
      <AnimatePresence>
        {showIndicator && (
          <motion.div
            key="ptr"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: isRefreshing ? 1 : progress, y: isRefreshing ? 0 : -20 + pullY * 0.4 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.15 }}
            className="absolute top-0 left-1/2 -translate-x-1/2 z-50 mt-2"
            style={{ pointerEvents: "none" }}
          >
            <div className="bg-white rounded-full p-2.5 shadow-lg border border-gray-100">
              <RefreshCw
                className={`w-5 h-5 text-blue-500 ${isRefreshing ? "animate-spin" : ""}`}
                style={{
                  transform: isRefreshing ? "none" : `rotate(${progress * 270}deg)`,
                  transition: "transform 0.05s linear",
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content — pushed down while pulling */}
      <div
        style={{
          transform: phase !== "idle" ? `translateY(${Math.min(pullY * 0.55, MAX_PULL * 0.55)}px)` : "translateY(0)",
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