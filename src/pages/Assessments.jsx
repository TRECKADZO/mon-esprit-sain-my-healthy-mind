import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, FileText, ArrowLeft, Heart, Shield, Smile, Activity, Briefcase, Wine, Sparkles, Users, Zap, Target, BarChart3, Clock, Building2, Clipboard, HeartPulse, ListChecks, ChevronDown, ChevronUp } from "lucide-react";
import AssessmentCard from "../components/assessment/AssessmentCard";
import AssessmentTest from "../components/assessment/AssessmentTest";
import AssessmentResults from "../components/assessment/AssessmentResults";
import AssessmentHistory from "../components/assessment/AssessmentHistory";
import AssessmentDashboard from "../components/assessment/AssessmentDashboard";
import AssessmentReportGenerator from "../components/assessment/AssessmentReportGenerator";
import { PageTransition, ScaleIn, ListItemTransition } from "../components/ui/page-transition";
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import { BackButton } from "../components/ui/back-button";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const translations = {
  fr: {
    title: "Auto-évaluation",
    subtitle: "Évaluez votre bien-être mental avec des tests validés scientifiquement",
    chooseTest: "Choisissez un test",
    dashboard: "Tableau de bord",
    tests: "Tests disponibles",
    reports: "Rapports",
    categories: {
      mental_health: "Santé mentale",
      mental_health_desc: "Dépression, anxiété, stress, TSPT",
      wellbeing: "Bien-être général",
      wellbeing_desc: "Satisfaction de vie, épanouissement",
      work: "Travail & Emploi",
      work_desc: "Stress professionnel, engagement, conditions de travail",
      lifestyle: "Mode de vie",
      lifestyle_desc: "Consommation d'alcool, habitudes"
    },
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
      description: "Évaluation psychosociale en milieu professionnel (44 questions)",
      duration: "8-10 minutes"
    },
    jcq: {
      title: "Demande-Contrôle (JCQ)",
      description: "Questionnaire de Karasek sur les conditions de travail",
      duration: "4-5 minutes"
    },
    audit: {
      title: "Consommation d'alcool (AUDIT)",
      description: "Test de dépistage des troubles liés à l'alcool",
      duration: "2-3 minutes"
    },
    wemwbs: {
      title: "Bien-être mental (WEMWBS)",
      description: "Échelle de bien-être mental Warwick-Edinburgh",
      duration: "3-4 minutes"
    },
    uwes: {
      title: "Engagement au travail (UWES-9)",
      description: "Mesurez votre niveau d'engagement professionnel (9 questions)",
      duration: "2-3 minutes"
    },
    diener: {
      title: "Échelle de Diener",
      description: "Échelle de satisfaction de vie et d'épanouissement",
      duration: "2 minutes"
    },
    eri: {
      title: "Effort-Récompense (ERI)",
      description: "Évaluation du déséquilibre effort-récompense au travail",
      duration: "3-4 minutes"
    },
    jaws: {
      title: "Bien-être au travail (JAWS)",
      description: "Échelle de bien-être affectif lié au travail",
      duration: "4-5 minutes"
    },
    mayowbi: {
      title: "Indice Mayo Clinic (WBI)",
      description: "Indice de bien-être des employés Mayo Clinic",
      duration: "2-3 minutes"
    },
    pss: {
      title: "Stress perçu (PSS-10)",
      description: "Échelle de stress perçu en 10 questions",
      duration: "2-3 minutes"
    },
    niosh: {
      title: "Bien-être au travail (NIOSH)",
      description: "Questionnaire de bien-être des travailleurs CDC/NIOSH",
      duration: "5-6 minutes"
    },
    satin: {
      title: "Questionnaire Satin (INRS)",
      description: "Évaluation santé et bien-être au travail - France (40 questions)",
      duration: "8-10 minutes"
    },
    cdcworksite: {
      title: "Santé au travail (CDC)",
      description: "Évaluation de la santé sur le lieu de travail",
      duration: "4-5 minutes"
    },
    copsoqfull: {
      title: "COPSOQ Complet",
      description: "Évaluation psychosociale approfondie au travail",
      duration: "8-10 minutes"
    },
    history: "Historique des évaluations",
    back: "Retour"
  },
  en: {
    title: "Self-Assessment",
    subtitle: "Evaluate your mental well-being with scientifically validated tests",
    chooseTest: "Choose a test",
    dashboard: "Dashboard",
    tests: "Available Tests",
    reports: "Reports",
    categories: {
      mental_health: "Mental Health",
      mental_health_desc: "Depression, anxiety, stress, PTSD",
      wellbeing: "General Well-being",
      wellbeing_desc: "Life satisfaction, flourishing",
      work: "Work & Employment",
      work_desc: "Occupational stress, engagement, work conditions",
      lifestyle: "Lifestyle",
      lifestyle_desc: "Alcohol use, habits"
    },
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
      description: "Psychosocial assessment in the workplace (44 questions)",
      duration: "8-10 minutes"
    },
    jcq: {
      title: "Job Demand-Control (JCQ)",
      description: "Karasek questionnaire on work conditions",
      duration: "4-5 minutes"
    },
    audit: {
      title: "Alcohol Use (AUDIT)",
      description: "Screening test for alcohol-related disorders",
      duration: "2-3 minutes"
    },
    wemwbs: {
      title: "Mental Well-being (WEMWBS)",
      description: "Warwick-Edinburgh Mental Well-being Scale",
      duration: "3-4 minutes"
    },
    uwes: {
      title: "Work Engagement (UWES-9)",
      description: "Measure your level of work engagement (9 questions)",
      duration: "2-3 minutes"
    },
    diener: {
      title: "Diener Scale",
      description: "Life satisfaction and flourishing scale",
      duration: "2 minutes"
    },
    eri: {
      title: "Effort-Reward (ERI)",
      description: "Effort-reward imbalance assessment at work",
      duration: "3-4 minutes"
    },
    jaws: {
      title: "Work Well-being (JAWS)",
      description: "Job-related affective well-being scale",
      duration: "4-5 minutes"
    },
    mayowbi: {
      title: "Mayo Clinic Index (WBI)",
      description: "Mayo Clinic Employee Well-Being Index",
      duration: "2-3 minutes"
    },
    pss: {
      title: "Perceived Stress (PSS-10)",
      description: "Perceived Stress Scale in 10 questions",
      duration: "2-3 minutes"
    },
    niosh: {
      title: "Worker Well-Being (NIOSH)",
      description: "CDC/NIOSH Worker Well-Being Questionnaire",
      duration: "5-6 minutes"
    },
    satin: {
      title: "Satin Questionnaire (INRS)",
      description: "Health and well-being at work assessment - France (40 questions)",
      duration: "8-10 minutes"
    },
    cdcworksite: {
      title: "Worksite Health (CDC)",
      description: "CDC Worksite health assessment",
      duration: "4-5 minutes"
    },
    copsoqfull: {
      title: "COPSOQ Full",
      description: "Comprehensive psychosocial assessment at work",
      duration: "8-10 minutes"
    },
    history: "Assessment History",
    back: "Back"
  }
};

export default function Assessments() {
  const [language, setLanguage] = useState("fr");
  const [selectedTest, setSelectedTest] = useState(null);
  const [showResults, setShowResults] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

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

  const [openCategories, setOpenCategories] = useState({
    mental_health: true,
    wellbeing: true,
    work: false,
    lifestyle: false
  });

  const toggleCategory = (category) => {
    setOpenCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const t = translations[language];

  const allTests = [
    // Santé mentale
    {
      id: "PHQ-2",
      title: t.phq2.title,
      description: t.phq2.description,
      duration: t.phq2.duration,
      icon: Heart,
      gradient: "from-pink-500 to-rose-500",
      category: "mental_health"
    },
    {
      id: "PHQ-9",
      title: t.phq9.title,
      description: t.phq9.description,
      duration: t.phq9.duration,
      icon: Brain,
      gradient: "from-blue-500 to-cyan-500",
      category: "mental_health"
    },
    {
      id: "GAD-7",
      title: t.gad7.title,
      description: t.gad7.description,
      duration: t.gad7.duration,
      icon: TrendingUp,
      gradient: "from-purple-500 to-pink-500",
      category: "mental_health"
    },
    {
      id: "DASS",
      title: t.dass.title,
      description: t.dass.description,
      duration: t.dass.duration,
      icon: Activity,
      gradient: "from-orange-500 to-red-500",
      category: "mental_health"
    },
    {
      id: "PCL-5",
      title: t.pcl5.title,
      description: t.pcl5.description,
      duration: t.pcl5.duration,
      icon: Shield,
      gradient: "from-indigo-500 to-purple-500",
      category: "mental_health"
    },
    {
      id: "K10",
      title: t.k10.title,
      description: t.k10.description,
      duration: t.k10.duration,
      icon: FileText,
      gradient: "from-yellow-500 to-orange-500",
      category: "mental_health"
    },
    {
      id: "PSS-10",
      title: t.pss.title,
      description: t.pss.description,
      duration: t.pss.duration,
      icon: Clock,
      gradient: "from-fuchsia-500 to-pink-500",
      category: "mental_health"
    },
    // Bien-être général
    {
      id: "WHO-5",
      title: t.who5.title,
      description: t.who5.description,
      duration: t.who5.duration,
      icon: Smile,
      gradient: "from-green-500 to-emerald-500",
      category: "wellbeing"
    },
    {
      id: "WEMWBS",
      title: t.wemwbs.title,
      description: t.wemwbs.description,
      duration: t.wemwbs.duration,
      icon: Sparkles,
      gradient: "from-emerald-500 to-teal-500",
      category: "wellbeing"
    },
    {
      id: "DIENER",
      title: t.diener.title,
      description: t.diener.description,
      duration: t.diener.duration,
      icon: Smile,
      gradient: "from-lime-500 to-green-500",
      category: "wellbeing"
    },
    // Travail & Emploi
    {
      id: "COPSOQ",
      title: t.copsoq.title,
      description: t.copsoq.description,
      duration: t.copsoq.duration,
      icon: Briefcase,
      gradient: "from-cyan-500 to-blue-500",
      category: "work"
    },
    {
      id: "JCQ",
      title: t.jcq.title,
      description: t.jcq.description,
      duration: t.jcq.duration,
      icon: Target,
      gradient: "from-slate-500 to-zinc-600",
      category: "work"
    },
    {
      id: "UWES-9",
      title: t.uwes.title,
      description: t.uwes.description,
      duration: t.uwes.duration,
      icon: Zap,
      gradient: "from-amber-500 to-orange-500",
      category: "work"
    },
    {
      id: "ERI",
      title: t.eri.title,
      description: t.eri.description,
      duration: t.eri.duration,
      icon: Target,
      gradient: "from-red-500 to-rose-500",
      category: "work"
    },
    {
      id: "JAWS",
      title: t.jaws.title,
      description: t.jaws.description,
      duration: t.jaws.duration,
      icon: Users,
      gradient: "from-sky-500 to-blue-500",
      category: "work"
    },
    {
      id: "MAYO-WBI",
      title: t.mayowbi.title,
      description: t.mayowbi.description,
      duration: t.mayowbi.duration,
      icon: BarChart3,
      gradient: "from-violet-500 to-purple-500",
      category: "work"
    },
    {
      id: "NIOSH",
      title: t.niosh.title,
      description: t.niosh.description,
      duration: t.niosh.duration,
      icon: Building2,
      gradient: "from-slate-500 to-gray-600",
      category: "work"
    },
    {
      id: "SATIN",
      title: t.satin.title,
      description: t.satin.description,
      duration: t.satin.duration,
      icon: Clipboard,
      gradient: "from-blue-600 to-indigo-600",
      category: "work"
    },
    {
      id: "CDC-WORKSITE",
      title: t.cdcworksite.title,
      description: t.cdcworksite.description,
      duration: t.cdcworksite.duration,
      icon: HeartPulse,
      gradient: "from-rose-500 to-red-600",
      category: "work"
    },
    {
      id: "COPSOQ-FULL",
      title: t.copsoqfull.title,
      description: t.copsoqfull.description,
      duration: t.copsoqfull.duration,
      icon: ListChecks,
      gradient: "from-teal-500 to-cyan-600",
      category: "work"
    },
    // Mode de vie
    {
      id: "AUDIT",
      title: t.audit.title,
      description: t.audit.description,
      duration: t.audit.duration,
      icon: Wine,
      gradient: "from-purple-600 to-pink-600",
      category: "lifestyle"
    }
    ];

    const categories = [
    { id: "mental_health", title: t.categories.mental_health, desc: t.categories.mental_health_desc, icon: Brain, color: "from-blue-500 to-purple-500" },
    { id: "wellbeing", title: t.categories.wellbeing, desc: t.categories.wellbeing_desc, icon: Smile, color: "from-green-500 to-emerald-500" },
    { id: "work", title: t.categories.work, desc: t.categories.work_desc, icon: Briefcase, color: "from-orange-500 to-amber-500" },
    { id: "lifestyle", title: t.categories.lifestyle, desc: t.categories.lifestyle_desc, icon: Wine, color: "from-purple-500 to-pink-500" }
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
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 safe-bottom">
        {/* Header sticky natif */}
        <div className="sticky top-0 z-20 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 pt-4 pb-2 md:px-8 md:pt-6">
          <div className="max-w-7xl mx-auto">
            <BackButton className="mb-2" />
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900">
              {t.title}
            </h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">{t.subtitle}</p>
          </div>
        </div>

        {/* Tabs sticky */}
        <div className="sticky top-[72px] md:top-[88px] z-10 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 pb-3 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid w-full grid-cols-3 h-12 p-1 bg-white/80 backdrop-blur-sm shadow-sm rounded-lg" role="tablist" aria-label={t.title}>
              <button 
                role="tab"
                aria-selected={activeTab === "dashboard"}
                aria-controls="tabpanel-dashboard"
                id="tab-dashboard"
                onClick={() => setActiveTab("dashboard")}
                className={`text-xs md:text-sm font-medium rounded-lg transition-all ${activeTab === "dashboard" ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white" : "text-gray-700 hover:text-gray-900"}`}
              >
                {t.dashboard}
              </button>
              <button 
                role="tab"
                aria-selected={activeTab === "tests"}
                aria-controls="tabpanel-tests"
                id="tab-tests"
                onClick={() => setActiveTab("tests")}
                className={`text-xs md:text-sm font-medium rounded-lg transition-all ${activeTab === "tests" ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white" : "text-gray-700 hover:text-gray-900"}`}
              >
                {t.tests}
              </button>
              <button 
                role="tab"
                aria-selected={activeTab === "reports"}
                aria-controls="tabpanel-reports"
                id="tab-reports"
                onClick={() => setActiveTab("reports")}
                className={`text-xs md:text-sm font-medium rounded-lg transition-all ${activeTab === "reports" ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white" : "text-gray-700 hover:text-gray-900"}`}
              >
                {t.reports}
              </button>
            </div>
          </div>
        </div>

        {/* Content avec PullToRefresh */}
        <div className="px-4 pb-24 md:px-8 tab-content" style={{ overscrollBehavior: 'contain' }}>
          <PullToRefresh onRefresh={refetchAssessments}>
            <div className="max-w-7xl mx-auto">
              {activeTab === "dashboard" && (
                <div id="tabpanel-dashboard" role="tabpanel" aria-labelledby="tab-dashboard">
                <AssessmentDashboard 
                  assessments={assessments} 
                  language={language}
                  onStartAssessment={() => setActiveTab("tests")}
                />
                </div>
              )}

              {activeTab === "tests" && (
                <div id="tabpanel-tests" role="tabpanel" aria-labelledby="tab-tests">
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                    <div className="lg:col-span-2 space-y-3">
                      <h2 className="text-lg md:text-2xl font-bold text-gray-900">{t.chooseTest}</h2>
                      
                      {categories.map((category) => {
                        const categoryTests = allTests.filter(test => test.category === category.id);
                        const CategoryIcon = category.icon;

                        return (
                          <Collapsible 
                            key={category.id} 
                            open={openCategories[category.id]}
                            onOpenChange={() => toggleCategory(category.id)}
                          >
                            <CollapsibleTrigger className="w-full active:scale-[0.98] transition-transform">
                              <div className={`flex items-center justify-between p-3 md:p-4 rounded-2xl bg-gradient-to-r ${category.color} text-white shadow-lg`}>
                                <div className="flex items-center gap-3">
                                  <div className="p-2 bg-white/20 rounded-xl">
                                    <CategoryIcon className="w-5 h-5" />
                                  </div>
                                  <div className="text-left">
                                    <h3 className="font-bold text-base md:text-lg">{category.title}</h3>
                                    <p className="text-xs md:text-sm text-white/80">{categoryTests.length} tests</p>
                                  </div>
                                </div>
                                <div className="p-2">
                                  {openCategories[category.id] ? (
                                    <ChevronUp className="w-5 h-5" />
                                  ) : (
                                    <ChevronDown className="w-5 h-5" />
                                  )}
                                </div>
                              </div>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              <div className="space-y-2 mt-2">
                                {categoryTests.map((test, index) => (
                                  <ListItemTransition key={test.id} index={index}>
                                    <AssessmentCard
                                      test={test}
                                      onSelect={() => setSelectedTest(test.id)}
                                    />
                                  </ListItemTransition>
                                ))}
                              </div>
                            </CollapsibleContent>
                          </Collapsible>
                        );
                      })}
                    </div>

                    <div className="hidden lg:block">
                      <AssessmentHistory assessments={assessments} language={language} />
                    </div>
                  </div>

                  <div className="lg:hidden mt-6">
                    <AssessmentHistory assessments={assessments} language={language} />
                  </div>
                </>
                </div>
              )}

              {activeTab === "reports" && (
                <div id="tabpanel-reports" role="tabpanel" aria-labelledby="tab-reports">
                <AssessmentReportGenerator 
                  assessments={assessments} 
                  language={language} 
                />
                </div>
              )}
            </div>
          </PullToRefresh>
        </div>
      </div>
    </PageTransition>
  );
}