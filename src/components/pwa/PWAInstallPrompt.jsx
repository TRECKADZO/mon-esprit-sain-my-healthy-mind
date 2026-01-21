import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Download, Smartphone, Monitor, Share } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Installer Mon Esprit Sain",
    description: "Installez l'application pour un accès rapide et une meilleure expérience",
    install: "Installer",
    later: "Plus tard",
    iosInstructions: "Installation sur iOS",
    iosStep1: "1. Appuyez sur l'icône Partager",
    iosStep2: "2. Sélectionnez 'Sur l'écran d'accueil'",
    iosStep3: "3. Appuyez sur 'Ajouter'",
    features: {
      offline: "Accès hors ligne",
      notifications: "Notifications push",
      fast: "Chargement rapide",
      homeScreen: "Sur votre écran d'accueil"
    }
  },
  en: {
    title: "Install My Healthy Mind",
    description: "Install the app for quick access and better experience",
    install: "Install",
    later: "Later",
    iosInstructions: "iOS Installation",
    iosStep1: "1. Tap the Share icon",
    iosStep2: "2. Select 'Add to Home Screen'",
    iosStep3: "3. Tap 'Add'",
    features: {
      offline: "Offline access",
      notifications: "Push notifications",
      fast: "Fast loading",
      homeScreen: "On your home screen"
    }
  }
};

export default function PWAInstallPrompt({ language = "fr" }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);
  const t = translations[language];

  useEffect(() => {
    // Check if already installed
    const isInStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                          window.navigator.standalone === true;
    setIsStandalone(isInStandalone);

    // Detect iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(isIOSDevice);

    // Check if user dismissed before
    const dismissed = localStorage.getItem('pwa-prompt-dismissed');
    const dismissedDate = dismissed ? new Date(dismissed) : null;
    const daysSinceDismissed = dismissedDate 
      ? (Date.now() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24) 
      : 999;

    console.log('[PWA] Install prompt check:', {
      isStandalone: isInStandalone,
      daysSinceDismissed,
      isIOS: isIOSDevice,
      dismissed: dismissed
    });

    // Show prompt after 5 seconds if not installed and not dismissed in last day
    if (!isInStandalone && daysSinceDismissed > 1) {
      const timer = setTimeout(() => {
        console.log('[PWA] Showing install prompt');
        setShowPrompt(true);
      }, 5000);
      return () => clearTimeout(timer);
    } else {
      console.log('[PWA] Not showing prompt:', { isInStandalone, daysSinceDismissed });
    }

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      console.log('[PWA] beforeinstallprompt event fired');
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for app installed event
    window.addEventListener('appinstalled', () => {
      console.log('[PWA] PWA installed successfully');
      setShowPrompt(false);
      setDeferredPrompt(null);
      localStorage.removeItem('pwa-prompt-dismissed');
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (isIOS) {
      // Show iOS instructions
      setShowIOSInstructions(true);
      return;
    }

    if (!deferredPrompt) {
      console.log('[PWA] No deferred prompt available');
      // Fallback: show manual instructions
      setShowPrompt(true);
      return;
    }

    try {
      console.log('[PWA] Showing install prompt');
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      console.log(`[PWA] User response to install prompt: ${outcome}`);
      
      if (outcome === 'accepted') {
        console.log('[PWA] User accepted the install prompt');
      } else {
        console.log('[PWA] User dismissed the install prompt');
      }
      
      setDeferredPrompt(null);
      setShowPrompt(false);
    } catch (error) {
      console.error('[PWA] Error showing install prompt:', error);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setShowIOSInstructions(false);
    localStorage.setItem('pwa-prompt-dismissed', new Date().toISOString());
  };

  // Don't show if already installed
  if (isStandalone) {
    return null;
  }

  return (
    <>
      {/* iOS Instructions Modal */}
      <AnimatePresence>
        {showIOSInstructions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowIOSInstructions(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="border-none shadow-2xl">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center">
                        <Smartphone className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-bold text-gray-900 text-lg">
                        {t.iosInstructions}
                      </h3>
                    </div>
                    <button
                      onClick={() => setShowIOSInstructions(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <Share className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-700">{t.iosStep1}</p>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <Monitor className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-700">{t.iosStep2}</p>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <Download className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-700">{t.iosStep3}</p>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowIOSInstructions(false)}
                    className="w-full mt-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                  >
                    Compris
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Install Prompt */}
      <AnimatePresence>
        {showPrompt && !showIOSInstructions && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50"
          >
            <Card className="border-none shadow-2xl bg-gradient-to-br from-blue-50 to-purple-50">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center flex-shrink-0">
                    {isIOS ? (
                      <Smartphone className="w-6 h-6 text-white" />
                    ) : (
                      <Download className="w-6 h-6 text-white" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-gray-900 text-base md:text-lg">
                        {t.title}
                      </h3>
                      <button
                        onClick={handleDismiss}
                        className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4">
                      {t.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="flex items-center gap-2 text-xs text-gray-700">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                        {t.features.offline}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-700">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                        {t.features.notifications}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-700">
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                        {t.features.fast}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-700">
                        <div className="w-1.5 h-1.5 bg-pink-500 rounded-full" />
                        {t.features.homeScreen}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={handleDismiss}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        {t.later}
                      </Button>
                      <Button
                        onClick={handleInstall}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                        size="sm"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        {t.install}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}