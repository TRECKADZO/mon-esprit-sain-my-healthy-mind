import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  TrendingUp,
  Users,
  Target,
  Award,
  Clock,
  Sparkles,
  Building2,
  BarChart3,
  Calendar,
  BookOpen,
  ChevronRight,
  Trophy,
  Activity
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { PageTransition, FadeIn, ScaleIn } from "../components/ui/page-transition";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import ChallengeCard from "../components/employee/ChallengeCard";
import ChallengeDetail from "../components/employee/ChallengeDetail";
import BadgeShowcase from "../components/employee/BadgeShowcase";

const translations = {
  fr: {
    welcome: "Bienvenue",
    myWellness: "Mon bien-être",
    companyOverview: "Vue d'ensemble",
    programs: "Programmes",
    resources: "Ressources",
    myStats: "Mes statistiques",
    companyStats: "Statistiques entreprise",
    participationRate: "Taux de participation",
    averageWellness: "Bien-être moyen",
    activeEmployees: "Employés actifs",
    lastAssessment: "Dernière évaluation",
    daysAgo: "il y a {days} jours",
    never: "Jamais",
    takeAssessment: "Faire une évaluation",
    viewJournal: "Journal d'humeur",
    wellnessTrend: "Tendance bien-être (30j)",
    companyTrend: "Tendance entreprise",
    yourProgress: "Votre progression",
    companyPrograms: "Programmes de l'entreprise",
    availableResources: "Ressources disponibles",
    leaderboard: "Classement anonyme",
    topParticipants: "Top participants",
    yourRank: "Votre rang",
    points: "points",
    anonymous: "Anonyme",
    assessmentsDone: "Évaluations",
    moodEntries: "Entrées humeur",
    wellnessScore: "Score bien-être",
    improve: "À améliorer",
    good: "Bon",
    excellent: "Excellent",
    department: "Département",
    joinedDate: "Membre depuis",
    quickActions: "Actions rapides",
    viewProfile: "Mon profil",
    contactHR: "Contacter RH",
    explore: "Explorer",
    participate: "Participer",
    enrolled: "Inscrit",
    notEnrolled: "Non inscrit",
    enroll: "S'inscrire",
    companyInitiatives: "Initiatives bien-être"
  },
  en: {
    welcome: "Welcome",
    myWellness: "My wellness",
    companyOverview: "Company overview",
    programs: "Programs",
    resources: "Resources",
    myStats: "My statistics",
    companyStats: "Company statistics",
    participationRate: "Participation rate",
    averageWellness: "Average wellness",
    activeEmployees: "Active employees",
    lastAssessment: "Last assessment",
    daysAgo: "{days} days ago",
    never: "Never",
    takeAssessment: "Take assessment",
    viewJournal: "Mood journal",
    wellnessTrend: "Wellness trend (30d)",
    companyTrend: "Company trend",
    yourProgress: "Your progress",
    companyPrograms: "Company programs",
    availableResources: "Available resources",
    leaderboard: "Anonymous leaderboard",
    topParticipants: "Top participants",
    yourRank: "Your rank",
    points: "points",
    anonymous: "Anonymous",
    assessmentsDone: "Assessments",
    moodEntries: "Mood entries",
    wellnessScore: "Wellness score",
    improve: "Needs improvement",
    good: "Good",
    excellent: "Excellent",
    department: "Department",
    joinedDate: "Member since",
    quickActions: "Quick actions",
    viewProfile: "My profile",
    contactHR: "Contact HR",
    explore: "Explore",
    participate: "Participate",
    enrolled: "Enrolled",
    notEnrolled: "Not enrolled",
    enroll: "Enroll",
    companyInitiatives: "Wellness initiatives"
  }
};

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export default function EmployeeDashboard() {
  const [myRank, setMyRank] = useState(null);
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [selectedParticipation, setSelectedParticipation] = useState(null);
  const [showChallengeDetail, setShowChallengeDetail] = useState(false);
  const t = translations[language];
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: memberData } = useQuery({
    queryKey: ['organizationMember', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const members = await base44.entities.OrganizationMember.list();
      return members.find(m => m.user_email === user.email);
    },
    enabled: !!user?.email,
  });

  const { data: organization } = useQuery({
    queryKey: ['organization', memberData?.organization_id],
    queryFn: () => base44.entities.Organization.filter({ id: memberData.organization_id }),
    enabled: !!memberData?.organization_id,
    initialData: [],
  });

  const { data: allMembers } = useQuery({
    queryKey: ['allMembers', memberData?.organization_id],
    queryFn: () => base44.entities.OrganizationMember.filter({ organization_id: memberData.organization_id }),
    enabled: !!memberData?.organization_id,
    initialData: [],
  });

  const { data: myAssessments } = useQuery({
    queryKey: ['myAssessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 30),
    initialData: [],
  });

  const { data: myMoodEntries } = useQuery({
    queryKey: ['myMoodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: allAssessments } = useQuery({
    queryKey: ['allAssessments', memberData?.organization_id],
    queryFn: async () => {
      if (!memberData?.organization_id) return [];
      const allEmails = allMembers.map(m => m.user_email);
      // This is simplified - in production you'd want a server-side aggregation
      return [];
    },
    enabled: !!memberData?.organization_id && allMembers.length > 0,
    initialData: [],
  });

  const { data: companyChallenges } = useQuery({
    queryKey: ['companyChallenges', memberData?.organization_id],
    queryFn: () => base44.entities.CompanyChallenge.filter({ 
      organization_id: memberData.organization_id,
      status: 'active'
    }),
    enabled: !!memberData?.organization_id,
    initialData: [],
  });

  const { data: myParticipations } = useQuery({
    queryKey: ['challengeParticipations', user?.email],
    queryFn: () => base44.entities.ChallengeParticipation.filter({ 
      user_email: user.email 
    }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: myBadges } = useQuery({
    queryKey: ['employeeBadges', user?.email],
    queryFn: () => base44.entities.EmployeeBadge.filter({ 
      user_email: user.email 
    }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: publicSuccesses } = useQuery({
    queryKey: ['publicSuccesses', memberData?.organization_id],
    queryFn: () => base44.entities.ChallengeParticipation.filter({ 
      organization_id: memberData.organization_id,
      shared_publicly: true,
      is_completed: true
    }),
    enabled: !!memberData?.organization_id,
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

  const displayName = settings?.[0]?.display_name || user?.full_name || "";
  const org = organization?.[0];

  // Calculate user rank in leaderboard
  useEffect(() => {
    if (allMembers.length > 0 && user?.email) {
      const sortedMembers = [...allMembers]
        .sort((a, b) => (b.assessments_completed || 0) - (a.assessments_completed || 0));
      const rank = sortedMembers.findIndex(m => m.user_email === user.email) + 1;
      setMyRank(rank || null);
    }
  }, [allMembers, user]);

  // Calculate personal stats
  const myWellnessScore = myAssessments.length > 0
    ? Math.round(myAssessments.slice(0, 3).reduce((sum, a) => sum + (100 - a.total_score), 0) / Math.min(3, myAssessments.length))
    : 0;

  const lastAssessmentDate = myAssessments.length > 0 ? new Date(myAssessments[0].date) : null;
  const daysSinceAssessment = lastAssessmentDate
    ? Math.floor((new Date() - lastAssessmentDate) / (1000 * 60 * 60 * 24))
    : null;

  // Calculate company stats (anonymized)
  const activeMembers = allMembers.filter(m => m.status === 'active').length;
  const participationRate = allMembers.length > 0
    ? Math.round((allMembers.filter(m => m.assessments_completed > 0).length / allMembers.length) * 100)
    : 0;

  // Mock trend data (in production, aggregate from real data)
  const trendData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    personal: 50 + Math.random() * 30,
    company: 55 + Math.random() * 25
  }));

  // Mock leaderboard
  const leaderboard = allMembers
    .map((m, i) => ({
      rank: i + 1,
      name: t.anonymous + ' ' + (i + 1),
      points: Math.floor(Math.random() * 500) + 100,
      assessments: m.assessments_completed || 0,
      isYou: m.user_email === user?.email
    }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 10);

  const joinChallengeMutation = useMutation({
    mutationFn: async (challenge) => {
      await base44.entities.ChallengeParticipation.create({
        challenge_id: challenge.id,
        user_email: user.email,
        organization_id: memberData.organization_id,
        current_progress: 0,
        target_value: challenge.target_value,
        is_completed: false,
        points_earned: 0
      });

      await base44.entities.CompanyChallenge.update(challenge.id, {
        participants_count: (challenge.participants_count || 0) + 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challengeParticipations'] });
      queryClient.invalidateQueries({ queryKey: ['companyChallenges'] });
      toast.success(language === 'fr' ? 'Défi rejoint !' : 'Challenge joined!');
    }
  });

  const handleJoinChallenge = (challenge) => {
    joinChallengeMutation.mutate(challenge);
  };

  const handleViewChallenge = (challenge, participation) => {
    setSelectedChallenge(challenge);
    setSelectedParticipation(participation);
    setShowChallengeDetail(true);
  };

  const programs = [
    {
      id: 1,
      title: language === 'fr' ? 'Méditation guidée' : 'Guided meditation',
      description: language === 'fr' ? 'Sessions de 15 min chaque lundi' : '15-min sessions every Monday',
      enrolled: false,
      participants: 23,
      icon: Sparkles,
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 2,
      title: language === 'fr' ? 'Gestion du stress' : 'Stress management',
      description: language === 'fr' ? 'Atelier mensuel avec spécialiste' : 'Monthly workshop with specialist',
      enrolled: true,
      participants: 45,
      icon: Heart,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 3,
      title: language === 'fr' ? 'Sport en équipe' : 'Team sports',
      description: language === 'fr' ? 'Yoga et fitness le mercredi' : 'Yoga and fitness on Wednesdays',
      enrolled: false,
      participants: 18,
      icon: Activity,
      color: 'from-green-500 to-emerald-500'
    }
  ];

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 safe-bottom pb-24">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Header */}
          <FadeIn>
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    {t.welcome}{displayName ? `, ${displayName}` : ''} 👋
                  </h1>
                  <p className="text-sm text-gray-600">{org?.company_name}</p>
                </div>
              </div>
              {memberData && (
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    {t.department}: {memberData.department || 'N/A'}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {memberData.job_title}
                  </Badge>
                </div>
              )}
            </div>
          </FadeIn>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <ScaleIn delay={0.1}>
              <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Heart className="w-8 h-8 text-purple-600" />
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{myWellnessScore}%</p>
                  <p className="text-xs text-gray-600">{t.wellnessScore}</p>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.2}>
              <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <BarChart3 className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{myAssessments.length}</p>
                  <p className="text-xs text-gray-600">{t.assessmentsDone}</p>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.3}>
              <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{participationRate}%</p>
                  <p className="text-xs text-gray-600">{t.participationRate}</p>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.4}>
              <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-amber-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Trophy className="w-8 h-8 text-orange-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">#{myRank || '-'}</p>
                  <p className="text-xs text-gray-600">{t.yourRank}</p>
                </CardContent>
              </Card>
            </ScaleIn>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-white/80 backdrop-blur-sm shadow-md">
              <TabsTrigger value="overview">{t.myWellness}</TabsTrigger>
              <TabsTrigger value="company">{t.companyOverview}</TabsTrigger>
              <TabsTrigger value="programs">{t.programs}</TabsTrigger>
            </TabsList>

            {/* Personal Wellness Tab */}
            <TabsContent value="overview" className="space-y-4">
              <ScaleIn>
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      {t.yourProgress}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>{t.wellnessScore}</span>
                          <span className="font-bold">{myWellnessScore}%</span>
                        </div>
                        <Progress value={myWellnessScore} className="h-2" />
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-600">{myAssessments.length}</p>
                          <p className="text-xs text-gray-600">{t.assessmentsDone}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-600">{myMoodEntries.length}</p>
                          <p className="text-xs text-gray-600">{t.moodEntries}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>

              <ScaleIn delay={0.1}>
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      {t.wellnessTrend}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="personal" stroke="#8b5cf6" fill="#c4b5fd" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </ScaleIn>

              <ScaleIn delay={0.2}>
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle>{t.quickActions}</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-3">
                    <Link to={createPageUrl("Assessments")}>
                      <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-500">
                        <BarChart3 className="w-4 h-4 mr-2" />
                        {t.takeAssessment}
                      </Button>
                    </Link>
                    <Link to={createPageUrl("MoodJournal")}>
                      <Button variant="outline" className="w-full">
                        <Heart className="w-4 h-4 mr-2" />
                        {t.viewJournal}
                      </Button>
                    </Link>
                    <Link to={createPageUrl("Resources")}>
                      <Button variant="outline" className="w-full">
                        <BookOpen className="w-4 h-4 mr-2" />
                        {t.resources}
                      </Button>
                    </Link>
                    <Link to={createPageUrl("Profile")}>
                      <Button variant="outline" className="w-full">
                        <Users className="w-4 h-4 mr-2" />
                        {t.viewProfile}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </ScaleIn>
            </TabsContent>

            {/* Company Overview Tab */}
            <TabsContent value="company" className="space-y-4">
              <ScaleIn>
                <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-blue-600" />
                      {t.companyStats}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <p className="text-3xl font-bold text-blue-600">{activeMembers}</p>
                        <p className="text-xs text-gray-600">{t.activeEmployees}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-bold text-purple-600">{participationRate}%</p>
                        <p className="text-xs text-gray-600">{t.participationRate}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-bold text-pink-600">78%</p>
                        <p className="text-xs text-gray-600">{t.averageWellness}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>

              <ScaleIn delay={0.1}>
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      {t.companyTrend}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="company" stroke="#6366f1" fill="#c7d2fe" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </ScaleIn>

              <ScaleIn delay={0.2}>
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-orange-600" />
                      {t.leaderboard}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {leaderboard.map((item, index) => (
                        <div
                          key={index}
                          className={`flex items-center justify-between p-3 rounded-lg ${
                            item.isYou ? 'bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-300' : 'bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                              index === 0 ? 'bg-yellow-400 text-yellow-900' :
                              index === 1 ? 'bg-gray-300 text-gray-700' :
                              index === 2 ? 'bg-orange-300 text-orange-900' :
                              'bg-gray-200 text-gray-600'
                            }`}>
                              {item.rank}
                            </div>
                            <div>
                              <p className="font-semibold text-sm">
                                {item.isYou ? displayName || t.anonymous : item.name}
                              </p>
                              <p className="text-xs text-gray-500">{item.assessments} {t.assessmentsDone.toLowerCase()}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-blue-600">{item.points}</p>
                            <p className="text-xs text-gray-500">{t.points}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>
            </TabsContent>

            {/* Programs Tab */}
            <TabsContent value="programs" className="space-y-4">
              <ScaleIn>
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 rounded-2xl shadow-lg text-white mb-4">
                  <h3 className="text-xl font-bold mb-2">{t.companyInitiatives}</h3>
                  <p className="text-sm opacity-90">
                    {language === 'fr' 
                      ? 'Relevez des défis et gagnez des badges et points !'
                      : 'Take on challenges and earn badges and points!'}
                  </p>
                </div>
              </ScaleIn>

              {/* My badges */}
              {myBadges.length > 0 && (
                <ScaleIn delay={0.1}>
                  <BadgeShowcase badges={myBadges} language={language} />
                </ScaleIn>
              )}

              {/* Active challenges */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  {language === 'fr' ? '🔥 Défis actifs' : '🔥 Active challenges'}
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {companyChallenges.map((challenge, index) => {
                    const participation = myParticipations.find(p => p.challenge_id === challenge.id);
                    return (
                      <ScaleIn key={challenge.id} delay={index * 0.1}>
                        <ChallengeCard
                          challenge={challenge}
                          participation={participation}
                          onJoin={() => handleJoinChallenge(challenge)}
                          onView={() => handleViewChallenge(challenge, participation)}
                          language={language}
                        />
                      </ScaleIn>
                    );
                  })}
                </div>
              </div>

              {/* Recent successes */}
              {publicSuccesses.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    {language === 'fr' ? '🎉 Succès récents' : '🎉 Recent successes'}
                  </h3>
                  <div className="space-y-3">
                    {publicSuccesses.slice(0, 5).map((success) => (
                      <Card key={success.id} className="border-none shadow-md bg-gradient-to-r from-green-50 to-emerald-50">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                              <Trophy className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-900">
                                {language === 'fr' ? 'Un collègue' : 'A colleague'} {language === 'fr' ? 'a complété un défi' : 'completed a challenge'}
                              </p>
                              {success.shared_message && (
                                <p className="text-sm text-gray-600 mt-1 italic">"{success.shared_message}"</p>
                              )}
                              <p className="text-xs text-gray-500 mt-1">
                                {format(new Date(success.completed_date), 'dd/MM/yyyy')}
                              </p>
                            </div>
                            <Badge className="bg-green-500">+{success.points_earned} pts</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Legacy programs */}
              {programs.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    {language === 'fr' ? 'Programmes continus' : 'Ongoing programs'}
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {programs.map((program, index) => {
                      const Icon = program.icon;
                      return (
                        <ScaleIn key={program.id} delay={index * 0.1}>
                          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
                            <CardHeader>
                              <div className="flex items-start justify-between">
                                <div className={`w-12 h-12 bg-gradient-to-br ${program.color} rounded-xl flex items-center justify-center shadow-md`}>
                                  <Icon className="w-6 h-6 text-white" />
                                </div>
                                {program.enrolled && (
                                  <Badge className="bg-green-500">{t.enrolled}</Badge>
                                )}
                              </div>
                              <CardTitle className="mt-4">{program.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <p className="text-sm text-gray-600 mb-4">{program.description}</p>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                  <Users className="w-4 h-4" />
                                  <span>{program.participants} {t.participants || 'participants'}</span>
                                </div>
                                <Button size="sm" variant={program.enrolled ? "outline" : "default"}>
                                  {program.enrolled ? t.enrolled : t.enroll}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </ScaleIn>
                      );
                    })}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Challenge detail modal */}
        {selectedChallenge && selectedParticipation && (
          <ChallengeDetail
            challenge={selectedChallenge}
            participation={selectedParticipation}
            open={showChallengeDetail}
            onClose={() => {
              setShowChallengeDetail(false);
              setSelectedChallenge(null);
              setSelectedParticipation(null);
            }}
            language={language}
          />
        )}
      </div>
    </PageTransition>
  );
}