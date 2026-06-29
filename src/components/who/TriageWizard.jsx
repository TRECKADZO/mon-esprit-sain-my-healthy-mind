import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { base44 } from "@/api/base44Client";
import { TRIAGE_QUESTIONS, computeTriage } from "@/lib/whoPrograms";
import { Shield, AlertTriangle, ArrowRight, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const SAFETY_QUESTION = {
  text_fr: "Au cours des 2 dernières semaines, avez-vous eu des pensées de vous faire du mal ou de vous suicider ?",
  text_en: "Over the last 2 weeks, have you had thoughts of harming yourself or suicide?",
  options_fr: ["Non, jamais", "Parfois", "Oui, souvent"],
  options_en: ["No, never", "Sometimes", "Yes, often"]
};

export default function TriageWizard({ language = "fr", onComplete }) {
  const [step, setStep] = useState(0); // 0 = intro, 1-4 = PHQ-4, 5 = safety, 6 = result
  const [answers, setAnswers] = useState([]);
  const [safetyAnswer, setSafetyAnswer] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);

  const totalSteps = TRIAGE_QUESTIONS.length + 2; // intro + 4 questions + safety + result
  const isRisk = safetyAnswer !== null && safetyAnswer > 0;

  const handleAnswer = async (value) => {
    if (step === 0) {
      setStep(1);
      return;
    }

    const questionIndex = step - 1;
    if (questionIndex < TRIAGE_QUESTIONS.length) {
      const newAnswers = [...answers, value];
      setAnswers(newAnswers);
      if (newAnswers.length === TRIAGE_QUESTIONS.length) {
        setStep(TRIAGE_QUESTIONS.length + 1); // go to safety question
      } else {
        setStep(step + 1);
      }
    } else {
      // Safety question
      setSafetyAnswer(value);
      const triageResult = computeTriage(answers);
      const riskFlag = value > 0;

      setIsLoading(true);
      try {
        const user = await base44.auth.me();
        const saved = await base44.entities.TriageAssessment.create({
          user_email: user.email,
          phq4_q1: answers[0],
          phq4_q2: answers[1],
          phq4_q3: answers[2],
          phq4_q4: answers[3],
          total_score: triageResult.total_score,
          depression_subscale: triageResult.depression_subscale,
          anxiety_subscale: triageResult.anxiety_subscale,
          severity: triageResult.severity,
          recommended_program: riskFlag ? "professional_referral" : triageResult.recommended_program,
          risk_flag: riskFlag,
          risk_response: SAFETY_QUESTION[`options_${language}`][value],
          assessed_at: new Date().toISOString()
        });
        setResult({ ...triageResult, risk_flag: riskFlag, id: saved.id });
      } catch (e) {
        console.error(e);
        setResult(computeTriage(answers));
      }
      setIsLoading(false);
      setStep(TRIAGE_QUESTIONS.length + 2);
    }
  };

  const getSeverityLabel = (severity) => {
    const labels = {
      fr: { minimal: "Minimal", mild: "Léger", moderate: "Modéré", severe: "Sévère" },
      en: { minimal: "Minimal", mild: "Mild", moderate: "Moderate", severe: "Severe" }
    };
    return labels[language][severity] || severity;
  };

  const getSeverityColor = (severity) => ({
    minimal: "text-green-600 bg-green-50",
    mild: "text-yellow-600 bg-yellow-50",
    moderate: "text-orange-600 bg-orange-50",
    severe: "text-red-600 bg-red-50"
  }[severity] || "text-gray-600 bg-gray-50");

  const getRecommendationText = (rec) => {
    const texts = {
      fr: {
        step_by_step: { title: "Step-by-Step", desc: "Programme OMS pour la dépression — 5 sessions guidées" },
        doing_what_matters: { title: "Faire ce qui compte", desc: "Programme OMS pour le stress — 5 sessions guidées" },
        both: { title: "Les deux programmes", desc: "Vous bénéficieriez des deux approches. Commencez par celui qui vous parle le plus." },
        professional_referral: { title: "Soutien professionnel recommandé", desc: "Votre niveau de détresse suggère qu'un accompagnement professionnel serait bénéfique." },
        none: { title: "Vous allez bien", desc: "Vos scores sont dans la norme. Vous pouvez explorer nos ressources préventives." }
      },
      en: {
        step_by_step: { title: "Step-by-Step", desc: "WHO programme for depression — 5 guided sessions" },
        doing_what_matters: { title: "Doing What Matters", desc: "WHO programme for stress — 5 guided sessions" },
        both: { title: "Both programmes", desc: "You would benefit from both approaches. Start with the one that resonates most." },
        professional_referral: { title: "Professional support recommended", desc: "Your level of distress suggests that professional support would be beneficial." },
        none: { title: "You're doing well", desc: "Your scores are within normal range. You can explore our preventive resources." }
      }
    };
    return texts[language][rec] || texts[language].none;
  };

  // Intro
  if (step === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            {language === "fr" ? "Évaluation rapide" : "Quick Assessment"}
          </h2>
          <p className="text-gray-600 max-w-sm mx-auto">
            {language === "fr"
              ? "4 questions pour mieux comprendre comment vous vous sentez et vous orienter vers le programme le plus adapté."
              : "4 questions to better understand how you're feeling and guide you toward the most suitable program."}
          </p>
          <p className="text-xs text-gray-400">
            {language === "fr" ? "⏱ 2 minutes · Confidentiel · Basé sur le PHQ-4 (OMS)" : "⏱ 2 minutes · Confidential · Based on PHQ-4 (WHO)"}
          </p>
        </div>
        <Button onClick={() => handleAnswer(null)} className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white">
          {language === "fr" ? "Commencer l'évaluation" : "Start assessment"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    );
  }

  // PHQ-4 Questions
  if (step >= 1 && step <= TRIAGE_QUESTIONS.length) {
    const q = TRIAGE_QUESTIONS[step - 1];
    const options = q[`options_${language}`];
    const progress = (step / (TRIAGE_QUESTIONS.length + 1)) * 100;

    return (
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>{language === "fr" ? `Question ${step} sur ${TRIAGE_QUESTIONS.length}` : `Question ${step} of ${TRIAGE_QUESTIONS.length}`}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div className="bg-gradient-to-r from-violet-500 to-purple-600 h-2 rounded-full" animate={{ width: `${progress}%` }} />
            </div>
          </div>
          <p className="text-lg font-medium text-gray-800 text-center leading-relaxed">
            {q[`text_${language}`]}
          </p>
          <div className="space-y-3">
            {options.map((opt, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleAnswer(i)}
                className="w-full p-4 text-left rounded-xl border-2 border-gray-200 hover:border-purple-400 hover:bg-purple-50 transition-all duration-150 font-medium text-gray-700"
              >
                <span className="inline-block w-6 h-6 rounded-full bg-gray-100 text-xs text-center leading-6 mr-3 font-bold text-gray-500">{i}</span>
                {opt}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Safety question
  if (step === TRIAGE_QUESTIONS.length + 1) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-800">
            {language === "fr"
              ? "Question importante sur votre sécurité. Vos réponses restent confidentielles."
              : "Important question about your safety. Your answers remain confidential."}
          </p>
        </div>
        <p className="text-lg font-medium text-gray-800 text-center leading-relaxed">
          {SAFETY_QUESTION[`text_${language}`]}
        </p>
        <div className="space-y-3">
          {SAFETY_QUESTION[`options_${language}`].map((opt, i) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleAnswer(i)}
              disabled={isLoading}
              className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-150 font-medium ${
                i === 0 ? "border-green-200 hover:border-green-400 hover:bg-green-50 text-gray-700"
                : "border-red-200 hover:border-red-400 hover:bg-red-50 text-gray-700"
              }`}
            >
              {opt}
            </motion.button>
          ))}
        </div>
        {isLoading && (
          <div className="flex justify-center">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </motion.div>
    );
  }

  // Result
  if (step === TRIAGE_QUESTIONS.length + 2 && result) {
    const rec = result.risk_flag ? "professional_referral" : result.recommended_program;
    const recText = getRecommendationText(rec);

    if (result.risk_flag) {
      return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="text-center p-6 bg-red-50 rounded-2xl border border-red-200">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-red-800 mb-2">
              {language === "fr" ? "Vous méritez un soutien immédiat" : "You deserve immediate support"}
            </h3>
            <p className="text-red-700 text-sm">
              {language === "fr"
                ? "Ce que vous ressentez est réel et important. Parlez à quelqu'un maintenant."
                : "What you're feeling is real and important. Please talk to someone now."}
            </p>
          </div>
          <Link to={createPageUrl("Emergency")}>
            <Button className="w-full bg-red-600 hover:bg-red-700 text-white gap-2">
              <Phone className="w-4 h-4" />
              {language === "fr" ? "Lignes d'écoute d'urgence" : "Emergency support lines"}
            </Button>
          </Link>
          <Link to={createPageUrl("Therapy")}>
            <Button variant="outline" className="w-full">
              {language === "fr" ? "Trouver un spécialiste" : "Find a specialist"}
            </Button>
          </Link>
        </motion.div>
      );
    }

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
        <div className="text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {language === "fr" ? "Votre résultat" : "Your result"}
          </h3>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-black text-gray-900">{result.total_score}<span className="text-sm text-gray-500">/12</span></p>
            <p className="text-xs text-gray-500">{language === "fr" ? "Score total" : "Total score"}</p>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-xl">
            <p className="text-2xl font-black text-blue-700">{result.depression_subscale}<span className="text-sm text-blue-400">/6</span></p>
            <p className="text-xs text-blue-600">{language === "fr" ? "Dépression" : "Depression"}</p>
          </div>
          <div className="text-center p-3 bg-teal-50 rounded-xl">
            <p className="text-2xl font-black text-teal-700">{result.anxiety_subscale}<span className="text-sm text-teal-400">/6</span></p>
            <p className="text-xs text-teal-600">{language === "fr" ? "Anxiété" : "Anxiety"}</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl ${getSeverityColor(result.severity)}`}>
          <p className="font-bold">{language === "fr" ? "Niveau : " : "Level: "}{getSeverityLabel(result.severity)}</p>
        </div>
        <Card className="border-2 border-purple-200 bg-purple-50">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide">
              {language === "fr" ? "Programme recommandé" : "Recommended programme"}
            </p>
            <p className="font-bold text-gray-900">{recText.title}</p>
            <p className="text-sm text-gray-600">{recText.desc}</p>
          </CardContent>
        </Card>
        <Button
          onClick={() => onComplete && onComplete(result)}
          className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white"
        >
          {language === "fr" ? "Voir les programmes" : "View programmes"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    );
  }

  return null;
}