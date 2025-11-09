import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

const questions = {
  "PHQ-9": {
    fr: [
      "Peu d'intérêt ou de plaisir à faire les choses",
      "Se sentir triste, déprimé(e) ou désespéré(e)",
      "Difficultés à s'endormir, se réveiller souvent ou dormir trop",
      "Se sentir fatigué(e) ou avoir peu d'énergie",
      "Peu d'appétit ou manger trop",
      "Mauvaise opinion de soi-même ou sentiment d'échec",
      "Difficultés à se concentrer",
      "Bouger ou parler lentement, ou être agité(e)",
      "Penser qu'il vaudrait mieux mourir ou se faire du mal"
    ],
    en: [
      "Little interest or pleasure in doing things",
      "Feeling down, depressed, or hopeless",
      "Trouble falling or staying asleep, or sleeping too much",
      "Feeling tired or having little energy",
      "Poor appetite or overeating",
      "Feeling bad about yourself or that you are a failure",
      "Trouble concentrating on things",
      "Moving or speaking slowly, or being fidgety",
      "Thoughts that you would be better off dead or hurting yourself"
    ]
  },
  "GAD-7": {
    fr: [
      "Se sentir nerveux(se), anxieux(se) ou sur les nerfs",
      "Ne pas être capable de s'empêcher de s'inquiéter",
      "Se faire trop de soucis à propos de tout et de rien",
      "Avoir du mal à se détendre",
      "Être si agité(e) qu'il est difficile de tenir en place",
      "Être facilement contrarié(e) ou irritable",
      "Se sentir effrayé(e) comme si quelque chose d'horrible allait se produire"
    ],
    en: [
      "Feeling nervous, anxious, or on edge",
      "Not being able to stop or control worrying",
      "Worrying too much about different things",
      "Trouble relaxing",
      "Being so restless that it's hard to sit still",
      "Becoming easily annoyed or irritable",
      "Feeling afraid as if something awful might happen"
    ]
  },
  "PSS": {
    fr: [
      "Au cours du dernier mois, combien de fois avez-vous été bouleversé(e) par quelque chose qui s'est produit de façon inattendue?",
      "Au cours du dernier mois, combien de fois avez-vous senti que vous étiez incapable de contrôler les choses importantes de votre vie?",
      "Au cours du dernier mois, combien de fois vous êtes-vous senti(e) nerveux(se) ou stressé(e)?",
      "Au cours du dernier mois, combien de fois avez-vous senti que les choses allaient dans votre sens?",
      "Au cours du dernier mois, combien de fois avez-vous senti que vous arriviez à faire face à toutes les choses que vous deviez faire?",
      "Au cours du dernier mois, combien de fois avez-vous été capable de contrôler les irritations de votre vie?",
      "Au cours du dernier mois, combien de fois avez-vous senti que vous dominiez la situation?",
      "Au cours du dernier mois, combien de fois vous êtes-vous senti(e) fâché(e) à cause de choses qui étaient hors de votre contrôle?",
      "Au cours du dernier mois, combien de fois avez-vous pensé que les difficultés s'accumulaient tellement que vous ne pouviez pas les surmonter?"
    ],
    en: [
      "In the last month, how often have you been upset because of something that happened unexpectedly?",
      "In the last month, how often have you felt that you were unable to control the important things in your life?",
      "In the last month, how often have you felt nervous and stressed?",
      "In the last month, how often have you felt things were going your way?",
      "In the last month, how often have you felt confident about your ability to handle personal problems?",
      "In the last month, how often have you been able to control irritations in your life?",
      "In the last month, how often have you felt that you were on top of things?",
      "In the last month, how often have you been angered because of things outside of your control?",
      "In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?"
    ]
  }
};

const responseOptions = {
  fr: {
    "PHQ-9": ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    "GAD-7": ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    "PSS": ["Jamais", "Presque jamais", "Parfois", "Assez souvent", "Très souvent"]
  },
  en: {
    "PHQ-9": ["Not at all", "Several days", "More than half the days", "Nearly every day"],
    "GAD-7": ["Not at all", "Several days", "More than half the days", "Nearly every day"],
    "PSS": ["Never", "Almost never", "Sometimes", "Fairly often", "Very often"]
  }
};

const translations = {
  fr: {
    question: "Question",
    of: "sur",
    previous: "Précédent",
    next: "Suivant",
    submit: "Terminer",
    submitting: "Envoi..."
  },
  en: {
    question: "Question",
    of: "of",
    previous: "Previous",
    next: "Next",
    submit: "Submit",
    submitting: "Submitting..."
  }
};

export default function AssessmentTest({ testType, onComplete, language }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = translations[language];
  const testQuestions = questions[testType][language];
  const options = responseOptions[language][testType];
  const totalQuestions = testQuestions.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  const handleResponse = (value) => {
    setResponses({ ...responses, [currentQuestion]: parseInt(value) });
  };

  const handleNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateScore = () => {
    return Object.values(responses).reduce((sum, val) => sum + val, 0);
  };

  const getSeverityLevel = (score) => {
    if (testType === "PHQ-9") {
      if (score <= 4) return "minimal";
      if (score <= 9) return "mild";
      if (score <= 14) return "moderate";
      if (score <= 19) return "moderately_severe";
      return "severe";
    } else if (testType === "GAD-7") {
      if (score <= 4) return "minimal";
      if (score <= 9) return "mild";
      if (score <= 14) return "moderate";
      return "severe";
    } else if (testType === "PSS") {
      if (score <= 13) return "minimal";
      if (score <= 26) return "moderate";
      return "severe";
    }
  };

  const getRecommendations = (severityLevel, lang) => {
    const recs = {
      fr: {
        minimal: ["Continuez vos bonnes pratiques de bien-être", "Pratiquez la méditation régulièrement", "Maintenez une routine de sommeil saine"],
        mild: ["Envisagez des exercices de relaxation quotidiens", "Parlez-en à un ami ou proche", "Explorez nos ressources de gestion du stress"],
        moderate: ["Consultez un professionnel de santé mentale", "Utilisez nos exercices de pleine conscience", "Rejoignez un groupe de soutien"],
        moderately_severe: ["Consultez rapidement un professionnel", "Envisagez une thérapie régulière", "Utilisez nos ressources d'urgence si nécessaire"],
        severe: ["Consultez immédiatement un professionnel", "Contactez une ligne d'écoute si besoin", "Ne restez pas seul(e) avec ces pensées"]
      },
      en: {
        minimal: ["Continue your good wellness practices", "Practice meditation regularly", "Maintain a healthy sleep routine"],
        mild: ["Consider daily relaxation exercises", "Talk to a friend or loved one", "Explore our stress management resources"],
        moderate: ["Consult a mental health professional", "Use our mindfulness exercises", "Join a support group"],
        moderately_severe: ["Consult a professional soon", "Consider regular therapy", "Use our emergency resources if needed"],
        severe: ["Consult a professional immediately", "Contact a helpline if needed", "Don't stay alone with these thoughts"]
      }
    };
    return recs[lang][severityLevel] || [];
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const totalScore = calculateScore();
    const severityLevel = getSeverityLevel(totalScore);
    const recommendations = getRecommendations(severityLevel, language);

    const assessmentData = {
      assessment_type: testType,
      date: new Date().toISOString(),
      responses: responses,
      total_score: totalScore,
      severity_level: severityLevel,
      recommendations: recommendations
    };

    await base44.entities.WellnessAssessment.create(assessmentData);
    onComplete(assessmentData);
    setIsSubmitting(false);
  };

  const isCurrentAnswered = responses[currentQuestion] !== undefined;
  const allAnswered = Object.keys(responses).length === totalQuestions;

  return (
    <Card className="border-none shadow-2xl">
      <CardHeader>
        <div className="space-y-4">
          <CardTitle className="text-2xl font-bold text-gray-900">
            {t.question} {currentQuestion + 1} {t.of} {totalQuestions}
          </CardTitle>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <p className="text-lg text-gray-900 font-medium leading-relaxed">
              {testQuestions[currentQuestion]}
            </p>

            <RadioGroup
              value={responses[currentQuestion]?.toString()}
              onValueChange={handleResponse}
              className="space-y-3"
            >
              {options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-base">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className="px-8"
              >
                {t.previous}
              </Button>

              {currentQuestion < totalQuestions - 1 ? (
                <Button
                  onClick={handleNext}
                  disabled={!isCurrentAnswered}
                  className="px-8 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                >
                  {t.next}
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!allAnswered || isSubmitting}
                  className="px-8 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
                >
                  {isSubmitting ? t.submitting : t.submit}
                </Button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}