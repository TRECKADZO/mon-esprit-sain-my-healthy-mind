import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

const translations = {
  fr: {
    title: "Installer l'application",
    desc: "Accédez à Mon Esprit Sain directement depuis votre écran d'accueil.",
    install: "Installer",
    later: "Plus tard",
    // iOS manual
    iosTitle: "Ajouter à l'écran d'accueil",
    iosStep1: "Appuyez sur",
    iosStep2: "puis « Sur l'écran d'accueil »",
  },
  en: {
    title: "Install the app",
    desc: "Access Healthy Mind directly from your home screen.",
    install: "Install",
    later: "Later",
    iosTitle: "Add to Home Screen",
    iosStep1: "Tap",
    iosStep2: "then \"Add to Home Screen\"",
  }
};

const DISMISSED_KEY = "pwa_install_dismissed_at";
const SNOOZE_DAYS = 7;

function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
}

function isInStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export default function PWAInstallPromptBanner({ language = "fr" }) {
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [ios, setIos] = useState(false);
  const t = translations[language] || translations.fr;

  useEffect(() => {
    // Already installed → never show
    if (isInStandalone()) return;

    // Check snooze
    const dismissedAt = localStorage.getItem(DISMISSED_KEY);
    if (dismissedAt) {
      const diff = (Date.now() - parseInt(dismissedAt)) / (1000 * 60 * 60 * 24);
      if (diff < SNOOZE_DAYS) return;
    }

    const iosDevice = isIOS();
    setIos(iosDevice);

    if (iosDevice) {
      // iOS: show banner after 3s (no native prompt available)
      const timer = setTimeout(() => setShow(true), 3000);
      return () => clearTimeout(timer);
    }

    // Android/Desktop: listen for beforeinstallprompt
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show banner after 2s
      setTimeout(() => setShow(true), 2000);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const dismiss = () => {
    setShow(false);
    localStorage.setItem(DISMISSED_KEY, Date.now().toString());
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShow(false);
    } else {
      dismiss();
    }
    setDeferredPrompt(null);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-[999] p-4"
          style={{ paddingBottom: `calc(env(safe-area-inset-bottom, 0px) + 80px)` }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 max-w-md mx-auto">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{ios ? t.iosTitle : t.title}</p>
                    {!ios && <p className="text-xs text-gray-500 mt-0.5">{t.desc}</p>}
                  </div>
                  <button
                    onClick={dismiss}
                    className="ml-2 p-1 rounded-full hover:bg-gray-100 text-gray-400 flex-shrink-0"
                    aria-label="Fermer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {ios ? (
                  <p className="text-xs text-gray-600 mt-2">
                    {t.iosStep1} <span className="text-xl leading-none">⎙</span> {t.iosStep2}
                  </p>
                ) : (
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      onClick={handleInstall}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs h-8"
                    >
                      <Download className="w-3.5 h-3.5 mr-1" />
                      {t.install}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={dismiss}
                      className="text-xs h-8 px-3"
                    >
                      {t.later}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}