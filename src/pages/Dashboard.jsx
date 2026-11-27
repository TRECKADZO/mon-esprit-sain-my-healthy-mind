import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Heart, Brain, TrendingUp } from "lucide-react";
import { FloatingParticles } from "../components/cute/FloatingParticles";
import { useSoundEffects } from "../components/cute/SoundEffects";
import WellnessChart from "../components/dashboard/WellnessChart";
import MoodOverview from "../components/dashboard/MoodOverview";
import QuickActions from "../components/dashboard/QuickActions";
import WellnessTip from "../components/dashboard/WellnessTip";
import RecentActivity from "../components/dashboard/RecentActivity";
import ProgressTracking from "../components/dashboard/ProgressTracking";
import EmergencyButton from "../components/dashboard/EmergencyButton";
import RefreshButton from "../components/common/RefreshButton";
import ConcernedForLovedOneCard from "../components/dashboard/ConcernedForLovedOneCard";
import JourneyShortcuts from "../components/dashboard/JourneyShortcuts";
import GamificationWidget from "../components/gamification/GamificationWidget";
import BadgeShowcase from "../components/gamification/BadgeShowcase";
import CurrentPlan from "../components/treatment/CurrentPlan";
import EmployeeOnboardingFlow from "../components/organization/EmployeeOnboardingFlow";
import BreathingExercise from "../components/mindfulness/BreathingExercise";
import GratitudeJournal from "../components/mindfulness/GratitudeJournal";
import QuickExercises from "../components/mindfulness/QuickExercises";
import DailyInspiration from "../components/mindfulness/DailyInspiration";
import EnhancedOnboardingTour from "../components/onboarding/EnhancedOnboardingTour";
import PersonalizedWelcome from "../components/onboarding/PersonalizedWelcome";
import InitialSetupFlow from "../components/onboarding/InitialSetupFlow";
import ProfileTypeSelector from "../components/onboarding/ProfileTypeSelector";
import { FadeIn, ScaleIn } from "../components/ui/page-transition";
import { Skeleton, SkeletonCard } from "../components/ui/skeleton";

const translations = {
  fr: {
    welcome: "Bienvenue",
    subtitle: "Comment allez-vous ?",
    moodTracked: "Entrées",
    wellnessScore: "Bien-être",
    takeAssessment: "Évaluation"
  },
  en: {
    welcome: "Welcome",
    subtitle: "How are you?",
    moodTracked: "Entries",
    wellnessScore: "Wellness",
    takeAssessment: "Assessment"
  }
};

export default function Dashboard() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const { play } = useSoundEffects();
  const t = translations[language];

  const { data: settings = [], isLoading: loadingSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
  });

  const { data: moodEntries = [], isLoading: loadingMood, refetch: refetchMood } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
  });

  const { data: assessments = [], isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 10),
  });

  const { data: sessions = [], isLoading: loadingSessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.TherapySession.list('-session_date'),
  });

  const { data: treatmentPlans = [], isLoading: loadingPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
  });



  const { data: organizations = [] } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => base44.entities.Organization.list(),
  });

  const { data: employeeOnboarding } = useQuery({
    queryKey: ['employeeOnboarding', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      try {
        const onboardings = await base44.entities.EmployeeOnboarding.list();
        return onboardings.find(o => o.user_email === user.email && o.status !== 'completed') || null;
      } catch (error) {
        console.error('Error loading employee onboarding:', error);
        return null;
      }
    },
    enabled: !!user?.email,
  });

  const { data: personalization = [] } = useQuery({
    queryKey: ['userPersonalization'],
    queryFn: () => base44.entities.UserPersonalization.list(),
    enabled: !!user,
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (!currentUser) {
          setUserLoading(false);
          return;
        }
        setUser(currentUser);

        // Redirect based on profile type if profile not completed
        if (currentUser.profile_type && !currentUser.profile_completed) {
          if (currentUser.profile_type === 'specialist') {
            window.location.href = '/SpecialistProfileSetup';
            return;
          } else if (currentUser.profile_type === 'organization') {
            window.location.href = '/OrganizationSignup';
            return;
          } else if (currentUser.profile_type === 'patient') {
            window.location.href = '/PatientProfileSetup';
            return;
          }
        }
      } catch (error) {
        console.error("Error loading user:", error);
      } finally {
        setUserLoading(false);
      }
    };
    loadUser();
  }, []);

  // Onboarding removed - users start on Home page

  // Redirect to personalization if needed (removed - causing issues)

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Get display name from settings or fallback to user.full_name
  const displayName = settings?.[0]?.display_name || user?.full_name || "";

  const { data: userProgress = [], isLoading: loadingProgress, refetch: refetchProgress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: () => base44.entities.UserProgress.list(),
  });

  const handleRefresh = async () => {
    await Promise.all([
      refetchMood(),
      refetchProgress()
    ]);
  };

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

  // Onboarding removed

  const todayMood = getTodayMood();
  const wellnessScore = getAverageWellnessScore();
  const activePlan = treatmentPlans.find(plan => plan.status === 'active');
  const isPatient = user?.profile_type === 'patient';
  const currentProgress = userProgress[0];
  
  // Show profile type selector for new users who haven't chosen a profile type
  const needsProfileType = user && !user.profile_type;
  
  // Find user's organization if they're a member
  const userOrganization = organizations.find(org => 
    org.invitation_code && user?.organization_code === org.invitation_code
  );

  const isLoading = loadingSettings || loadingMood || loadingAssessments;

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      {needsProfileType && <ProfileTypeSelector open={true} language={language} />}
      <EnhancedOnboardingTour language={language} />
      <PersonalizedWelcome language={language} />
      <div className="w-full max-w-full overflow-x-hidden bg-gradient-to-br from-blue-50 via-teal-50 to-purple-50 safe-bottom relative">
        <FloatingParticles type="joy" count={8} intensity={0.2} />
          <div className="w-full max-w-7xl mx-auto px-4 pt-2 pb-28">
            <FadeIn>
              <div className="mb-6 mt-2 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <h1 className="text-3xl md:text-2xl font-bold text-gray-900 mb-1.5 truncate tracking-tight">
                    {t.welcome}{displayName ? `, ${displayName}` : ''} 👋
                  </h1>
                  <p className="text-base md:text-sm text-gray-600 truncate font-medium">{t.subtitle}</p>
                </div>
                <RefreshButton
                  label={language === "fr" ? "Rafraîchir" : "Refresh"}
                  onRefresh={handleRefresh}
                  className="flex-shrink-0"
                />
              </div>
            </FadeIn>

            <FadeIn>
              <div className="mb-5">
                <EmergencyButton language={language} />
              </div>
            </FadeIn>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {isLoading ? (
                <>
                  <Skeleton variant="card" />
                  <Skeleton variant="card" />
                  <Skeleton variant="card" />
                </>
              ) : (
                <>
                  <ScaleIn delay={0.05}>
                    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden active:scale-95 transition-transform duration-150">
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <Heart className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-2xl font-black text-gray-900 mb-0.5">{moodEntries.length}</p>
                          <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide">{t.moodTracked}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.1}>
                    <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden active:scale-95 transition-transform duration-150">
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <TrendingUp className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-2xl font-black text-gray-900 mb-0.5">{wellnessScore}%</p>
                          <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide">{t.wellnessScore}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.15}>
                    <Card 
                      className="border-none shadow-xl bg-gradient-to-br from-green-50 to-emerald-50 cursor-pointer overflow-hidden active:scale-95 transition-all duration-150 ripple"
                      onClick={() => window.location.href = '/Assessments'}
                    >
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <Sparkles className="w-6 h-6 text-white animate-pulse" />
                          </div>
                          <p className="text-xs font-bold text-gray-900 line-clamp-2 leading-tight px-1">
                            {t.takeAssessment}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                </>
              )}
            </div>

            <div className="space-y-5">
              {isLoading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                <>
                  {employeeOnboarding && userOrganization && (
                    <ScaleIn delay={0.2}>
                      <EmployeeOnboardingFlow
                        organization={userOrganization}
                        user={user}
                        language={language}
                      />
                    </ScaleIn>
                  )}

                  {isPatient && activePlan && (
                    <ScaleIn delay={0.25}>
                      <CurrentPlan 
                        plan={activePlan}
                        language={language}
                        onNoPlan={() => window.location.href = '/TreatmentPlans'}
                      />
                    </ScaleIn>
                  )}

                  <ScaleIn delay={0.28}>
                    <DailyInspiration language={language} />
                  </ScaleIn>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <ScaleIn delay={0.3}>
                      <BreathingExercise language={language} />
                    </ScaleIn>
                    <ScaleIn delay={0.32}>
                      <GratitudeJournal language={language} />
                    </ScaleIn>
                  </div>

                  <ScaleIn delay={0.34}>
                    <QuickExercises language={language} />
                  </ScaleIn>

                  <ScaleIn delay={0.345}>
                    <JourneyShortcuts user={user} language={language} />
                  </ScaleIn>

                  <ScaleIn delay={0.35}>
                    <ConcernedForLovedOneCard language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.36}>
                    <ProgressTracking 
                      assessments={assessments} 
                      sessions={sessions}
                      language={language} 
                    />
                  </ScaleIn>
                  
                  {isPatient && (
                    <ScaleIn delay={0.35}>
                      <BadgeShowcase 
                        language={language}
                        userProgress={currentProgress}
                      />
                    </ScaleIn>
                  )}
                  
                  <ScaleIn delay={0.4}>
                    <WellnessChart moodEntries={moodEntries} language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.45}>
                    <MoodOverview moodEntries={moodEntries} language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.5}>
                    <GamificationWidget language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.55}>
                    <QuickActions language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.6}>
                    <WellnessTip language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.65}>
                    <RecentActivity assessments={assessments} language={language} />
                  </ScaleIn>
                </>
              )}
            </div>
          </div>
      </div>
    </>
  );
}