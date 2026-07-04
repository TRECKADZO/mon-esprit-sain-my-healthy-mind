/**
 * RGSSI 2025 - Mesures de sécurité implémentées
 * B7.1  : Gestion du cycle de vie des identités (timeout de session)
 * B7.5  : Gestion des informations d'authentification
 * B10.9 : Journalisation des événements de sécurité
 * B10.6 : Prévention de fuite de données (copier/coller données sensibles)
 * B14.2 : Déclaration des événements de sécurité
 * B16.4 : Protection de la vie privée et des DCP
 */

import { useEffect, useRef, useCallback } from "react";
import { base44 } from "@/api/base44Client";

// ─── B10.9 : Journalisation ────────────────────────────────────────────────
const _lastBackendLog = {};

export const SecurityLogger = {
  log(event, details = {}) {
    const entry = {
      timestamp: new Date().toISOString(),
      event,
      details,
      userAgent: navigator.userAgent,
      url: window.location.pathname,
    };
    // Store in sessionStorage (journal local, non-transmis en clair)
    try {
      const logs = JSON.parse(sessionStorage.getItem("rgssi_security_log") || "[]");
      logs.push(entry);
      // Limiter à 200 entrées (RGSSI B10.9)
      if (logs.length > 200) logs.shift();
      sessionStorage.setItem("rgssi_security_log", JSON.stringify(logs));
    } catch (_) {}
    if (import.meta.env.DEV) {
      console.info(`[RGSSI B10.9] ${event}`, details);
    }

    // Journalisation persistante côté serveur (RGSSI B10.9)
    const _now = Date.now();
    if (!_lastBackendLog[event] || _now - _lastBackendLog[event] > 5000) {
      _lastBackendLog[event] = _now;
      try {
        base44.functions.invoke('logSecurityEvent', {
          event_type: event,
          severity: event.includes('FAILED') || event.includes('ERROR') || event.includes('DETECTED') ? 'warning' : 'info',
          action: event,
          details: typeof details === 'string' ? details : JSON.stringify(details)
        }).catch(() => {});
      } catch (_) {}
    }
  },

  getLogs() {
    try {
      return JSON.parse(sessionStorage.getItem("rgssi_security_log") || "[]");
    } catch (_) {
      return [];
    }
  },

  clearLogs() {
    sessionStorage.removeItem("rgssi_security_log");
  }
};

// ─── B7.1 : Timeout de session (inactivité) ───────────────────────────────
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes (RGSSI B7.1)

export function useSessionTimeout(isAuthenticated) {
  const timerRef = useRef(null);

  const resetTimer = useCallback(() => {
    if (!isAuthenticated) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      SecurityLogger.log("SESSION_TIMEOUT", { reason: "inactivity_30min" });
      base44.auth.logout();
    }, SESSION_TIMEOUT_MS);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }));
    resetTimer();

    SecurityLogger.log("SESSION_START", { authenticated: true });

    return () => {
      clearTimeout(timerRef.current);
      events.forEach(e => window.removeEventListener(e, resetTimer));
    };
  }, [isAuthenticated, resetTimer]);
}

// ─── B10.6 : Prévention fuite de données (champs sensibles) ──────────────
export function useDataLeakPrevention() {
  useEffect(() => {
    const handleCopy = (e) => {
      const selection = window.getSelection()?.toString() || "";
      // Détecter si la sélection contient des patterns de données sensibles
      const sensitivePatterns = [
        /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, // carte bancaire
        /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,   // email
        /\b\d{3}[-.]?\d{2}[-.]?\d{4}\b/,                  // SSN-like
      ];
      const isSensitive = sensitivePatterns.some(p => p.test(selection));
      if (isSensitive && selection.length > 20) {
        SecurityLogger.log("DLP_COPY_DETECTED", {
          length: selection.length,
          pattern: "sensitive_data"
        });
      }
    };

    document.addEventListener("copy", handleCopy);
    return () => document.removeEventListener("copy", handleCopy);
  }, []);
}

// ─── B7.5 : Vérification robustesse mot de passe ──────────────────────────
export function validatePasswordStrength(password) {
  const checks = {
    length: password.length >= 12,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return {
    checks,
    score,
    level: score <= 2 ? "faible" : score <= 3 ? "moyen" : score <= 4 ? "fort" : "très fort",
    isValid: score >= 4 && checks.length,
    color: score <= 2 ? "red" : score <= 3 ? "orange" : score <= 4 ? "yellow" : "green",
  };
}

// ─── B14.2 : Déclaration d'événement de sécurité ─────────────────────────
export async function reportSecurityEvent(type, description, user) {
  SecurityLogger.log(`SECURITY_EVENT_${type}`, { description, userEmail: user?.email });
  // En production, ce serait transmis à l'ANSSI/CI-CERT via API sécurisée
  // Pour l'instant, on stocke localement avec marquage de déclaration
  try {
    const events = JSON.parse(localStorage.getItem("rgssi_declared_events") || "[]");
    events.push({
      id: crypto.randomUUID(),
      type,
      description,
      reportedAt: new Date().toISOString(),
      userEmail: user?.email,
      status: "declared"
    });
    localStorage.setItem("rgssi_declared_events", JSON.stringify(events));
  } catch (_) {}
}

// ─── B3.5 : Protection des terminaux utilisateurs ─────────────────────────
export function useEndpointProtection() {
  useEffect(() => {
    // Désactiver l'auto-complétion sur les formulaires sensibles
    const sensitiveInputs = document.querySelectorAll(
      'input[type="password"], input[name*="token"], input[name*="secret"]'
    );
    sensitiveInputs.forEach(input => {
      input.setAttribute("autocomplete", "off");
    });

    // Détecter DevTools ouverts (protection basique)
    const threshold = 160;
    const devToolsCheck = () => {
      if (
        window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold
      ) {
        SecurityLogger.log("DEVTOOLS_DETECTED", {});
      }
    };
    window.addEventListener("resize", devToolsCheck);
    return () => window.removeEventListener("resize", devToolsCheck);
  }, []);
}

export default SecurityLogger;