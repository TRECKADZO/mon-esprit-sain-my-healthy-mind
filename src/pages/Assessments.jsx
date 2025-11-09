import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, FileText, ArrowLeft } from "lucide-react";
import AssessmentCard from "../components/assessment/AssessmentCard";
import AssessmentTest from "../components/assessment/AssessmentTest";
import AssessmentResults from "../components/assessment/AssessmentResults";
import AssessmentHistory from "../components/assessment/AssessmentHistory";

const translations = {
  fr: {
    title: "Auto-évaluation",
    subtitle: "Évaluez votre bien-être mental avec des tests validés scientifiquement",
    chooseTest: "Choisissez un test",
    phq9: {
      title: "Test de dépression (PHQ-9)",
      description: "Évaluez vos symptômes de dépression au cours des 2 dernières semaines",
      duration: "2-3 minutes"
    },
    gad7: {
      title: "Test d'anxiété (GAD-7)",
      description: "Mesurez votre niveau d'anxiété et d'inquiétude",
      duration: "2-3 minutes"
    },
    pss: {
      title: "Test de stress (PSS)",
      description: "Évaluez votre niveau de stress perçu",
      duration: "3-4 minutes"
    },
    history: "Historique des évaluations",
    back: "Retour"
  },
  en: {
    title: "Self-Assessment",
    subtitle: "Evaluate your mental well-being with scientifically validated tests",
    chooseTest: "Choose a test",
    phq9: {
      title: "Depression Test (PHQ-9)",
      description: "Assess your depression symptoms over the past 2 weeks",
      duration: "2-3 minutes"
    },
    gad7: {
      title: "Anxiety Test (GAD-7)",
      description: "Measure your level of anxiety and worry",
      duration: "2-3 minutes"
    },
    pss: {
      title: "Stress Test (PSS)",
      description: "Evaluate your perceived stress level",
      duration: "3-4 minutes"
    },
    history: "Assessment History",
    back: "Back"
  }
};

export default function Assessments() {
  const [language, setLanguage] = useState("fr");
  const [selectedTest, setSelectedTest] = useState(null);
  const [showResults, setShowResults] = useState(null);

  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date'),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  const tests = [
    {
      id: "PHQ-9",
      title: t.phq9.title,
      description: t.phq9.description,
      duration: t.phq9.duration,
      icon: Brain,
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      id: "GAD-7",
      title: t.gad7.title,
      description: t.gad7.description,
      duration: t.gad7.duration,
      icon: TrendingUp,
      gradient: "from-purple-500 to-pink-500"
    },
    {
      id: "PSS",
      title: t.pss.title,
      description: t.pss.description,
      duration: t.pss.duration,
      icon: FileText,
      gradient: "from-orange-500 to-red-500"
    }
  ];

  const handleTestComplete = (result) => {
    setShowResults(result);
    setSelectedTest(null);
    queryClient.invalidateQueries({ queryKey: ['assessments'] });
  };

  const handleBack = () => {
    setSelectedTest(null);
    setShowResults(null);
  };

  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>
          <AssessmentResults result={showResults} language={language} />
        </div>
      </div>
    );
  }

  if (selectedTest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>
          <AssessmentTest
            testType={selectedTest}
            onComplete={handleTestComplete}
            language={language}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.chooseTest}</h2>
            <div className="grid grid-cols-1 gap-6">
              {tests.map((test) => (
                <AssessmentCard
                  key={test.id}
                  test={test}
                  onSelect={() => setSelectedTest(test.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <AssessmentHistory assessments={assessments} language={language} />
          </div>
        </div>
      </div>
    </div>
  );
}