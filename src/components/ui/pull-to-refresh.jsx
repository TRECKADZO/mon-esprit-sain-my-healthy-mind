import React, { useState, useRef, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";

const THRESHOLD = 72;

export function PullToRefresh({ onRefresh, children, className = "", onBeforeLift = null }) {
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const wrapperRef = useRef(null);
  const startYRef = useRef(null);
  const refreshingRef = useRef(false);

  const getScrollParent = useCallback(() => {
    let el = wrapperRef.current?.parentElement;
    while (el) {
      const { overflowY } = window.getComputedStyle(el);
      if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) {
        return el;
      }
      el = el.parentElement;
    }
    return document.documentElement;
  }, []);

  const getScrollTop = useCallback(() => {
    const p = getScrollParent();
    return p === document.documentElement ? (window.scrollY || document.documentElement.scrollTop) : p.scrollTop;
  }, [getScrollParent]);

  const onTouchStart = useCallback((e) => {
    if (refreshingRef.current) return;
    if (getScrollTop() > 4) return;
    startYRef.current = e.touches[0].clientY;
  }, [getScrollTop]);

  const onTouchMove = useCallback((e) => {
    if (startYRef.current === null || refreshingRef.current) return;
    if (getScrollTop() > 4) { startYRef.current = null; return; }
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta <= 0) { startYRef.current = null; return; }
    e.preventDefault();
    setPullY(Math.min(THRESHOLD + 20, delta * 0.45));
  }, [getScrollTop]);

  const onTouchEnd = useCallback(async () => {
    const py = pullY;
    startYRef.current = null;
    if (py >= THRESHOLD && !refreshingRef.current) {
      refreshingRef.current = true;
      setRefreshing(true);
      setPullY(THRESHOLD);
      onBeforeLift?.();
      try { await onRefresh(); } catch (e) { console.error(e); }
      refreshingRef.current = false;
      setRefreshing(false);
    }
    setPullY(0);
  }, [pullY, onRefresh, onBeforeLift]);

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

  const visible = pullY > 0 || refreshing;
  const progress = Math.min(pullY / THRESHOLD, 1);

  return (
    <div 
      ref={wrapperRef} 
      className={`relative ${className}`}
      role="region"
      aria-live="polite"
      aria-label={refreshing ? "Content refreshing" : "Pull to refresh"}
    >
      {/* Indicator only — never moves the content */}
      {visible && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-50"
          style={{ top: Math.min(pullY - 10, THRESHOLD - 10), pointerEvents: "none", opacity: progress }}
          aria-hidden="false"
        >
          <div className="bg-white rounded-full p-2 shadow-md border border-gray-100 select-none">
            <RefreshCw
              className={`w-5 h-5 text-blue-500 transition-transform ${refreshing ? "animate-spin" : ""}`}
              style={{ transform: refreshing ? "none" : `rotate(${progress * 270}deg)` }}
              aria-label={refreshing ? "Loading..." : "Pull down to refresh"}
            />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}

export default PullToRefresh;