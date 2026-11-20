import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, Eye, Hand, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { useSoundEffects } from "@/components/cute/SoundEffects";

const translations = {
  fr: {
    title: "Exercices rapides",
    subtitle: "Prenez 2-5 minutes",
    exercises: [
      {
        id: "5-4-3-2-1",
        icon: Eye,
        name: "Technique 5-4-3-2-1",
        description: "Ancrage sensoriel contre l'anxiété",
        duration: "3 min",
        color: "from-blue-500 to-cyan-500"
      },
      {
        id: "body-scan",
        icon: Hand,
        name: "Scan corporel",
        description: "Relaxation musculaire progressive",
        duration: "5 min",
        color: "from-purple-500 to-pink-500"
      },
      {
        id: "mindfulness",
        icon: Brain,
        name: "Moment de pleine conscience",
        description: "Observation sans jugement",
        duration: "2 min",
        color: "from-green-500 to-emerald-500"
      },
      {
        id: "energy",
        icon: Zap,
        name: "Boost d'énergie",
        description: "Respiration dynamisante",
        duration: "2 min",
        color: "from-orange-500 to-red-500"
      }
    ],
    start: "Commencer"
  },
  en: {
    title: "Quick Exercises",
    subtitle: "Take 2-5 minutes",
    exercises: [
      {
        id: "5-4-3-2-1",
        icon: Eye,
        name: "5-4-3-2-1 Technique",
        description: "Sensory grounding for anxiety",
        duration: "3 min",
        color: "from-blue-500 to-cyan-500"
      },
      {
        id: "body-scan",
        icon: Hand,
        name: "Body Scan",
        description: "Progressive muscle relaxation",
        duration: "5 min",
        color: "from-purple-500 to-pink-500"
      },
      {
        id: "mindfulness",
        icon: Brain,
        name: "Mindful Moment",
        description: "Non-judgmental observation",
        duration: "2 min",
        color: "from-green-500 to-emerald-500"
      },
      {
        id: "energy",
        icon: Zap,
        name: "Energy Boost",
        description: "Energizing breathing",
        duration: "2 min",
        color: "from-orange-500 to-red-500"
      }
    ],
    start: "Start"
  }
};

export default function QuickExercises({ language = "fr" }) {
  const t = translations[language];
  const { play } = useSoundEffects();

  const handleStartExercise = (exerciseId) => {
    play("tap");
    window.location.href = createPageUrl(`MindfulnessExercise?type=${exerciseId}`);
  };

  return (
    <Card className="border-none shadow-xl overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Brain className="w-5 h-5 text-indigo-500" />
          {t.title}
        </CardTitle>
        <p className="text-sm text-gray-600">{t.subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {t.exercises.map((exercise, index) => {
          const Icon = exercise.icon;
          return (
            <motion.div
              key={exercise.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-none shadow-md hover:shadow-lg transition-all cursor-pointer overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 bg-gradient-to-br ${exercise.color} rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-gray-900 mb-1">{exercise.name}</h3>
                      <p className="text-xs text-gray-600 line-clamp-1">{exercise.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs font-semibold text-gray-500">{exercise.duration}</span>
                      <Button
                        size="sm"
                        onClick={() => handleStartExercise(exercise.id)}
                        className={`h-7 text-xs bg-gradient-to-r ${exercise.color} text-white`}
                      >
                        {t.start}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}