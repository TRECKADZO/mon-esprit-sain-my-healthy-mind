
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, FileText, ArrowLeft, Heart, Shield, Smile, Activity, Briefcase, Wine } from "lucide-react";
import AssessmentCard from "../components/assessment/AssessmentCard";
import AssessmentTest from "../components/assessment/AssessmentTest";
import AssessmentResults from "../components/assessment/AssessmentResults";
import AssessmentHistory from "../components/assessment/AssessmentHistory";
import PageTransition from "@/components/animations/PageTransition";
import PullToRefresh from "@/components/PullToRefresh";
import ScaleIn from "@/components/animations/ScaleIn";
import ListItemTransition from "@/components/animations/ListItemTransition";

const translations = {
  fr: {
    title: "Auto-évaluation",
    subtitle: "Évaluez votre bien-être mental avec des tests validés scientifiquement",
    chooseTest: "Choisissez un test",
    phq9: {
      title: "Test de dépression (PHQ-9)",
      description: "Évaluation complète des symptômes de dépression au cours des 2 dernières semaines",
      duration: "3-4 minutes"
    },
    phq2: {
      title: "Dépistage rapide (PHQ-2)",
      description: "Évaluation rapide de dépression en 2 questions seulement",
      duration: "30 secondes"
    },
    gad7: {
      title: "Test d'anxiété (GAD-7)",
      description: "Mesurez votre niveau d'anxiété et d'inquiétude",
      duration: "2-3 minutes"
    },
    dass: {
      title: "Échelle DASS-21",
      description: "Évaluation de la dépression, l'anxiété et le stress combinés",
      duration: "5-7 minutes"
    },
    pcl5: {
      title: "Test TSPT (PCL-5)",
      description: "Évaluation des symptômes de stress post-traumatique",
      duration: "5-6 minutes"
    },
    who5: {
      title: "Bien-être général (WHO-5)",
      description: "Indice de bien-être de l'Organisation Mondiale de la Santé",
      duration: "1-2 minutes"
    },
    k10: {
      title: "Détresse psychologique (K10)",
      description: "Évaluation du niveau de détresse psychologique",
      duration: "2-3 minutes"
    },
    copsoq: {
      title: "Stress au travail (COPSOQ)",
      description: "Évaluation psychosociale en milieu professionnel",
      duration: "4-5 minutes"
    },
    audit: {
      title: "Consommation d'alcool (AUDIT)",
      description: "Test de dépistage des troubles liés à l'alcool",
      duration: "2-3 minutes"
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
      description: "Complete assessment of depression symptoms over the past 2 weeks",
      duration: "3-4 minutes"
    },
    phq2: {
      title: "Quick Screening (PHQ-2)",
      description: "Rapid depression assessment in just 2 questions",
      duration: "30 seconds"
    },
    gad7: {
      title: "Anxiety Test (GAD-7)",
      description: "Measure your level of anxiety and worry",
      duration: "2-3 minutes"
    },
    dass: {
      title: "DASS-21 Scale",
      description: "Assessment of combined depression, anxiety, and stress",
      duration: "5-7 minutes"
    },
    pcl5: {
      title: "PTSD Test (PCL-5)",
      description: "Assessment of post-traumatic stress symptoms",
      duration: "5-6 minutes"
    },
    who5: {
      title: "General Well-Being (WHO-5)",
      description: "World Health Organization Well-Being Index",
      duration: "1-2 minutes"
    },
    k10: {
      title: "Psychological Distress (K10)",
      description: "Assessment of psychological distress level",
      duration: "2-3 minutes"
    },
    copsoq: {
      title: "Work Stress (COPSOQ)",
      description: "Psychosocial assessment in the workplace",
      duration: "4-5 minutes"
    },
    audit: {
      title: "Alcohol Use (AUDIT)",
      description: "Screening test for alcohol-related disorders",
      duration: "2-3 minutes"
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

  const { data: assessments, refetch: refetchAssessments } = useQuery({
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
      id: "PHQ-2",
      title: t.phq2.title,
      description: t.phq2.description,
      duration: t.phq2.duration,
      icon: Heart,
      gradient: "from-pink-500 to-rose-500"
    },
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
      id: "DASS",
      title: t.dass.title,
      description: t.dass.description,
      duration: t.dass.duration,
      icon: Activity,
      gradient: "from-orange-500 to-red-500"
    },
    {
      id: "PCL-5",
      title: t.pcl5.title,
      description: t.pcl5.description,
      duration: t.pcl5.duration,
      icon: Shield,
      gradient: "from-indigo-500 to-purple-500"
    },
    {
      id: "WHO-5",
      title: t.who5.title,
      description: t.who5.description,
      duration: t.who5.duration,
      icon: Smile,
      gradient: "from-green-500 to-emerald-500"
    },
    {
      id: "K10",
      title: t.k10.title,
      description: t.k10.description,
      duration: t.k10.duration,
      icon: FileText,
      gradient: "from-yellow-500 to-orange-500"
    },
    {
      id: "COPSOQ",
      title: t.copsoq.title,
      description: t.copsoq.description,
      duration: t.copsoq.duration,
      icon: Briefcase,
      gradient: "from-cyan-500 to-blue-500"
    },
    {
      id: "AUDIT",
      title: t.audit.title,
      description: t.audit.description,
      duration: t.audit.duration,
      icon: Wine,
      gradient: "from-purple-600 to-pink-600"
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
      <PageTransition variant="slideUp">
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 md:p-8 safe-bottom">
          <div className="max-w-4xl mx-auto">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="mb-6 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t.back}
            </Button>
            <AssessmentResults result={showResults} language={language} />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (selectedTest) {
    return (
      <PageTransition variant="slideLeft">
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8 safe-bottom">
          <div className="max-w-4xl mx-auto">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="mb-6 active:scale-95"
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
      </PageTransition>
    );
  }

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={refetchAssessments}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                  {t.title}
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2">
                <ScaleIn delay={0.1}>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.chooseTest}</h2>
                </ScaleIn>
                <div className="grid grid-cols-1 gap-4">
                  {tests.map((test, index) => (
                    <ListItemTransition key={test.id} index={index}>
                      <AssessmentCard
                        test={test}
                        onSelect={() => setSelectedTest(test.id)}
                      />
                    </ListItemTransition>
                  ))}
                </div>
              </div>

              <div>
                <ScaleIn delay={0.2}>
                  <AssessmentHistory assessments={assessments} language={language} />
                </ScaleIn>
              </div>
            </div>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}
