
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button"; // Added Button import
import { Sparkles, Heart, Brain, TrendingUp } from "lucide-react";
import WellnessChart from "../components/dashboard/WellnessChart";
import MoodOverview from "../components/dashboard/MoodOverview";
import QuickActions from "../components/dashboard/QuickActions";
import WellnessTip from "../components/dashboard/WellnessTip";
import RecentActivity from "../components/dashboard/RecentActivity";
import OnboardingTour from "../components/onboarding/OnboardingTour";
import ProgressTracking from "../components/dashboard/ProgressTracking";
import GamificationWidget from "../components/gamification/GamificationWidget";
import BadgeShowcase from "../components/gamification/BadgeShowcase";
import CurrentPlan from "../components/treatment/CurrentPlan";
import ProfileTypeSelector from "../components/onboarding/ProfileTypeSelector";
import PatientProfileSetup from "../components/onboarding/PatientProfileSetup";
import SpecialistProfileSetup from "../components/onboarding/SpecialistProfileSetup";
import { useEncryption } from "../components/security/useEncryption";
import EncryptionIndicator from "../components/security/EncryptionIndicator";

const translations = {
  fr: {
    welcome: "Bienvenue",
    subtitle: "Comment allez-vous aujourd'hui ?",
    moodTracked: "Entrées d'humeur",
    wellnessScore: "Score de bien-être",
    todayMood: "Humeur du jour",
    notRecorded: "Non enregistré"
  },
  en: {
    welcome: "Welcome",
    subtitle: "How are you feeling today?",
    moodTracked: "Mood entries",
    wellnessScore: "Wellness score",
    todayMood: "Today's mood",
    notRecorded: "Not recorded"
  }
};

export default function Dashboard() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showProfileSelector, setShowProfileSelector] = useState(false);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const t = translations[language];

  const { isInitialized: isEncryptionInitialized, isLoading: isEncryptionLoading } = useEncryption(user?.email);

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

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
    initialData: [],
  });

  const { data: userProgress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: () => base44.entities.UserProgress.list(),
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
    const checkOnboarding = async () => {
      if (user) {
        if (!user.profile_type) {
          setShowProfileSelector(true);
        } else if (!user.profile_completed) {
          setShowProfileSetup(true);
        }
      }
    };
    checkOnboarding();
  }, [user]);

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const getTodayMood = () => {
    const today = new Date().toISOString().split('T')[0];
    return moodEntries.find(entry => entry.date === today);
  };

  const getAverageWellnessScore = () => {
    if (assessments.length === 0) return 0;
    const recentAssessments = assessments.slice(0, 3);
    const avg = recentAssessments.reduce((sum, a) => sum + (100 - a.total_score), 0) / recentAssessments.length;
    return Math.round(avg);
  };

  if (showProfileSelector && user) {
    return <ProfileTypeSelector open={showProfileSelector} language={language} />;
  }

  if (showProfileSetup && user) {
    if (user.profile_type === "patient") {
      return <PatientProfileSetup open={showProfileSetup} language={language} />;
    } else if (user.profile_type === "specialist") {
      return <SpecialistProfileSetup open={showProfileSetup} language={language} country={user.country} />;
    }
  }

  const todayMood = getTodayMood();
  const wellnessScore = getAverageWellnessScore();
  const activePlan = treatmentPlans.find(plan => plan.status === 'active');
  const isPatient = user?.profile_type === 'patient';
  const currentProgress = userProgress[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-purple-50 p-4 md:p-8">
      <OnboardingTour language={language} />
      
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
              {t.welcome} {user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''} 👋
            </h1>
            <EncryptionIndicator 
              isEncrypted={isEncryptionInitialized} 
              isLoading={isEncryptionLoading}
              language={language}
            />
          </div>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Heart className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{moodEntries.length}</p>
                  <p className="text-sm text-gray-600">{t.moodTracked}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{wellnessScore}%</p>
                  <p className="text-sm text-gray-600">{t.wellnessScore}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 capitalize">
                    {todayMood ? todayMood.mood : t.notRecorded}
                  </p>
                  <p className="text-sm text-gray-600">{t.todayMood}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            {isPatient && activePlan && (
              <CurrentPlan 
                plan={activePlan}
                language={language}
                onNoPlan={() => window.location.href = '/TreatmentPlans'}
              />
            )}
            <ProgressTracking 
              assessments={assessments} 
              sessions={sessions}
              language={language} 
            />
            {isPatient && (
              <BadgeShowcase 
                language={language}
                userProgress={currentProgress}
              />
            )}
            <WellnessChart moodEntries={moodEntries} language={language} />
            <MoodOverview moodEntries={moodEntries} language={language} />
          </div>

          <div className="space-y-6">
            <GamificationWidget language={language} />
            <QuickActions language={language} />
            <WellnessTip language={language} />
            <RecentActivity assessments={assessments} language={language} />
          </div>
        </div>
      </div>
    </div>
  );
}
