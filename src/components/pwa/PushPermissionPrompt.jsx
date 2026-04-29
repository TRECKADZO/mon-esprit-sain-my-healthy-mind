import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const translations = {
  fr: {
    title: "Activer les notifications",
    description: "Recevez des alertes pour vos messages et rendez-vous",
    enable: "Activer",
    later: "Plus tard"
  },
  en: {
    title: "Enable notifications",
    description: "Get alerts for your messages and appointments",
    enable: "Enable",
    later: "Later"
  }
};

export default function PushPermissionPrompt({ language = "fr" }) {
  const [show, setShow] = useState(false);
  const t = translations[language] || translations.fr;

  useEffect(() => {
    // Only show if supported and not yet decided
    if (!("Notification" in window) || !("serviceWorker" in navigator)) return;
    if (Notification.permission !== "default") return;

    // Check if dismissed recently (wait 3 days)
    const dismissed = localStorage.getItem("push-prompt-dismissed");
    if (dismissed) {
      const days = (Date.now() - new Date(dismissed).getTime()) / (1000 * 60 * 60 * 24);
      if (days < 3) return;
    }

    // Show after 8 seconds
    const timer = setTimeout(() => setShow(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  const handleEnable = async () => {
    setShow(false);
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        // Trigger subscription via WebPushManager logic
        const { default: subscribeFn } = await import("./WebPushManager");
        // Just request permission — WebPushToggle will handle full subscription
      }
    } catch (e) {
      console.warn("Push permission request failed:", e);
    }
  };

  const handleLater = () => {
    setShow(false);
    localStorage.setItem("push-prompt-dismissed", new Date().toISOString());
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className="fixed bottom-24 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 flex items-start gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm">{t.title}</p>
              <p className="text-xs text-gray-500 mt-0.5 mb-3">{t.description}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleLater} className="flex-1 text-xs h-8">
                  {t.later}
                </Button>
                <Button size="sm" onClick={handleEnable} className="flex-1 text-xs h-8 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                  <Bell className="w-3 h-3 mr-1" />
                  {t.enable}
                </Button>
              </div>
            </div>
            <button onClick={handleLater} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}