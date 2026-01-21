import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Heart, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    welcome: "Bienvenue",
    subtitle: "Commençons votre parcours de bien-être",
    patient: "Je suis en quête de bien-être",
    specialist: "Je suis professionnel",
    getStarted: "Commencer",
    skip: "Passer",
    messages: {
      patient: "Explorez nos outils de suivi d'humeur, d'auto-évaluation et de connexion avec des thérapeutes.",
      specialist: "Gérez vos patients, consultations et trouvez des collaborations enrichissantes."
    }
  },
  en: {
    welcome: "Welcome",
    subtitle: "Let's start your wellness journey",
    patient: "I'm seeking wellness",
    specialist: "I'm a professional",
    getStarted: "Get Started",
    skip: "Skip",
    messages: {
      patient: "Explore our mood tracking, self-assessment and therapist connection tools.",
      specialist: "Manage your patients, consultations and find enriching collaborations."
    }
  }
};

export default function PersonalizedWelcome({ language, onComplete }) {
  const [showWelcome, setShowWelcome] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const t = translations[language];

  useEffect(() => {
    const checkWelcome = async () => {
      try {
        const settings = await base44.entities.UserSettings.list();
        if (!settings || settings.length === 0 || !settings[0].onboarding_completed) {
          setShowWelcome(true);
          
          // Check user profile type
          const user = await base44.auth.me();
          if (user?.profile_type) {
            setUserProfile(user.profile_type);
          }
        }
      } catch (error) {
        console.error("Error checking welcome:", error);
      }
    };
    checkWelcome();
  }, []);

  const handleComplete = async () => {
    try {
      const settings = await base44.entities.UserSettings.list();
      if (settings && settings.length > 0) {
        await base44.entities.UserSettings.update(settings[0].id, {
          onboarding_completed: true
        });
      } else {
        await base44.entities.UserSettings.create({
          onboarding_completed: true,
          language
        });
      }
      setShowWelcome(false);
      onComplete?.();
    } catch (error) {
      console.error("Error completing welcome:", error);
    }
  };

  if (!showWelcome) return null;

  return (
    <Dialog open={showWelcome} onOpenChange={() => {}}>
      <DialogContent className="max-w-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6"
        >
          {/* Close Button */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleComplete}
            className="absolute top-4 right-4"
          >
            <X className="w-5 h-5" />
          </Button>

          {/* Header with Animation */}
          <motion.div
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex justify-center gap-2 mb-4">
              <Heart className="w-8 h-8 text-pink-500 animate-bounce" />
              <Sparkles className="w-8 h-8 text-purple-500 animate-pulse" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {t.welcome}! 👋
            </h2>
            <p className="text-gray-600">{t.subtitle}</p>
          </motion.div>

          {/* Profile Options */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-3"
          >
            <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
              <h3 className="font-bold text-gray-900 mb-1">{t.patient}</h3>
              <p className="text-sm text-gray-600">{t.messages.patient}</p>
            </div>

            <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
              <h3 className="font-bold text-gray-900 mb-1">{t.specialist}</h3>
              <p className="text-sm text-gray-600">{t.messages.specialist}</p>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex gap-3 pt-4"
          >
            <Button
              onClick={handleComplete}
              variant="outline"
              className="flex-1"
            >
              {t.skip}
            </Button>
            <Button
              onClick={handleComplete}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
            >
              {t.getStarted}
            </Button>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}