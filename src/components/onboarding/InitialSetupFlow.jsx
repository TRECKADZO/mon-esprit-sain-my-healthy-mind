import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Target, Heart, Brain } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    setupTitle: "Configuration initiale",
    setupSubtitle: "Personnalisez votre expérience en 3 étapes",
    step1: "Objectifs de bien-être",
    step1Desc: "Sélectionnez vos priorités",
    step2: "Préférences",
    step2Desc: "Vos paramètres personnels",
    step3: "Confirmation",
    step3Desc: "Tout est prêt !",
    goals: {
      anxiety: "Gérer l'anxiété",
      depression: "Gerer la dépression",
      stress: "Réduire le stress",
      sleep: "Améliorer le sommeil",
      relationships: "Améliorer les relations",
      selfCare: "Pratiquer l'auto-soin"
    },
    preferences: {
      moodReminders: "Rappels d'humeur quotidiens",
      wellnessTips: "Conseils de bien-être",
      assessmentReminders: "Rappels d'évaluation mensuelle"
    },
    next: "Suivant",
    prev: "Précédent",
    finish: "Terminer",
    completed: "Configuration terminée !"
  },
  en: {
    setupTitle: "Initial Setup",
    setupSubtitle: "Personalize your experience in 3 steps",
    step1: "Wellness Goals",
    step1Desc: "Select your priorities",
    step2: "Preferences",
    step2Desc: "Your personal settings",
    step3: "Confirmation",
    step3Desc: "All set!",
    goals: {
      anxiety: "Manage anxiety",
      depression: "Manage depression",
      stress: "Reduce stress",
      sleep: "Improve sleep",
      relationships: "Improve relationships",
      selfCare: "Practice self-care"
    },
    preferences: {
      moodReminders: "Daily mood reminders",
      wellnessTips: "Wellness tips",
      assessmentReminders: "Monthly assessment reminders"
    },
    next: "Next",
    prev: "Previous",
    finish: "Finish",
    completed: "Setup Complete!"
  }
};

export default function InitialSetupFlow({ language, onComplete }) {
  const [showSetup, setShowSetup] = useState(false);
  const [step, setStep] = useState(0);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [preferences, setPreferences] = useState({
    mood_reminders: true,
    wellness_tips: true,
    assessment_reminders: true
  });
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const t = translations[language];

  useEffect(() => {
    const checkSetup = async () => {
      try {
        const personalization = await base44.entities.UserPersonalization.list();
        const user = await base44.auth.me();
        
        if (!personalization || personalization.length === 0) {
          setDisplayName(user?.full_name || "");
          setShowSetup(true);
        }
      } catch (error) {
        console.error("Error checking setup:", error);
      }
    };
    checkSetup();
  }, []);

  const handleGoalToggle = (goal) => {
    setSelectedGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const handlePreferenceToggle = (key) => {
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleFinish = async () => {
    setIsLoading(true);
    try {
      // Save personalization
      const existing = await base44.entities.UserPersonalization.list();
      const setupData = {
        selected_goals: selectedGoals,
        notification_preferences: preferences,
        completed_at: new Date().toISOString()
      };

      if (existing && existing.length > 0) {
        await base44.entities.UserPersonalization.update(existing[0].id, setupData);
      } else {
        await base44.entities.UserPersonalization.create(setupData);
      }

      // Update user settings display name
      const settings = await base44.entities.UserSettings.list();
      if (displayName) {
        if (settings && settings.length > 0) {
          await base44.entities.UserSettings.update(settings[0].id, {
            display_name: displayName
          });
        } else {
          await base44.entities.UserSettings.create({
            display_name: displayName,
            language
          });
        }
      }

      setShowSetup(false);
      onComplete?.();
    } catch (error) {
      console.error("Error saving setup:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!showSetup) return null;

  const steps = [
    {
      title: t.step1,
      description: t.step1Desc,
      icon: Target
    },
    {
      title: t.step2,
      description: t.step2Desc,
      icon: Brain
    },
    {
      title: t.step3,
      description: t.step3Desc,
      icon: CheckCircle
    }
  ];

  const goalOptions = Object.entries(t.goals).map(([key, label]) => ({
    id: key,
    label
  }));

  return (
    <Dialog open={showSetup} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">
                {t.setupTitle}
              </h2>
              <p className="text-gray-600">{t.setupSubtitle}</p>
            </div>

            {/* Progress Steps */}
            <div className="flex gap-2 justify-center">
              {steps.map((s, index) => {
                const Icon = s.icon;
                return (
                  <motion.div
                    key={index}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg flex-1 cursor-pointer transition-all ${
                      index === step
                        ? 'bg-blue-100 ring-2 ring-blue-500'
                        : index < step
                        ? 'bg-green-100'
                        : 'bg-gray-100'
                    }`}
                    onClick={() => index <= step && setStep(index)}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-medium text-center">{s.title}</span>
                  </motion.div>
                );
              })}
            </div>

            {/* Step Content */}
            <div className="min-h-[300px] py-6">
              {step === 0 && (
                <div className="space-y-4">
                  <p className="text-gray-600 mb-4">{t.step1Desc}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {goalOptions.map(goal => (
                      <motion.button
                        key={goal.id}
                        onClick={() => handleGoalToggle(goal.id)}
                        whileHover={{ scale: 1.05 }}
                        className={`p-3 rounded-lg border-2 transition-all text-left ${
                          selectedGoals.includes(goal.id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedGoals.includes(goal.id)
                              ? 'bg-blue-500 border-blue-500'
                              : 'border-gray-300'
                          }`}>
                            {selectedGoals.includes(goal.id) && (
                              <CheckCircle className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <span className="font-medium">{goal.label}</span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'fr' ? 'Prénom' : 'First Name'}
                    </label>
                    <Input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={language === 'fr' ? 'Votre prénom' : 'Your name'}
                    />
                  </div>

                  <div className="space-y-3">
                    <p className="font-medium text-gray-900">{t.step2Desc}</p>
                    {Object.entries(t.preferences).map(([key, label]) => (
                      <label key={key} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={preferences[key.replace(/([A-Z])/g, '_$1').toLowerCase()]}
                          onChange={() => handlePreferenceToggle(key.replace(/([A-Z])/g, '_$1').toLowerCase())}
                          className="w-5 h-5 rounded"
                        />
                        <span className="text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex justify-center mb-6"
                  >
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900">{t.completed}</h3>
                  <p className="text-gray-600">
                    {language === 'fr'
                      ? 'Votre profil est prêt. Explorez nos outils pour commencer votre parcours de bien-être.'
                      : 'Your profile is ready. Explore our tools to start your wellness journey.'}
                  </p>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex justify-between gap-3 pt-4 border-t">
              <Button
                onClick={() => setStep(Math.max(0, step - 1))}
                variant="outline"
                disabled={step === 0}
              >
                {t.prev}
              </Button>
              <div className="flex-1" />
              <Button
                onClick={() => step === 2 ? handleFinish() : setStep(step + 1)}
                disabled={step === 0 && selectedGoals.length === 0 || isLoading}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
              >
                {step === 2 ? t.finish : t.next}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}