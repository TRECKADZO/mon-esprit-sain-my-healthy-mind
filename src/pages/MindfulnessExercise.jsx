import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Play, Pause, RotateCcw, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PageTransition } from "@/components/ui/page-transition";

const translations = {
  fr: {
    back: "Retour",
    start: "Commencer",
    pause: "Pause",
    resume: "Reprendre",
    restart: "Recommencer",
    complete: "Exercice terminé !",
    greatJob: "Excellent travail !",
    inhale: "Inspirez",
    hold: "Retenez",
    exhale: "Expirez",
    relax: "Détendez-vous",
    focus: "Concentrez-vous",
    observe: "Observez",
    breathe: "Respirez",
    feel: "Ressentez",
    minutes: "minutes",
    seconds: "secondes"
  },
  en: {
    back: "Back",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    restart: "Restart",
    complete: "Exercise Complete!",
    greatJob: "Great job!",
    inhale: "Inhale",
    hold: "Hold",
    exhale: "Exhale",
    relax: "Relax",
    focus: "Focus",
    observe: "Observe",
    breathe: "Breathe",
    feel: "Feel",
    minutes: "minutes",
    seconds: "seconds"
  }
};

const exercises = {
  "5-4-3-2-1": {
    title: { fr: "Technique 5-4-3-2-1", en: "5-4-3-2-1 Technique" },
    description: { fr: "Ancrage sensoriel pour réduire l'anxiété", en: "Sensory grounding to reduce anxiety" },
    duration: 3,
    color: "from-blue-500 to-cyan-500",
    steps: [
      { fr: "5 choses que vous voyez", en: "5 things you can see", duration: 30 },
      { fr: "4 choses que vous touchez", en: "4 things you can touch", duration: 30 },
      { fr: "3 choses que vous entendez", en: "3 things you can hear", duration: 30 },
      { fr: "2 choses que vous sentez", en: "2 things you can smell", duration: 30 },
      { fr: "1 chose que vous goûtez", en: "1 thing you can taste", duration: 30 }
    ]
  },
  "body-scan": {
    title: { fr: "Scan corporel", en: "Body Scan" },
    description: { fr: "Relaxation progressive de tout le corps", en: "Progressive relaxation of the whole body" },
    duration: 5,
    color: "from-purple-500 to-pink-500",
    steps: [
      { fr: "Détendez votre tête et votre cou", en: "Relax your head and neck", duration: 40 },
      { fr: "Relâchez vos épaules", en: "Release your shoulders", duration: 40 },
      { fr: "Détendez vos bras et vos mains", en: "Relax your arms and hands", duration: 40 },
      { fr: "Relâchez votre poitrine et votre dos", en: "Release your chest and back", duration: 40 },
      { fr: "Détendez votre abdomen", en: "Relax your abdomen", duration: 40 },
      { fr: "Relâchez vos jambes", en: "Release your legs", duration: 40 },
      { fr: "Détendez vos pieds", en: "Relax your feet", duration: 40 }
    ]
  },
  "mindfulness": {
    title: { fr: "Moment de pleine conscience", en: "Mindfulness Moment" },
    description: { fr: "Observation du moment présent", en: "Observing the present moment" },
    duration: 2,
    color: "from-green-500 to-emerald-500",
    steps: [
      { fr: "Fermez les yeux doucement", en: "Close your eyes gently", duration: 20 },
      { fr: "Observez votre respiration", en: "Observe your breathing", duration: 30 },
      { fr: "Notez vos pensées sans jugement", en: "Notice your thoughts without judgment", duration: 30 },
      { fr: "Revenez à votre respiration", en: "Return to your breath", duration: 20 }
    ]
  },
  "energy": {
    title: { fr: "Boost d'énergie", en: "Energy Boost" },
    description: { fr: "Respiration énergisante", en: "Energizing breathing" },
    duration: 2,
    color: "from-orange-500 to-red-500",
    steps: [
      { fr: "Respirez profondément par le nez", en: "Breathe deeply through your nose", duration: 20 },
      { fr: "Retenez votre souffle", en: "Hold your breath", duration: 10 },
      { fr: "Expirez vigoureusement par la bouche", en: "Exhale vigorously through your mouth", duration: 10 },
      { fr: "Répétez le cycle", en: "Repeat the cycle", duration: 40 }
    ]
  }
};

export default function MindfulnessExercise() {
  const [language, setLanguage] = useState("fr");
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const t = translations[language];

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Get exercise type from URL
  const urlParams = new URLSearchParams(window.location.search);
  const exerciseId = urlParams.get('type') || '5-4-3-2-1';
  const exercise = exercises[exerciseId] || exercises['5-4-3-2-1'];

  useEffect(() => {
    if (exercise.steps && exercise.steps[0]) {
      setTimeLeft(exercise.steps[0].duration);
    }
  }, [exercise]);

  useEffect(() => {
    let interval = null;

    if (isActive && !isPaused && !isComplete) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            // Move to next step
            if (currentStep < exercise.steps.length - 1) {
              setCurrentStep(prev => prev + 1);
              return exercise.steps[currentStep + 1].duration;
            } else {
              // Exercise complete
              setIsComplete(true);
              setIsActive(false);
              return 0;
            }
          }
          return time - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, isPaused, currentStep, exercise, isComplete]);

  const handleStart = () => {
    setIsActive(true);
    setIsPaused(false);
    setIsComplete(false);
    setCurrentStep(0);
    setTimeLeft(exercise.steps[0].duration);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleRestart = () => {
    setIsActive(false);
    setIsPaused(false);
    setIsComplete(false);
    setCurrentStep(0);
    setTimeLeft(exercise.steps[0].duration);
  };

  const progress = exercise.steps ? ((currentStep + 1) / exercise.steps.length) * 100 : 0;

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-purple-50 px-4 py-6 pb-28">
        <div className="max-w-2xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => window.history.back()}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>

          <Card className="border-none shadow-2xl overflow-hidden">
            <CardHeader className={`bg-gradient-to-br ${exercise.color} text-white p-6`}>
              <CardTitle className="text-2xl">{exercise.title[language]}</CardTitle>
              <p className="text-white/90 mt-2">{exercise.description[language]}</p>
              <div className="flex items-center gap-2 mt-3 text-white/80 text-sm">
                <span>{exercise.duration} {t.minutes}</span>
              </div>
            </CardHeader>

            <CardContent className="p-8">
              <AnimatePresence mode="wait">
                {!isActive && !isComplete && (
                  <motion.div
                    key="start"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="text-center py-12"
                  >
                    <Button
                      onClick={handleStart}
                      size="lg"
                      className={`bg-gradient-to-r ${exercise.color} text-white text-xl px-12 py-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all`}
                    >
                      <Play className="w-6 h-6 mr-3" />
                      {t.start}
                    </Button>
                  </motion.div>
                )}

                {isActive && !isComplete && exercise.steps && (
                  <motion.div
                    key="active"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-8"
                  >
                    <div className="text-center">
                      <motion.div
                        key={currentStep}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`w-40 h-40 mx-auto rounded-full bg-gradient-to-br ${exercise.color} flex items-center justify-center shadow-2xl mb-6`}
                      >
                        <span className="text-6xl font-bold text-white">{timeLeft}</span>
                      </motion.div>

                      <motion.h3
                        key={`step-${currentStep}`}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="text-3xl font-bold text-gray-900 mb-4"
                      >
                        {exercise.steps[currentStep][language]}
                      </motion.h3>

                      <div className="space-y-2 mb-6">
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Étape {currentStep + 1} / {exercise.steps.length}</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-3" />
                      </div>
                    </div>

                    <div className="flex gap-3 justify-center">
                      <Button
                        onClick={handlePause}
                        variant="outline"
                        size="lg"
                        className="px-8"
                      >
                        <Pause className="w-5 h-5 mr-2" />
                        {isPaused ? t.resume : t.pause}
                      </Button>
                      <Button
                        onClick={handleRestart}
                        variant="outline"
                        size="lg"
                        className="px-8"
                      >
                        <RotateCcw className="w-5 h-5 mr-2" />
                        {t.restart}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {isComplete && (
                  <motion.div
                    key="complete"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-12"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring" }}
                      className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-2xl mb-6"
                    >
                      <CheckCircle2 className="w-16 h-16 text-white" />
                    </motion.div>
                    <h3 className="text-3xl font-bold text-gray-900 mb-2">{t.complete}</h3>
                    <p className="text-gray-600 mb-8">{t.greatJob}</p>
                    <Button
                      onClick={handleRestart}
                      size="lg"
                      className={`bg-gradient-to-r ${exercise.color} text-white px-12 py-6 rounded-2xl`}
                    >
                      <RotateCcw className="w-5 h-5 mr-2" />
                      {t.restart}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}