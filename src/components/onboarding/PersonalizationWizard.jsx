import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle2, Plus, X } from "lucide-react";
import confetti from "canvas-confetti";

const translations = {
  fr: {
    welcome: "Personnalisons MonEspritSain pour toi !",
    howCanWeHelp: "Comment pouvons-nous t'aider ?",
    selectAll: "Sélectionne tout ce qui s'applique",
    noted: "C'est noté !",
    weWillHelp: "On va t'aider à :",
    continue: "Continuer",
    addCustom: "Ajouter un objectif personnalisé",
    customPlaceholder: "Décris ton objectif...",
    goals: [
      { id: "personality", emoji: "🪞", label: "Découvre ta personnalité" },
      { id: "stress", emoji: "🧘", label: "Réduire le stress et l'anxiété" },
      { id: "concentration", emoji: "🎯", label: "Améliore ta concentration" },
      { id: "trauma", emoji: "🩹", label: "Guérir les traumatismes passés" },
      { id: "behavior", emoji: "🔴", label: "Gérer les comportements toxiques" },
      { id: "loneliness", emoji: "🤝", label: "Surmonter la solitude" },
      { id: "thoughts", emoji: "🧠", label: "Apprends à stopper les pensées négatives" },
      { id: "procrastination", emoji: "⏳", label: "Vaincre la procrastination" },
      { id: "selfawareness", emoji: "🤔", label: "Comprendre pourquoi je ne me sens pas bien" },
      { id: "organization", emoji: "📒", label: "Être plus organisé(e) et discipliné(e)" },
      { id: "energy", emoji: "🚀", label: "Booster mon énergie et libérer mon potentiel" },
      { id: "sleep", emoji: "😴", label: "Améliorer la qualité de mon sommeil" },
      { id: "confidence", emoji: "💪", label: "Renforcer ma confiance en moi" },
      { id: "relationships", emoji: "❤️", label: "Améliorer mes relations" }
    ]
  },
  en: {
    welcome: "Let's personalize MonEspritSain for you!",
    howCanWeHelp: "How can we help you?",
    selectAll: "Select all that apply",
    noted: "Got it!",
    weWillHelp: "We'll help you:",
    continue: "Continue",
    addCustom: "Add a custom goal",
    customPlaceholder: "Describe your goal...",
    goals: [
      { id: "personality", emoji: "🪞", label: "Discover your personality" },
      { id: "stress", emoji: "🧘", label: "Reduce stress and anxiety" },
      { id: "concentration", emoji: "🎯", label: "Improve concentration" },
      { id: "trauma", emoji: "🩹", label: "Heal past traumas" },
      { id: "behavior", emoji: "🔴", label: "Manage toxic behaviors" },
      { id: "loneliness", emoji: "🤝", label: "Overcome loneliness" },
      { id: "thoughts", emoji: "🧠", label: "Stop negative thoughts" },
      { id: "procrastination", emoji: "⏳", label: "Beat procrastination" },
      { id: "selfawareness", emoji: "🤔", label: "Understand why I don't feel good" },
      { id: "organization", emoji: "📒", label: "Be more organized and disciplined" },
      { id: "energy", emoji: "🚀", label: "Boost energy and unlock potential" },
      { id: "sleep", emoji: "😴", label: "Improve sleep quality" },
      { id: "confidence", emoji: "💪", label: "Build self-confidence" },
      { id: "relationships", emoji: "❤️", label: "Improve relationships" }
    ]
  }
};

export default function PersonalizationWizard({ language = "fr", onComplete }) {
  const [step, setStep] = useState(1);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customGoal, setCustomGoal] = useState("");
  const t = translations[language];

  const toggleGoal = (goalId) => {
    if (selectedGoals.includes(goalId)) {
      setSelectedGoals(selectedGoals.filter(id => id !== goalId));
    } else {
      setSelectedGoals([...selectedGoals, goalId]);
    }
  };

  const addCustomGoal = () => {
    const trimmed = customGoal.trim();
    
    // Validation de sécurité
    if (!trimmed) return;
    if (trimmed.length > 200) {
      alert(language === 'fr' ? "Objectif trop long (max 200 caractères)" : "Goal too long (max 200 characters)");
      return;
    }
    
    const customGoals = selectedGoals.filter(id => id.startsWith('custom_'));
    if (customGoals.length >= 10) {
      alert(language === 'fr' ? "Maximum 10 objectifs personnalisés" : "Maximum 10 custom goals");
      return;
    }

    const customId = `custom_${Date.now()}`;
    setSelectedGoals([...selectedGoals, customId]);
    setCustomGoal("");
    setShowCustomInput(false);
  };

  const handleContinue = () => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (selectedGoals.length > 0) {
        setStep(3);
      }
    } else if (step === 3) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        if (onComplete) {
          onComplete(selectedGoals);
        }
      }, 500);
    }
  };

  const getSelectedGoalLabels = () => {
    return selectedGoals.map(id => {
      const goal = t.goals.find(g => g.id === id);
      return goal ? goal.label : null;
    }).filter(Boolean);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-blue-50 flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md w-full text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mx-auto mb-8 flex items-center justify-center"
            >
              <span className="text-5xl">✨</span>
            </motion.div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">
              {t.welcome}
            </h1>
            <Button
              onClick={() => setStep(2)}
              size="lg"
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white text-lg py-6 rounded-full shadow-xl hover:shadow-2xl transition-all"
            >
              {t.continue}
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="max-w-lg w-full"
          >
            <Button
              variant="ghost"
              onClick={() => setStep(1)}
              className="mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>

            <Card className="border-none shadow-2xl">
              <CardContent className="p-6 md:p-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                  {t.howCanWeHelp}
                </h2>
                <p className="text-gray-600 mb-6">{t.selectAll}</p>

                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                  {t.goals.map((goal) => (
                    <motion.button
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full p-4 rounded-2xl text-left transition-all flex items-center gap-3 ${
                        selectedGoals.includes(goal.id)
                          ? 'bg-blue-500 text-white shadow-lg'
                          : 'bg-blue-50 text-gray-900 hover:bg-blue-100'
                      }`}
                    >
                      <span className="text-3xl">{goal.emoji}</span>
                      <span className="font-semibold flex-1">{goal.label}</span>
                      {selectedGoals.includes(goal.id) && (
                        <CheckCircle2 className="w-6 h-6" />
                      )}
                    </motion.button>
                  ))}

                  {showCustomInput ? (
                    <div className="flex gap-2">
                      <Input
                        value={customGoal}
                        onChange={(e) => setCustomGoal(e.target.value)}
                        placeholder={t.customPlaceholder}
                        className="flex-1"
                        onKeyPress={(e) => e.key === 'Enter' && addCustomGoal()}
                      />
                      <Button onClick={addCustomGoal} size="icon" aria-label="Ajouter cet objectif">
                        <CheckCircle2 className="w-5 h-5" />
                      </Button>
                      <Button onClick={() => setShowCustomInput(false)} variant="ghost" size="icon" aria-label="Annuler">
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowCustomInput(true)}
                      className="w-full p-4 rounded-2xl text-left bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-3 text-gray-700 font-semibold"
                    >
                      <Plus className="w-6 h-6" />
                      <span>{t.addCustom}</span>
                    </button>
                  )}
                </div>

                <Button
                  onClick={handleContinue}
                  disabled={selectedGoals.length === 0}
                  className="w-full mt-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-lg py-6 rounded-full disabled:opacity-50"
                >
                  {t.continue}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-lg w-full"
          >
            <Button
              variant="ghost"
              onClick={() => setStep(2)}
              className="mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>

            <Card className="border-none shadow-2xl">
              <CardContent className="p-6 md:p-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="w-20 h-20 bg-green-500 rounded-full mx-auto mb-6 flex items-center justify-center"
                >
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </motion.div>

                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 text-center">
                  {t.noted}
                </h2>
                <p className="text-xl text-gray-700 mb-6 text-center font-semibold">
                  {t.weWillHelp}
                </p>

                <div className="space-y-3 mb-8">
                  {getSelectedGoalLabels().map((label, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-3 p-4 bg-green-50 rounded-xl"
                    >
                      <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-900 font-medium">{label}</p>
                    </motion.div>
                  ))}
                </div>

                <Button
                  onClick={handleContinue}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white text-lg py-6 rounded-full shadow-xl"
                >
                  {t.continue}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}