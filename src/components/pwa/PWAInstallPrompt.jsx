import React, { useState, useEffect } from "react";
import { X, Share } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Ajouter l'application",
    description: "Installez Mon Esprit Sain pour un accès rapide.",
    install: "Installer",
    later: "Pas maintenant",
    iosStep1: "Appuyez sur",
    iosStep2: "puis « Sur l'écran d'accueil »",
    noPromptHint: "Ouvrez le menu ⋮ du navigateur puis « Ajouter à l'écran d'accueil »",
  },
  en: {
    title: "Add to Home Screen",
    description: "Install Healthy Mind for quick access.",
    install: "Install",
    later: "Not now",
    iosStep1: "Tap",
    iosStep2: "then \"Add to Home Screen\"",
    noPromptHint: "Open the browser ⋮ menu then \"Add to Home screen\"",
  }
};

export default function PWAInstallPrompt({ language = "fr" }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const t = translations[language];

  useEffect(() => {
    const isInStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(isInStandalone);
    if (isInStandalone) return;

    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(isIOSDevice);

    // Vérifier si déjà dismissé dans les dernières 72h
    const dismissed = localStorage.getItem('pwa-prompt-dismissed');
    if (dismissed) {
      const hoursSince = (Date.now() - new Date(dismissed).getTime()) / (1000 * 60 * 60);
      if (hoursSince <= 72) return;
    }

    let showTimer;

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      clearTimeout(showTimer);
      showTimer = setTimeout(() => setShowPrompt(true), 2000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Toujours afficher après 2.5s (pour iOS et navigateurs qui ne déclenchent pas beforeinstallprompt)
    showTimer = setTimeout(() => setShowPrompt(true), 2500);

    const handleAppInstalled = () => {
      setShowPrompt(false);
      setDeferredPrompt(null);
      localStorage.setItem('pwa-prompt-dismissed', new Date().toISOString());
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      clearTimeout(showTimer);
    };
  }, []);

  const handleInstall = async () => {
    if (isIOS || !deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setShowPrompt(false);
      localStorage.setItem('pwa-prompt-dismissed', new Date().toISOString());
    } catch (e) {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-prompt-dismissed', new Date().toISOString());
  };

  if (isStandalone || !showPrompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="pwa-prompt"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "tween", duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
        className="fixed bottom-0 left-0 right-0 z-[9999]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {/* Thin top border accent */}
        <div style={{ height: 2, background: '#005eb8' }} />

        <div
          style={{
            background: '#fff',
            borderTop: '1px solid #e5e7eb',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            boxShadow: '0 -4px 20px rgba(0,0,0,0.06)',
          }}
        >
          {/* App icon */}
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: '#005eb8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="white"/>
            </svg>
          </div>

          {/* Text */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {isIOS ? (
              <>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#111', margin: 0, lineHeight: 1.3 }}>{t.title}</p>
                <p style={{ fontSize: 11.5, color: '#6b7280', margin: '2px 0 0', lineHeight: 1.4 }}>
                  <Share style={{ display: 'inline', width: 11, height: 11, marginRight: 3, verticalAlign: 'middle' }} />
                  {t.iosStep1} <strong>⬆</strong> {t.iosStep2}
                </p>
              </>
            ) : deferredPrompt ? (
              <>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#111', margin: 0, lineHeight: 1.3 }}>{t.title}</p>
                <p style={{ fontSize: 11.5, color: '#6b7280', margin: '2px 0 0', lineHeight: 1.4 }}>{t.description}</p>
              </>
            ) : (
              <>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#111', margin: 0, lineHeight: 1.3 }}>{t.title}</p>
                <p style={{ fontSize: 11.5, color: '#6b7280', margin: '2px 0 0', lineHeight: 1.4 }}>{t.noPromptHint}</p>
              </>
            )}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {!isIOS && deferredPrompt && (
              <button
                onClick={handleInstall}
                style={{
                  background: '#005eb8',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  padding: '7px 14px',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  letterSpacing: 0.1,
                  whiteSpace: 'nowrap',
                }}
              >
                {t.install}
              </button>
            )}
            <button
              onClick={handleDismiss}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#9ca3af',
              }}
              aria-label="Fermer"
            >
              <X style={{ width: 16, height: 16 }} />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}