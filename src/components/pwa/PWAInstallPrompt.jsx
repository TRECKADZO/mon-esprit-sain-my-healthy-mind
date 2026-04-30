import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, ArrowDownToLine, Share } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Mon Esprit Sain",
    subtitle: "Ajouter à l'écran d'accueil",
    description: "Accédez rapidement à votre espace bien-être, même hors connexion.",
    install: "Ajouter",
    later: "Pas maintenant",
    iosStep1: "Appuyez sur",
    iosStep2: "puis « Sur l'écran d'accueil »",
  },
  en: {
    title: "My Healthy Mind",
    subtitle: "Add to Home Screen",
    description: "Quick access to your wellness space, even offline.",
    install: "Add",
    later: "Not now",
    iosStep1: "Tap",
    iosStep2: "then \"Add to Home Screen\"",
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

    const dismissed = localStorage.getItem('pwa-prompt-dismissed');
    const dismissedDate = dismissed ? new Date(dismissed) : null;
    const hoursSinceDismissed = dismissedDate
      ? (Date.now() - dismissedDate.getTime()) / (1000 * 60 * 60)
      : 9999;

    if (hoursSinceDismissed <= 24) return;

    let fallbackTimer;

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      clearTimeout(fallbackTimer);
      setTimeout(() => setShowPrompt(true), 3000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Fallback: show for all platforms after delay (iOS always, Android/Chrome if no event after 5s)
    fallbackTimer = setTimeout(() => setShowPrompt(true), isIOSDevice ? 4000 : 5000);

    const handleAppInstalled = () => {
      setShowPrompt(false);
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const handleInstall = async () => {
    if (isIOS) return; // iOS shows instructions inline

    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setShowPrompt(false);
    } catch (error) {
      console.error('[PWA] Install error:', error);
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
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 80 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed bottom-20 md:bottom-6 left-3 right-3 md:left-auto md:right-6 md:max-w-sm z-50"
      >
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Top accent line */}
          <div className="h-0.5 bg-gradient-to-r from-blue-500 to-teal-400" />

          <div className="p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-400 rounded-xl flex items-center justify-center shadow-sm">
                  <ArrowDownToLine className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 leading-tight">{t.title}</p>
                  <p className="text-xs text-blue-600 font-medium">{t.subtitle}</p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="w-7 h-7 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-500 mb-4 leading-relaxed">{t.description}</p>

            {/* iOS instructions */}
            {isIOS ? (
              <div className="bg-blue-50 rounded-lg p-3 mb-3 flex items-center gap-2">
                <Share className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <p className="text-xs text-blue-700">
                  {t.iosStep1} <span className="font-semibold">⬆</span> {t.iosStep2}
                </p>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleDismiss}
                  className="flex-1 py-2 px-3 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors rounded-lg hover:bg-gray-50 border border-gray-200"
                >
                  {t.later}
                </button>
                <button
                  onClick={handleInstall}
                  className="flex-1 py-2 px-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors rounded-lg shadow-sm"
                >
                  {t.install}
                </button>
              </div>
            )}

            {isIOS && (
              <button
                onClick={handleDismiss}
                className="w-full text-center text-xs text-gray-400 hover:text-gray-600 mt-2 py-1 transition-colors"
              >
                {t.later}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}