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
    organization: "Je représente une entreprise",
    getStarted: "Commencer",
    skip: "Passer",
    messages: {
      patient: "Explorez nos outils de suivi d'humeur, d'auto-évaluation et de connexion avec des thérapeutes.",
      specialist: "Gérez vos patients, consultations et trouvez des collaborations enrichissantes.",
      organization: "Offrez le bien-être mental à vos employés avec notre solution B2B."
    }
  },
  en: {
    welcome: "Welcome",
    subtitle: "Let's start your wellness journey",
    patient: "I'm seeking wellness",
    specialist: "I'm a professional",
    organization: "I represent a company",
    getStarted: "Get Started",
    skip: "Skip",
    messages: {
      patient: "Explore our mood tracking, self-assessment and therapist connection tools.",
      specialist: "Manage your patients, consultations and find enriching collaborations.",
      organization: "Provide mental wellness to your employees with our B2B solution."
    }
  }
};

export default function PersonalizedWelcome({ language, onComplete }) {
  const [showWelcome, setShowWelcome] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const t = translations[language];

  useEffect(() => {
    const checkWelcome = async () => {
      try {
        const user = await base44.auth.me();
        const settings = await base44.entities.UserSettings.list();
        
        // Show welcome if: no settings, onboarding not completed, OR no profile_type selected
        const shouldShow = !settings || settings.length === 0 || !settings[0].onboarding_completed || !user?.profile_type;
        
        if (shouldShow) {
          setShowWelcome(true);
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

  const handleSelectProfile = async (type) => {
    setSelectedType(type);
    try {
      await base44.auth.updateMe({ 
        profile_type: type,
        profile_completed: false
      });
      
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
      
      // Redirect to appropriate setup page
      if (type === 'organization') {
        window.location.hash = '#/OrganizationSignup';
      } else if (type === 'patient') {
        window.location.hash = '#/PatientSignup';
      } else if (type === 'specialist') {
        window.location.hash = '#/SpecialistProfileSetup';
      }
    } catch (error) {
      console.error("Error selecting profile:", error);
    }
  };

  const handleSkip = async () => {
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
      console.error("Error skipping welcome:", error);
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
            onClick={handleSkip}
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
            <button
              type="button"
              onClick={() => handleSelectProfile('patient')}
              className="w-full p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200 hover:border-blue-400 transition-all text-left"
            >
              <h3 className="font-bold text-gray-900 mb-1">{t.patient}</h3>
              <p className="text-sm text-gray-600">{t.messages.patient}</p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectProfile('specialist')}
              className="w-full p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200 hover:border-purple-400 transition-all text-left"
            >
              <h3 className="font-bold text-gray-900 mb-1">{t.specialist}</h3>
              <p className="text-sm text-gray-600">{t.messages.specialist}</p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectProfile('organization')}
              className="w-full p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200 hover:border-green-400 transition-all text-left"
            >
              <h3 className="font-bold text-gray-900 mb-1">{t.organization}</h3>
              <p className="text-sm text-gray-600">{t.messages.organization}</p>
            </button>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex justify-center pt-4"
          >
            <Button
              onClick={handleSkip}
              variant="outline"
              className="w-full"
            >
              {t.skip}
            </Button>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}