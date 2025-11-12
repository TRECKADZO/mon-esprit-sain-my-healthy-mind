import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Download, Smartphone, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Installer Mon Esprit Sain",
    description: "Installez l'application pour un accès rapide et une meilleure expérience",
    install: "Installer",
    later: "Plus tard",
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

    // Show prompt after 30 seconds if not installed and not recently dismissed
    if (!isInStandalone && daysSinceDismissed > 7) {
      setTimeout(() => {
        setShowPrompt(true);
      }, 30000);
    }

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      if (daysSinceDismissed > 7) {
        setTimeout(() => {
          setShowPrompt(true);
        }, 30000);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for app installed event
    window.addEventListener('appinstalled', () => {
      console.log('PWA installed successfully');
      setShowPrompt(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      if (isIOS) {
        // Show iOS instructions
        alert(
          language === 'fr'
            ? "Pour installer:\n1. Appuyez sur l'icône Partager\n2. Sélectionnez 'Sur l'écran d'accueil'\n3. Appuyez sur 'Ajouter'"
            : "To install:\n1. Tap the Share icon\n2. Select 'Add to Home Screen'\n3. Tap 'Add'"
        );
      }
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    console.log(`User response to install prompt: ${outcome}`);
    
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-prompt-dismissed', new Date().toISOString());
  };

  // Don't show if already installed
  if (isStandalone) {
    return null;
  }

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:bottom-4 md:max-w-md z-50"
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
  );
}