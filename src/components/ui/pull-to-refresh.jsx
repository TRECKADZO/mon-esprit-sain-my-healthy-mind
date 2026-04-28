import React, { useState, useRef } from "react";
import { RefreshCw } from "lucide-react";

export function PullToRefresh({ onRefresh, children, className = "" }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const startY = useRef(0);
  const containerRef = useRef(null);
  const isPulling = useRef(false);

  const handleTouchStart = (e) => {
    const container = containerRef.current;
    if (container && container.scrollTop === 0) {
      startY.current = e.touches[0].clientY;
      isPulling.current = true;
    }
  };

  const handleTouchMove = (e) => {
    if (!isPulling.current) return;
    
    const container = containerRef.current;
    if (container && container.scrollTop === 0 && startY.current > 0) {
      const currentY = e.touches[0].clientY;
      const distance = currentY - startY.current;
      
      if (distance > 0 && distance < 100) {
        setPullDistance(distance);
        // Ne pas empêcher le scroll par défaut
      } else if (distance >= 100) {
        setPullDistance(100);
      }
    }
  };

  const handleTouchEnd = async () => {
    if (!isPulling.current) return;
    
    if (pullDistance > 60 && !isRefreshing) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } catch (error) {
        console.error("Refresh error:", error);
      } finally {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
        }, 500);
      }
    } else {
      setPullDistance(0);
    }
    
    startY.current = 0;
    isPulling.current = false;
  };

  return (
    <div 
      ref={containerRef}
      className={`relative ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ 
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        height: '100%'
      }}
    >
      {(pullDistance > 0 || isRefreshing) && (
        <div 
          className="fixed top-16 left-1/2 transform -translate-x-1/2 z-50 bg-white rounded-full p-2 shadow-lg transition-all"
          style={{ 
            opacity: Math.min(pullDistance / 60, 1),
            transform: `translateX(-50%) scale(${Math.min(pullDistance / 60, 1)})`
          }}
        >
          <RefreshCw 
            className={`w-5 h-5 text-blue-500 ${isRefreshing ? 'animate-spin' : ''}`} 
            style={{ 
              transform: isRefreshing ? 'none' : `rotate(${pullDistance * 3.6}deg)` 
            }}
          />
        </div>
      )}
      {children}
    </div>
  );
}