/**
 * RGSSI 2025 B7.1 : Gestion du cycle de vie des sessions
 * Avertissement avant expiration de session pour UX fluide
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Clock, AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SecurityLogger from "@/lib/SecurityManager";

const WARNING_BEFORE_MS = 2 * 60 * 1000;  // Avertir 2 min avant
const TIMEOUT_MS = 30 * 60 * 1000;         // Timeout à 30 min (RGSSI B7.1)

export default function SessionTimeoutWarning({ isAuthenticated, language = "fr" }) {
  const [showWarning, setShowWarning] = useState(false);
  const [remaining, setRemaining] = useState(WARNING_BEFORE_MS);
  const timeoutRef = useRef(null);
  const warningRef = useRef(null);
  const countdownRef = useRef(null);
  const lastActivityRef = useRef(Date.now());

  const t = {
    fr: {
      title: "Session sur le point d'expirer",
      desc: (s) => `Votre session expirera dans ${s} secondes par mesure de sécurité (RGSSI B7.1).`,
      extend: "Prolonger la session",
      logout: "Se déconnecter",
    },
    en: {
      title: "Session about to expire",
      desc: (s) => `Your session will expire in ${s} seconds for security reasons (RGSSI B7.1).`,
      extend: "Extend session",
      logout: "Log out",
    }
  };
  const text = t[language] || t.fr;

  const resetTimers = useCallback(() => {
    if (!isAuthenticated) return;
    lastActivityRef.current = Date.now();
    setShowWarning(false);
    clearTimeout(timeoutRef.current);
    clearTimeout(warningRef.current);
    clearInterval(countdownRef.current);

    // Avertissement 2 min avant
    warningRef.current = setTimeout(() => {
      setShowWarning(true);
      setRemaining(WARNING_BEFORE_MS);
      countdownRef.current = setInterval(() => {
        setRemaining(prev => {
          if (prev <= 1000) {
            clearInterval(countdownRef.current);
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);
    }, TIMEOUT_MS - WARNING_BEFORE_MS);

    // Déconnexion réelle
    timeoutRef.current = setTimeout(() => {
      SecurityLogger.log("SESSION_EXPIRED", { reason: "30min_inactivity" });
      base44.auth.logout();
    }, TIMEOUT_MS);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach(e => window.addEventListener(e, resetTimers, { passive: true }));
    resetTimers();
    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimers));
      clearTimeout(timeoutRef.current);
      clearTimeout(warningRef.current);
      clearInterval(countdownRef.current);
    };
  }, [isAuthenticated, resetTimers]);

  if (!isAuthenticated) return null;

  return (
    <AnimatePresence>
      {showWarning && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="font-bold text-gray-900">{text.title}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> RGSSI 2025 — B7.1
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600">
              {text.desc(Math.ceil(remaining / 1000))}
            </p>

            {/* Barre countdown */}
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-orange-500 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${(remaining / WARNING_BEFORE_MS) * 100}%` }}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={resetTimers} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                {text.extend}
              </Button>
              <Button variant="outline" onClick={() => base44.auth.logout()} className="flex-1">
                {text.logout}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}