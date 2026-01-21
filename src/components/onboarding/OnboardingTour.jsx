import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, X, Heart, ClipboardCheck, MessageCircle, Target, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    welcome: "Bienvenue sur Mon Esprit Sain ! 🎉",
    skip: "Passer",
    next: "Suivant",
    prev: "Précédent",
    finish: "Commencer",
    steps: [
      {
        title: "Suivez votre humeur quotidienne",
        description: "Enregistrez vos émotions et identifiez les patterns qui influencent votre bien-être.",
        icon: Heart
      },
      {
        title: "Auto-évaluations régulières",
        description: "Utilisez des tests validés scientifiquement pour mesurer votre santé mentale.",
        icon: ClipboardCheck
      },
      {
        title: "Connectez-vous avec des spécialistes",
        description: "Trouvez et consultez des thérapeutes qualifiés près de chez vous.",
        icon: MessageCircle
      },
      {
        title: "Définissez vos objectifs",
        description: "Créez des objectifs personnalisés et suivez vos progrès vers un meilleur bien-être.",
        icon: Target
      },
      {
        title: "Plans de traitement IA",
        description: "Recevez des recommandations personnalisées basées sur vos données et besoins.",
        icon: Sparkles
      }
    ]
  },
  en: {
    welcome: "Welcome to My Healthy Mind! 🎉",
    skip: "Skip",
    next: "Next",
    prev: "Previous",
    finish: "Get Started",
    steps: [
      {
        title: "Track your daily mood",
        description: "Record your emotions and identify patterns that influence your wellbeing.",
        icon: Heart
      },
      {
        title: "Regular self-assessments",
        description: "Use scientifically validated tests to measure your mental health.",
        icon: ClipboardCheck
      },
      {
        title: "Connect with specialists",
        description: "Find and consult qualified therapists near you.",
        icon: MessageCircle
      },
      {
        title: "Set your goals",
        description: "Create personalized goals and track your progress toward better wellbeing.",
        icon: Target
      },
      {
        title: "AI treatment plans",
        description: "Receive personalized recommendations based on your data and needs.",
        icon: Sparkles
      }
    ]
  }
};

export default function OnboardingTour({ language }) {
  const [showTour, setShowTour] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const t = translations[language];

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const settings = await base44.entities.UserSettings.list();
        if (!settings || settings.length === 0 || !settings[0].onboarding_completed) {
          setShowTour(true);
        }
      } catch (error) {
        console.error("Error checking onboarding:", error);
      }
    };
    checkOnboarding();
  }, []);

  const completeTourMutation = useMutation({
    mutationFn: async () => {
      console.log('Starting onboarding completion...');
      try {
        const settings = await base44.entities.UserSettings.list();
        console.log('Existing settings:', settings);
        
        if (settings && settings.length > 0) {
          console.log('Updating settings...');
          await base44.entities.UserSettings.update(settings[0].id, { 
            onboarding_completed: true 
          });
        } else {
          console.log('Creating new settings...');
          await base44.entities.UserSettings.create({ 
            onboarding_completed: true,
            language: language 
          });
        }
        console.log('Onboarding completed successfully!');
      } catch (error) {
        console.error('Error completing onboarding:', error);
        alert(`Erreur lors de la finalisation: ${error.message}`);
        throw error;
      }
    },
    onSuccess: () => {
      console.log('Mutation success, closing tour...');
      setShowTour(false);
      window.location.reload();
    },
    onError: (error) => {
      console.error('Mutation error:', error);
    }
  });

  const handleNext = () => {
    if (currentStep < t.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    completeTourMutation.mutate();
  };

  const handleFinish = () => {
    completeTourMutation.mutate();
  };

  if (!showTour) return null;

  const currentStepData = t.steps[currentStep];
  const Icon = currentStepData.icon;

  return (
    <Dialog open={showTour} onOpenChange={() => {}} modal={true}>
      <DialogContent className="max-w-2xl pointer-events-auto" hideClose onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                {currentStep === 0 ? t.welcome : currentStepData.title}
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleSkip();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="py-8">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl flex items-center justify-center mb-6 shadow-2xl">
                  <Icon className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {currentStepData.title}
                </h3>
                <p className="text-lg text-gray-600 max-w-md">
                  {currentStepData.description}
                </p>
              </div>
            </div>

            {/* Progress Indicators */}
            <div className="flex justify-center gap-2 mb-4">
              {t.steps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 rounded-full transition-all ${
                    index === currentStep
                      ? 'w-8 bg-blue-500'
                      : index < currentStep
                      ? 'w-2 bg-blue-300'
                      : 'w-2 bg-gray-300'
                  }`}
                />
              ))}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-4 border-t pointer-events-auto">
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handlePrev();
                }}
                variant="outline"
                disabled={currentStep === 0}
                className="min-w-[100px] active:scale-95 transition-transform cursor-pointer"
                style={{ pointerEvents: 'auto', touchAction: 'manipulation' }}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                {t.prev}
              </Button>

              <span className="text-sm text-gray-600">
                {currentStep + 1} / {t.steps.length}
              </span>

              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Button clicked! Step:', currentStep, 'Total:', t.steps.length);
                  handleNext();
                }}
                disabled={completeTourMutation.isPending}
                className="min-w-[100px] bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white active:scale-95 transition-transform cursor-pointer disabled:opacity-50"
                style={{ pointerEvents: 'auto', touchAction: 'manipulation' }}
              >
                {completeTourMutation.isPending ? 'Chargement...' : (currentStep === t.steps.length - 1 ? t.finish : t.next)}
                {currentStep < t.steps.length - 1 && !completeTourMutation.isPending && <ChevronRight className="w-4 h-4 ml-2" />}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}