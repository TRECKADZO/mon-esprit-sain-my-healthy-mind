import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    updateAvailable: "Mise à jour disponible",
    description: "Une nouvelle version de Mon Esprit Sain est disponible",
    update: "Mettre à jour",
    later: "Plus tard"
  },
  en: {
    updateAvailable: "Update available",
    description: "A new version of My Healthy Mind is available",
    update: "Update",
    later: "Later"
  }
};

export default function PWAUpdateNotification({ language = "fr" }) {
  const [showUpdate, setShowUpdate] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState(null);
  const t = translations[language];

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
                setShowUpdate(true);
              }
            });
          }
        });
      });

      // Listen for controller change
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      });
    }
  }, []);

  const handleUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      setShowUpdate(false);
    }
  };

  const handleDismiss = () => {
    setShowUpdate(false);
  };

  return (
    <AnimatePresence>
      {showUpdate && (
        <motion.div
          initial={{ opacity: 0, y: -100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -100 }}
          className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50"
        >
          <Card className="border-none shadow-2xl bg-gradient-to-r from-green-50 to-emerald-50 p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-white" />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-sm md:text-base">
                  {t.updateAvailable}
                </h3>
                <p className="text-xs md:text-sm text-gray-600">
                  {t.description}
                </p>
              </div>
              
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  onClick={handleDismiss}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  {t.later}
                </Button>
                <Button
                  onClick={handleUpdate}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs"
                  size="sm"
                >
                  {t.update}
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}