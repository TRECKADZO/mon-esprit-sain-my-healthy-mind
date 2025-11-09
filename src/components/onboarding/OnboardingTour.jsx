import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, ArrowRight, ArrowLeft, Sparkles, Brain, Calendar, Heart, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    welcome: "Bienvenue sur Mon Esprit Sain !",
    skip: "Passer",
    next: "Suivant",
    previous: "Précédent",
    finish: "Commencer",
    step: "Étape",
    of: "sur",
    steps: [
      {
        title: "Tableau de bord personnalisé",
        description: "Suivez votre bien-être mental avec des graphiques et statistiques en temps réel. Visualisez votre progression au fil du temps.",
        icon: Heart,
        highlight: "dashboard"
      },
      {
        title: "Tests d'auto-évaluation",
        description: "Accédez à 9 tests validés scientifiquement (PHQ-9, GAD-7, DASS, etc.) pour évaluer votre état mental. Recevez des recommandations personnalisées.",
        icon: Brain,
        highlight: "assessments"
      },
      {
        title: "Recommandations IA intelligentes",
        description: "Notre IA analyse vos besoins et recommande les professionnels les plus adaptés à votre situation. Décrivez simplement ce qui vous amène.",
        icon: Sparkles,
        highlight: "therapy"
      },
      {
        title: "Prise de rendez-vous simplifiée",
        description: "Consultez les disponibilités en temps réel et réservez directement. Choisissez entre vidéo, téléphone, chat ou en personne.",
        icon: Calendar,
        highlight: "booking"
      },
      {
        title: "Tout est prêt !",
        description: "Commencez votre parcours vers un meilleur bien-être mental. Nous sommes là pour vous accompagner à chaque étape.",
        icon: CheckCircle,
        highlight: "finish"
      }
    ]
  },
  en: {
    welcome: "Welcome to My Healthy Mind!",
    skip: "Skip",
    next: "Next",
    previous: "Previous",
    finish: "Get Started",
    step: "Step",
    of: "of",
    steps: [
      {
        title: "Personalized Dashboard",
        description: "Track your mental well-being with real-time charts and statistics. Visualize your progress over time.",
        icon: Heart,
        highlight: "dashboard"
      },
      {
        title: "Self-Assessment Tests",
        description: "Access 9 scientifically validated tests (PHQ-9, GAD-7, DASS, etc.) to evaluate your mental state. Get personalized recommendations.",
        icon: Brain,
        highlight: "assessments"
      },
      {
        title: "Smart AI Recommendations",
        description: "Our AI analyzes your needs and recommends the most suitable professionals for your situation. Simply describe what brings you here.",
        icon: Sparkles,
        highlight: "therapy"
      },
      {
        title: "Simplified Appointment Booking",
        description: "View real-time availability and book directly. Choose between video, phone, chat, or in-person sessions.",
        icon: Calendar,
        highlight: "booking"
      },
      {
        title: "You're All Set!",
        description: "Start your journey toward better mental well-being. We're here to support you every step of the way.",
        icon: CheckCircle,
        highlight: "finish"
      }
    ]
  }
};

export default function OnboardingTour({ language, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [showTour, setShowTour] = useState(false);
  const navigate = useNavigate();

  const t = translations[language];
  const steps = t.steps;
  const currentStepData = steps[currentStep];
  const Icon = currentStepData.icon;

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const settings = await base44.entities.UserSettings.list();
        if (!settings || settings.length === 0 || !settings[0]?.onboarding_completed) {
          setShowTour(true);
        }
      } catch (error) {
        console.error("Error checking onboarding:", error);
      }
    };
    checkOnboarding();
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const handleFinish = async () => {
    try {
      const settings = await base44.entities.UserSettings.list();
      if (settings && settings[0]) {
        await base44.entities.UserSettings.update(settings[0].id, { 
          onboarding_completed: true 
        });
      } else {
        await base44.entities.UserSettings.create({ 
          onboarding_completed: true,
          language: language
        });
      }
      setShowTour(false);
      if (onComplete) onComplete();
    } catch (error) {
      console.error("Error completing onboarding:", error);
      setShowTour(false);
    }
  };

  if (!showTour) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="max-w-2xl w-full"
        >
          <Card className="border-none shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm opacity-90">
                      {t.step} {currentStep + 1} {t.of} {steps.length}
                    </p>
                    <div className="flex gap-1 mt-1">
                      {steps.map((_, index) => (
                        <div
                          key={index}
                          className={`h-1 rounded-full transition-all ${
                            index <= currentStep ? 'w-8 bg-white' : 'w-4 bg-white/30'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSkip}
                  className="text-white hover:bg-white/20"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <h2 className="text-3xl font-bold mb-2">{currentStepData.title}</h2>
            </div>

            <CardContent className="p-8">
              <div className="mb-8">
                <p className="text-lg text-gray-700 leading-relaxed">
                  {currentStepData.description}
                </p>
              </div>

              {currentStep === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-2xl"
                >
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-3xl font-bold text-blue-600 mb-1">9</div>
                      <div className="text-sm text-gray-600">Tests validés</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-purple-600 mb-1">50+</div>
                      <div className="text-sm text-gray-600">Professionnels</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-pink-600 mb-1">24/7</div>
                      <div className="text-sm text-gray-600">Disponible</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    <span className="font-semibold text-purple-900">Comment ça marche ?</span>
                  </div>
                  <ol className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-purple-600">1.</span>
                      <span>Décrivez votre situation en quelques phrases</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-purple-600">2.</span>
                      <span>L'IA analyse vos besoins et compare avec les profils</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-purple-600">3.</span>
                      <span>Recevez 3 recommandations personnalisées avec scores</span>
                    </li>
                  </ol>
                </motion.div>
              )}

              <div className="flex items-center justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className="px-6"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t.previous}
                </Button>

                <Button
                  onClick={handleNext}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white px-8"
                >
                  {currentStep === steps.length - 1 ? t.finish : t.next}
                  {currentStep < steps.length - 1 && <ArrowRight className="w-4 h-4 ml-2" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}