import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Lock, Play, BookOpen, Target, Heart, Brain, Activity, ClipboardCheck } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    completed: "Complété",
    locked: "Verrouillé",
    start: "Commencer",
    complete: "Terminer l'étape",
    yourResponse: "Vos notes ou réflexions",
    placeholder: "Notez vos réflexions, ce que vous avez appris, ou comment vous vous sentez...",
    step: "Étape",
    minutes: "min",
    stepTypes: {
      exercise: "Exercice",
      education: "Éducation",
      checkin: "Point de contrôle",
      reflection: "Réflexion",
      practice: "Pratique",
      assessment: "Évaluation"
    }
  },
  en: {
    completed: "Completed",
    locked: "Locked",
    start: "Start",
    complete: "Complete step",
    yourResponse: "Your notes or reflections",
    placeholder: "Note your reflections, what you learned, or how you feel...",
    step: "Step",
    minutes: "min",
    stepTypes: {
      exercise: "Exercise",
      education: "Education",
      checkin: "Check-in",
      reflection: "Reflection",
      practice: "Practice",
      assessment: "Assessment"
    }
  }
};

const stepIcons = {
  exercise: Activity,
  education: BookOpen,
  checkin: ClipboardCheck,
  reflection: Brain,
  practice: Target,
  assessment: Heart
};

const stepColors = {
  exercise: "bg-green-100 text-green-700 border-green-300",
  education: "bg-blue-100 text-blue-700 border-blue-300",
  checkin: "bg-purple-100 text-purple-700 border-purple-300",
  reflection: "bg-pink-100 text-pink-700 border-pink-300",
  practice: "bg-orange-100 text-orange-700 border-orange-300",
  assessment: "bg-red-100 text-red-700 border-red-300"
};

export default function PathwayStepCard({ step, index, isLocked, onComplete, language }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [userResponse, setUserResponse] = useState(step.user_response?.notes || "");
  const t = translations[language];
  const StepIcon = stepIcons[step.type] || Target;

  if (isLocked) {
    return (
      <Card className="border-2 border-gray-200 bg-gray-50 opacity-60">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <Lock className="w-6 h-6 text-gray-500" />
              </div>
              <div>
                <p className="font-bold text-gray-500">{t.step} {step.step_number}</p>
                <p className="text-sm text-gray-400">{step.title}</p>
              </div>
            </div>
            <Badge variant="outline" className="text-gray-500">
              {t.locked}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (step.is_completed) {
    return (
      <Card className="border-2 border-green-300 bg-green-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900">{t.step} {step.step_number}</p>
                <p className="text-sm text-gray-700">{step.title}</p>
              </div>
            </div>
            <Badge className="bg-green-500 text-white">
              {t.completed}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="border-2 border-purple-300 shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
                <StepIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-1">{t.step} {step.step_number}</p>
                <CardTitle className="text-xl">{step.title}</CardTitle>
              </div>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <Badge className={`${stepColors[step.type]} border`}>
                {t.stepTypes[step.type]}
              </Badge>
              {step.estimated_duration_minutes && (
                <Badge variant="outline" className="text-xs">
                  {step.estimated_duration_minutes} {t.minutes}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {!isExpanded ? (
            <div>
              <p className="text-gray-700 mb-4">{step.description}</p>
              <Button
                onClick={() => setIsExpanded(true)}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
              >
                <Play className="w-4 h-4 mr-2" />
                {t.start}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-gray-700">{step.description}</p>

              {/* Step Content */}
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                {step.content && typeof step.content === 'object' && (
                  <div className="space-y-3">
                    {Object.entries(step.content).map(([key, value]) => (
                      <div key={key}>
                        <p className="font-bold text-gray-900 capitalize mb-1">{key.replace(/_/g, ' ')}</p>
                        {Array.isArray(value) ? (
                          <ul className="list-disc list-inside space-y-1">
                            {value.map((item, idx) => (
                              <li key={idx} className="text-gray-700">{item}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-gray-700">{value}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* User Response */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.yourResponse}
                </label>
                <Textarea
                  value={userResponse}
                  onChange={(e) => setUserResponse(e.target.value)}
                  placeholder={t.placeholder}
                  className="min-h-[100px]"
                />
              </div>

              <Button
                onClick={() => onComplete({ notes: userResponse, completed_at: new Date().toISOString() })}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {t.complete}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}