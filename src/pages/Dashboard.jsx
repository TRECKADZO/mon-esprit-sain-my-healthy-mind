import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import OnboardingWizard from "../components/onboarding/OnboardingWizard";
import EmployeeOnboardingFlow from "../components/organization/EmployeeOnboardingFlow";
import { PageTransition, FadeIn, ScaleIn } from "../components/ui/page-transition";
import { Skeleton, SkeletonCard } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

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
  const [showOnboarding, setShowOnboarding] = useState(false);
  const t = translations[language];

  const { data: settings, isLoading: loadingSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: moodEntries, isLoading: loadingMood, refetch: refetchMood } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: assessments, isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 10),
    initialData: [],
  });

  const { data: sessions, isLoading: loadingSessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.TherapySession.list('-session_date'),
    initialData: [],
  });

  const { data: treatmentPlans, isLoading: loadingPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
    initialData: [],
  });

  const { data: userProgress, isLoading: loadingProgress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: () => base44.entities.UserProgress.list(),
    initialData: [],
  });

  const { data: organizations } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => base44.entities.Organization.list(),
    initialData: [],
  });

  const { data: employeeOnboarding } = useQuery({
    queryKey: ['employeeOnboarding', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const onboardings = await base44.entities.EmployeeOnboarding.list();
      return onboardings.find(o => o.user_email === user.email && o.status !== 'completed');
    },
    enabled: !!user?.email,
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
      // Check if there's a pending invitation - skip normal onboarding
      const pendingInvitation = localStorage.getItem('pendingInvitation');
      if (pendingInvitation && user) {
        const { orgId, code, deptName } = JSON.parse(pendingInvitation);
        localStorage.removeItem('pendingInvitation');
        
        // Redirect to JoinOrganization
        const params = new URLSearchParams({ org: orgId, code });
        if (deptName) params.append('dept', deptName);
        window.location.href = `#/JoinOrganization?${params.toString()}`;
        return;
      }
      
      if (user && (!user.profile_type || !user.onboarding_completed)) {
        setShowOnboarding(true);
      }
    };
    checkOnboarding();
  }, [user]);

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Get display name from settings or fallback to user.full_name
  const displayName = settings?.[0]?.display_name || user?.full_name || "";

  const handleRefresh = async () => {
    await Promise.all([
      refetchMood(),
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

  if (showOnboarding && user) {
    return <OnboardingWizard open={showOnboarding} language={language} user={user} />;
  }

  const todayMood = getTodayMood();
  const wellnessScore = getAverageWellnessScore();
  const activePlan = treatmentPlans.find(plan => plan.status === 'active');
  const isPatient = user?.profile_type === 'patient';
  const currentProgress = userProgress[0];
  
  // Find user's organization if they're a member
  const userOrganization = organizations.find(org => 
    org.invitation_code && user?.organization_code === org.invitation_code
  );

  const isLoading = loadingSettings || loadingMood || loadingAssessments;

  return (
    <PageTransition variant="fade">
      <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-purple-50 safe-bottom">
        <OnboardingTour language={language} />
        
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="w-full max-w-7xl mx-auto px-3 py-4 pb-24">
            <FadeIn>
              <div className="mb-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-1 truncate">
                  {t.welcome}{displayName ? `, ${displayName}` : ''} 👋
                </h1>
                <p className="text-sm text-gray-600 truncate">{t.subtitle}</p>
              </div>
            </FadeIn>

            <div className="grid grid-cols-3 gap-2 mb-4">
              {isLoading ? (
                <>
                  <Skeleton variant="card" />
                  <Skeleton variant="card" />
                  <Skeleton variant="card" />
                </>
              ) : (
                <>
                  <ScaleIn delay={0.1}>
                    <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden card-native elevation-2">
                      <CardContent className="p-2.5">
                        <div className="text-center">
                          <div className="w-10 h-10 mx-auto mb-1 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-md">
                            <Heart className="w-5 h-5 text-white" />
                          </div>
                          <p className="text-xl font-bold text-gray-900">{moodEntries.length}</p>
                          <p className="text-[9px] text-gray-600 truncate font-medium">{t.moodTracked}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.2}>
                    <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden card-native elevation-2">
                      <CardContent className="p-2.5">
                        <div className="text-center">
                          <div className="w-10 h-10 mx-auto mb-1 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md">
                            <TrendingUp className="w-5 h-5 text-white" />
                          </div>
                          <p className="text-xl font-bold text-gray-900">{wellnessScore}%</p>
                          <p className="text-[9px] text-gray-600 truncate font-medium">{t.wellnessScore}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.3}>
                    <Card 
                      className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 cursor-pointer overflow-hidden card-native elevation-2 ripple"
                      onClick={() => window.location.href = '/Assessments'}
                    >
                      <CardContent className="p-2.5">
                        <div className="text-center">
                          <div className="w-10 h-10 mx-auto mb-1 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-md">
                            <Sparkles className="w-5 h-5 text-white animate-pulse" />
                          </div>
                          <p className="text-xs font-bold text-gray-900 line-clamp-2 leading-tight">
                            {t.takeAssessment}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                </>
              )}
            </div>

            <div className="space-y-4">
              {isLoading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                <>
                  {employeeOnboarding && userOrganization && (
                    <ScaleIn delay={0.3}>
                      <EmployeeOnboardingFlow
                        organization={userOrganization}
                        user={user}
                        language={language}
                      />
                    </ScaleIn>
                  )}

                  {isPatient && activePlan && (
                    <ScaleIn delay={0.4}>
                      <CurrentPlan 
                        plan={activePlan}
                        language={language}
                        onNoPlan={() => window.location.href = '/TreatmentPlans'}
                      />
                    </ScaleIn>
                  )}
                  
                  <ScaleIn delay={0.5}>
                    <ProgressTracking 
                      assessments={assessments} 
                      sessions={sessions}
                      language={language} 
                    />
                  </ScaleIn>
                  
                  {isPatient && (
                    <ScaleIn delay={0.6}>
                      <BadgeShowcase 
                        language={language}
                        userProgress={currentProgress}
                      />
                    </ScaleIn>
                  )}
                  
                  <ScaleIn delay={0.7}>
                    <WellnessChart moodEntries={moodEntries} language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.8}>
                    <MoodOverview moodEntries={moodEntries} language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={0.9}>
                    <GamificationWidget language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={1.0}>
                    <QuickActions language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={1.1}>
                    <WellnessTip language={language} />
                  </ScaleIn>
                  
                  <ScaleIn delay={1.2}>
                    <RecentActivity assessments={assessments} language={language} />
                  </ScaleIn>
                </>
              )}
            </div>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}