import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Zap, Brain, Target, AlertCircle } from "lucide-react";
import MoodForecasting from "../components/analytics/MoodForecasting";
import TriggerAnalysis from "../components/analytics/TriggerAnalysis";
import EmotionalPatterns from "../components/analytics/EmotionalPatterns";
import ProactiveSuggestions from "../components/analytics/ProactiveSuggestions";

const translations = {
  fr: {
    title: "Analyse de l'humeur",
    subtitle: "Comprenez vos tendances émotionnelles grâce à l'IA",
    forecasting: "Prédictions",
    triggers: "Déclencheurs",
    patterns: "Tendances",
    suggestions: "Suggestions",
    insufficientData: "Données insuffisantes",
    needMoreData: "Nous avons besoin de plus de données pour générer des analyses précises. Continuez à enregistrer votre humeur quotidiennement !",
    minEntries: "entrées minimum requises",
    accessDenied: "Accès restreint",
    patientsOnly: "L'analyse d'humeur est disponible uniquement pour les patients."
  },
  en: {
    title: "Mood Analytics",
    subtitle: "Understand your emotional trends with AI",
    forecasting: "Forecasting",
    triggers: "Triggers",
    patterns: "Patterns",
    suggestions: "Suggestions",
    insufficientData: "Insufficient Data",
    needMoreData: "We need more data to generate accurate analytics. Keep logging your mood daily!",
    minEntries: "minimum entries required",
    accessDenied: "Access Restricted",
    patientsOnly: "Mood analytics are only available for patients."
  }
};

export default function MoodAnalytics() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 90),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date'),
    initialData: [],
  });

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
    initialData: [],
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];
  const isPatient = user?.profile_type === 'patient';
  const hasEnoughData = moodEntries.length >= 7;
  const activePlan = treatmentPlans.find(plan => plan.status === 'active');

  if (user && !isPatient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.accessDenied}</h2>
              <p className="text-gray-600 text-lg">{t.patientsOnly}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!hasEnoughData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
              {t.title}
            </h1>
            <p className="text-lg text-gray-600">{t.subtitle}</p>
          </div>

          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Brain className="w-10 h-10 text-blue-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.insufficientData}</h2>
              <p className="text-gray-600 text-lg mb-6">{t.needMoreData}</p>
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-blue-600">{moodEntries.length}</p>
                  <p className="text-sm text-gray-500">entrées</p>
                </div>
                <span className="text-2xl text-gray-400">/</span>
                <div className="text-center">
                  <p className="text-4xl font-bold text-gray-400">7</p>
                  <p className="text-sm text-gray-500">{t.minEntries}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Brain className="w-10 h-10 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <Tabs defaultValue="forecasting" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4 bg-white shadow-lg">
            <TabsTrigger 
              value="forecasting" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              {t.forecasting}
            </TabsTrigger>
            <TabsTrigger 
              value="triggers"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white"
            >
              <Zap className="w-4 h-4 mr-2" />
              {t.triggers}
            </TabsTrigger>
            <TabsTrigger 
              value="patterns"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
            >
              <Brain className="w-4 h-4 mr-2" />
              {t.patterns}
            </TabsTrigger>
            <TabsTrigger 
              value="suggestions"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white"
            >
              <Target className="w-4 h-4 mr-2" />
              {t.suggestions}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="forecasting">
            <MoodForecasting 
              moodEntries={moodEntries}
              assessments={assessments}
              language={language}
            />
          </TabsContent>

          <TabsContent value="triggers">
            <TriggerAnalysis 
              moodEntries={moodEntries}
              language={language}
            />
          </TabsContent>

          <TabsContent value="patterns">
            <EmotionalPatterns 
              moodEntries={moodEntries}
              assessments={assessments}
              language={language}
            />
          </TabsContent>

          <TabsContent value="suggestions">
            <ProactiveSuggestions 
              moodEntries={moodEntries}
              treatmentPlan={activePlan}
              language={language}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}