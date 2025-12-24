import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

const translations = {
  fr: {
    title: "Session expirée",
    message: "Votre session va expirer dans",
    extend: "Prolonger",
    logout: "Déconnexion",
    seconds: "secondes"
  },
  en: {
    title: "Session Expired",
    message: "Your session will expire in",
    extend: "Extend",
    logout: "Logout",
    seconds: "seconds"
  }
};

export default function SessionTimeout({ language = "fr", timeoutMinutes = 30 }) {
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const t = translations[language];

  const TIMEOUT_MS = timeoutMinutes * 60 * 1000;
  const WARNING_MS = TIMEOUT_MS - 60000; // 1 min avant expiration

  useEffect(() => {
    const updateActivity = () => {
      setLastActivity(Date.now());
      setShowWarning(false);
    };

    // Track user activity
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, updateActivity);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, updateActivity);
      });
    };
  }, []);

  useEffect(() => {
    const checkSession = setInterval(() => {
      const elapsed = Date.now() - lastActivity;

      if (elapsed >= TIMEOUT_MS) {
        // Session expired
        base44.auth.logout();
      } else if (elapsed >= WARNING_MS && !showWarning) {
        // Show warning
        setShowWarning(true);
        setCountdown(60);
      }
    }, 1000);

    return () => clearInterval(checkSession);
  }, [lastActivity, showWarning]);

  useEffect(() => {
    if (showWarning) {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            base44.auth.logout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [showWarning]);

  const handleExtend = () => {
    setLastActivity(Date.now());
    setShowWarning(false);
    setCountdown(60);
  };

  return (
    <Dialog open={showWarning} onOpenChange={setShowWarning}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-500" />
            {t.title}
          </DialogTitle>
        </DialogHeader>
        <div className="text-center py-6">
          <p className="text-gray-600 mb-4">{t.message}</p>
          <div className="text-5xl font-bold text-orange-500 mb-2">{countdown}</div>
          <p className="text-sm text-gray-500">{t.seconds}</p>
        </div>
        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={() => base44.auth.logout()}>
            {t.logout}
          </Button>
          <Button onClick={handleExtend} className="bg-blue-600 hover:bg-blue-700">
            {t.extend}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}