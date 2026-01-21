import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, X, Heart, ClipboardCheck, MessageCircle, Target, Sparkles, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSoundEffects } from "@/components/cute/SoundEffects";

const translations = {
  fr: {
    welcome: "Bienvenue sur Mon Esprit Sain ! 🎉",
    skip: "Passer",
    next: "Suivant",
    prev: "Précédent",
    finish: "C'est parti !",
    stepTips: {
      0: "💡 Conseil: Tracez votre humeur au même moment chaque jour pour créer une habitude",
      1: "💡 Conseil: Les auto-évaluations aident à mesurer vos progrès objectivement",
      2: "💡 Conseil: Trouver le bon thérapeute est crucial pour votre parcours",
      3: "💡 Conseil: Les objectifs SMART sont plus faciles à atteindre",
      4: "💡 Conseil: L'IA apprend de vos données pour vous offrir un soutien personnalisé"
    },
    steps: [
      {
        title: "Suivez votre humeur quotidienne",
        description: "Enregistrez vos émotions et identifiez les patterns qui influencent votre bien-être.",
        icon: Heart,
        color: "from-pink-400 to-red-500"
      },
      {
        title: "Auto-évaluations régulières",
        description: "Utilisez des tests validés scientifiquement pour mesurer votre santé mentale.",
        icon: ClipboardCheck,
        color: "from-blue-400 to-cyan-500"
      },
      {
        title: "Connectez-vous avec des spécialistes",
        description: "Trouvez et consultez des thérapeutes qualifiés près de chez vous.",
        icon: MessageCircle,
        color: "from-purple-400 to-pink-500"
      },
      {
        title: "Définissez vos objectifs",
        description: "Créez des objectifs personnalisés et suivez vos progrès vers un meilleur bien-être.",
        icon: Target,
        color: "from-yellow-400 to-orange-500"
      },
      {
        title: "Plans de traitement IA",
        description: "Recevez des recommandations personnalisées basées sur vos données et besoins.",
        icon: Sparkles,
        color: "from-indigo-400 to-purple-500"
      }
    ]
  },
  en: {
    welcome: "Welcome to My Healthy Mind! 🎉",
    skip: "Skip",
    next: "Next",
    prev: "Previous",
    finish: "Let's Go!",
    stepTips: {
      0: "💡 Tip: Track your mood at the same time each day to build a habit",
      1: "💡 Tip: Self-assessments help you measure progress objectively",
      2: "💡 Tip: Finding the right therapist is crucial for your journey",
      3: "💡 Tip: SMART goals are easier to achieve",
      4: "💡 Tip: AI learns from your data to provide personalized support"
    },
    steps: [
      {
        title: "Track your daily mood",
        description: "Record your emotions and identify patterns that influence your wellbeing.",
        icon: Heart,
        color: "from-pink-400 to-red-500"
      },
      {
        title: "Regular self-assessments",
        description: "Use scientifically validated tests to measure your mental health.",
        icon: ClipboardCheck,
        color: "from-blue-400 to-cyan-500"
      },
      {
        title: "Connect with specialists",
        description: "Find and consult qualified therapists near you.",
        icon: MessageCircle,
        color: "from-purple-400 to-pink-500"
      },
      {
        title: "Set your goals",
        description: "Create personalized goals and track your progress toward better wellbeing.",
        icon: Target,
        color: "from-yellow-400 to-orange-500"
      },
      {
        title: "AI treatment plans",
        description: "Receive personalized recommendations based on your data and needs.",
        icon: Sparkles,
        color: "from-indigo-400 to-purple-500"
      }
    ]
  }
};

export default function EnhancedOnboardingTour({ language }) {
  const [showTour, setShowTour] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [visitedSteps, setVisitedSteps] = useState(new Set());
  const queryClient = useQueryClient();
  const { play } = useSoundEffects();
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
      const settings = await base44.entities.UserSettings.list();
      
      if (settings && settings.length > 0) {
        await base44.entities.UserSettings.update(settings[0].id, { 
          onboarding_completed: true 
        });
      } else {
        await base44.entities.UserSettings.create({ 
          onboarding_completed: true,
          language: language 
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 500));
    },
    onSuccess: async () => {
      play('complete');
      setShowTour(false);
      await queryClient.invalidateQueries(['userSettings']);
    }
  });

  const handleNext = () => {
    play('pop');
    const newVisited = new Set(visitedSteps);
    newVisited.add(currentStep);
    setVisitedSteps(newVisited);
    
    if (currentStep < t.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    play('tap');
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    play('swoosh');
    completeTourMutation.mutate();
  };

  const handleFinish = () => {
    play('complete');
    completeTourMutation.mutate();
  };

  const handleStepClick = (stepIndex) => {
    if (stepIndex <= currentStep) {
      setCurrentStep(stepIndex);
      play('pop');
    }
  };

  if (!showTour) return null;

  const currentStepData = t.steps[currentStep];
  const Icon = currentStepData.icon;
  const progressPercent = ((currentStep + 1) / t.steps.length) * 100;

  return (
    <Dialog open={showTour} onOpenChange={() => {}} modal={true}>
      <DialogContent className="max-w-3xl pointer-events-auto overflow-hidden" hideClose>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Header avec fermeture */}
            <div className="flex items-center justify-between">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {currentStep === 0 ? t.welcome : currentStepData.title}
                </h2>
              </motion.div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleSkip}
                className="text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Barre de progression */}
            <motion.div className="space-y-2">
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <motion.div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="text-xs text-gray-500 text-right">
                {currentStep + 1} / {t.steps.length}
              </div>
            </motion.div>

            {/* Contenu principal */}
            <div className="py-8 min-h-[320px]">
              <div className="flex flex-col items-center text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className={`w-28 h-28 bg-gradient-to-br ${currentStepData.color} rounded-3xl flex items-center justify-center mb-8 shadow-2xl relative`}
                >
                  <Icon className="w-14 h-14 text-white" />
                  {visitedSteps.has(currentStep) && (
                    <motion.div
                      className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <Zap className="w-4 h-4 text-white" />
                    </motion.div>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="space-y-4"
                >
                  <h3 className="text-2xl font-bold text-gray-900">
                    {currentStepData.title}
                  </h3>
                  <p className="text-lg text-gray-600 max-w-md leading-relaxed">
                    {currentStepData.description}
                  </p>
                  
                  {/* Conseil contextuel */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-200"
                  >
                    {t.stepTips[currentStep]}
                  </motion.p>
                </motion.div>
              </div>
            </div>

            {/* Indicateurs d'étapes avec clic */}
            <div className="flex justify-center gap-1.5 mb-4">
              {t.steps.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleStepClick(index)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    index === currentStep
                      ? 'w-8 bg-blue-500 shadow-lg'
                      : index < currentStep
                      ? 'w-2.5 bg-green-500'
                      : 'w-2.5 bg-gray-300 hover:bg-gray-400'
                  }`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                />
              ))}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-4 border-t gap-3">
              <Button
                type="button"
                onClick={handlePrev}
                variant="outline"
                disabled={currentStep === 0}
                className="min-w-[100px] active:scale-95 transition-transform"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                {t.prev}
              </Button>

              <motion.div
                className="flex items-center gap-1 text-xs text-gray-500"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {visitedSteps.size > 0 && (
                  <span className="text-green-600 font-medium">
                    ✓ {visitedSteps.size} visité{visitedSteps.size > 1 ? 's' : ''}
                  </span>
                )}
              </motion.div>

              <Button
                type="button"
                onClick={handleNext}
                disabled={completeTourMutation.isPending}
                className="min-w-[100px] bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white active:scale-95 transition-transform"
              >
                {completeTourMutation.isPending 
                  ? 'Chargement...' 
                  : (currentStep === t.steps.length - 1 ? t.finish : t.next)}
                {currentStep < t.steps.length - 1 && !completeTourMutation.isPending && (
                  <ChevronRight className="w-4 h-4 ml-2" />
                )}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}