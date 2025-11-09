
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Heart,
  TrendingUp,
  Calendar,
  Sparkles,
  ArrowRight,
  Brain,
  Smile
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import WellnessChart from "../components/dashboard/WellnessChart";
import MoodOverview from "../components/dashboard/MoodOverview";
import RecentActivity from "../components/dashboard/RecentActivity";
import QuickActions from "../components/dashboard/QuickActions";
import WellnessTip from "../components/dashboard/WellnessTip";
import OnboardingTour from "../components/onboarding/OnboardingTour";
import ProgressTracking from "../components/dashboard/ProgressTracking";

const translations = {
  fr: {
    welcome: "Bienvenue",
    subtitle: "Comment vous sentez-vous aujourd'hui ?",
    moodTracking: "Suivi de l'humeur",
    days: "jours",
    wellnessScore: "Score de bien-être",
    recentAssessments: "Évaluations récentes",
    assessment: "évaluation",
    todaysMood: "Humeur du jour",
    notTracked: "Non enregistrée",
    trackNow: "Enregistrer maintenant",
    quickActions: "Actions rapides",
    recentActivity: "Activité récente",
    tipOfDay: "Conseil du jour"
  },
  en: {
    welcome: "Welcome",
    subtitle: "How are you feeling today?",
    moodTracking: "Mood Tracking",
    days: "days",
    wellnessScore: "Wellness Score",
    recentAssessments: "Recent Assessments",
    assessment: "assessment",
    todaysMood: "Today's Mood",
    notTracked: "Not tracked",
    trackNow: "Track now",
    quickActions: "Quick Actions",
    recentActivity: "Recent Activity",
    tipOfDay: "Tip of the Day"
  }
};

export default function Dashboard() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const t = translations[language];

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 10),
    initialData: [],
  });

  const { data: sessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.TherapySession.list('-session_date'),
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

  const getTodayMood = () => {
    const today = new Date().toISOString().split('T')[0];
    return moodEntries.find(entry => entry.date === today);
  };

  const todayMood = getTodayMood();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-purple-50 p-4 md:p-8">
      <OnboardingTour language={language} />

      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            {t.welcome}{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''} 👋
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="relative overflow-hidden border-none shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full opacity-10 transform translate-x-8 -translate-y-8" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Heart className="w-6 h-6 text-blue-600" />
                </div>
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-1">{t.moodTracking}</p>
              <p className="text-3xl font-bold text-gray-900">{moodEntries.length}</p>
              <p className="text-sm text-gray-500 mt-1">{t.days}</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-none shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-teal-400 to-teal-500 rounded-full opacity-10 transform translate-x-8 -translate-y-8" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-teal-100 rounded-xl">
                  <Brain className="w-6 h-6 text-teal-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-gray-400" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-1">{t.wellnessScore}</p>
              <p className="text-3xl font-bold text-gray-900">
                {assessments[0]?.total_score || '--'}
              </p>
              <p className="text-sm text-gray-500 mt-1">{assessments[0]?.severity_level || '--'}</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-none shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-purple-500 rounded-full opacity-10 transform translate-x-8 -translate-y-8" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <Smile className="w-6 h-6 text-purple-600" />
                </div>
                <Sparkles className="w-5 h-5 text-gray-400" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-1">{t.todaysMood}</p>
              {todayMood ? (
                <>
                  <p className="text-3xl font-bold text-gray-900 capitalize">{todayMood.mood}</p>
                  <p className="text-sm text-gray-500 mt-1">{todayMood.intensity}/10</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold text-gray-400">{t.notTracked}</p>
                  <Link to={createPageUrl("MoodJournal")}>
                    <Button size="sm" variant="link" className="text-purple-600 p-0 mt-1">
                      {t.trackNow} <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <ProgressTracking
              assessments={assessments}
              sessions={sessions}
              language={language}
            />
            <WellnessChart moodEntries={moodEntries} language={language} />
            <MoodOverview moodEntries={moodEntries} language={language} />
          </div>

          <div className="space-y-6">
            <QuickActions language={language} />
            <WellnessTip language={language} />
            <RecentActivity assessments={assessments} language={language} />
          </div>
        </div>
      </div>
    </div>
  );
}
