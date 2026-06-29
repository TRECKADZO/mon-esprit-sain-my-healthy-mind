import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  TrendingUp,
  Activity,
  Download,
  BarChart3,
  Shield,
  Building2,
  Sparkles,
} from "lucide-react";
import { createPageUrl } from "@/utils";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import B2BOnboardingWizard from "@/components/organization/B2BOnboardingWizard";
import InvitationLinkGenerator from "@/components/organization/InvitationLinkGenerator";
import InvitationCodeDisplay from "@/components/organization/InvitationCodeDisplay";
import OrganizationSettings from "@/components/organization/OrganizationSettings";
import DepartmentManager from "@/components/organization/DepartmentManager";
import DepartmentAnalytics from "@/components/organization/DepartmentAnalytics";
import EmployeeDepartmentManager from "@/components/organization/EmployeeDepartmentManager";
import RoleManager from "@/components/organization/RoleManager";
import HRISIntegrationManager from "@/components/organization/HRISIntegrationManager";
import ChallengeManager from "@/components/organization/ChallengeManager";

const translations = {
  fr: {
    title: "Dashboard Entreprise",
    overview: "Vue d'ensemble",
    employees: "Employés",
    departments: "Départements",
    analytics: "Analyses",
    challenges: "Défis",
    roles: "Rôles & Permissions",
    integrations: "Intégrations HRIS",
    settings: "Paramètres",
    totalEmployees: "Employés inscrits",
    activeUsers: "Utilisateurs actifs",
    participationRate: "Taux de participation",
    averageWellness: "Bien-être moyen",
    inviteEmployee: "Inviter un employé",
    downloadReport: "Télécharger le rapport",
    wellnessTrend: "Évolution du bien-être",
    riskDistribution: "Distribution des risques",
    privacyNote: "📊 Toutes les données sont agrégées et anonymisées conformément au RGPD",
    noOrganization: "Aucune organisation trouvée",
    setupOrganization: "Configurer votre organisation",
    loading: "Chargement..."
  },
  en: {
    title: "Organization Dashboard",
    overview: "Overview",
    employees: "Employees",
    departments: "Departments",
    analytics: "Analytics",
    challenges: "Challenges",
    roles: "Roles & Permissions",
    integrations: "HRIS Integrations",
    settings: "Settings",
    totalEmployees: "Registered employees",
    activeUsers: "Active users",
    participationRate: "Participation rate",
    averageWellness: "Average wellness",
    inviteEmployee: "Invite employee",
    downloadReport: "Download report",
    wellnessTrend: "Wellness trend",
    riskDistribution: "Risk distribution",
    privacyNote: "📊 All data is aggregated and anonymized in compliance with GDPR",
    noOrganization: "No organization found",
    setupOrganization: "Setup your organization",
    loading: "Loading..."
  }
};

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

export default function OrganizationDashboard() {
  const [language, setLanguage] = useState("fr");
  const [showB2BOnboarding, setShowB2BOnboarding] = useState(false);
  const t = translations[language];

  // Load user
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const u = await base44.auth.me();
      console.log('🔑 User loaded:', u?.email);
      return u;
    },
    retry: false,
  });

  // Load language settings
  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Load all data in parallel
  const { data: organizations, isLoading: orgsLoading } = useQuery({
    queryKey: ['organizations'],
    queryFn: async () => {
      const orgs = await base44.entities.Organization.list();
      return orgs;
    },
    enabled: !!user,
    staleTime: 0,
    refetchOnMount: true,
  });

  const { data: members = [] } = useQuery({
    queryKey: ['organizationMembers'],
    queryFn: () => base44.entities.OrganizationMember.list(),
    enabled: !!user,
  });

  const { data: assessments = [] } = useQuery({
    queryKey: ['allAssessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 1000),
    enabled: !!user && (organizations?.length ?? 0) > 0,
  });

  const { data: whoEnrollments = [] } = useQuery({
    queryKey: ['whoEnrollmentsOrg'],
    queryFn: () => base44.entities.UserProgramEnrollment.list(),
    enabled: !!user && (organizations?.length ?? 0) > 0,
  });

  // Find org where user is creator or admin, fallback to first available org
  const organization = organizations && organizations.length > 0
    ? (organizations.find(org => org.created_by === user?.email || org.admin_email === user?.email) || organizations[0])
    : null;

  // Auto-trigger onboarding once
  useEffect(() => {
    if (organization?.id && organization.onboarding_completed === false) {
      setShowB2BOnboarding(true);
    }
  }, [organization?.id]);

  // Loading state — wait until orgs query has actually resolved
  if (userLoading || orgsLoading || (!!user && organizations === undefined)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    );
  }

  // No organization found - truly no org exists, redirect to signup
  if (!organization) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 pb-24">
        <div className="max-w-4xl mx-auto mt-12">
          <Card className="text-center py-16">
            <CardContent>
              <Building2 className="w-20 h-20 text-gray-400 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-gray-900 mb-3">{t.noOrganization}</h2>
              <p className="text-gray-600 mb-6">
                {language === 'fr' 
                  ? 'Aucune organisation trouvée pour votre compte. Créez-en une pour commencer.'
                  : 'No organization found for your account. Create one to get started.'}
              </p>
              <Button
                onClick={() => window.location.href = createPageUrl('OrganizationSignup')}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                size="lg"
              >
                {language === 'fr' ? 'Créer mon organisation' : 'Create my organization'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Calculate metrics
  const orgMembers = organization ? members.filter(m => m.organization_id === organization.id) : [];
  const activeMembers = orgMembers.filter(m => m.status === 'active');
  const totalEmployees = activeMembers.length;
  
  const activeUsers = orgMembers.filter(m => 
    m.last_assessment_date && 
    new Date(m.last_assessment_date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;
  
  const participationRate = totalEmployees > 0 ? Math.round((activeUsers / totalEmployees) * 100) : 0;

  // Filter assessments for organization members
  const memberEmails = orgMembers.map(m => m.user_email);
  const orgAssessments = assessments.filter(a => memberEmails.includes(a.created_by));
  
  const averageWellness = orgAssessments.length > 0
    ? Math.round((orgAssessments.reduce((sum, a) => sum + (100 - a.total_score), 0) / orgAssessments.length))
    : 0;

  // Risk distribution
  const riskData = [
    { name: language === 'fr' ? 'Minimal' : 'Minimal', value: orgAssessments.filter(a => a.severity_level === 'minimal').length },
    { name: language === 'fr' ? 'Léger' : 'Mild', value: orgAssessments.filter(a => a.severity_level === 'mild').length },
    { name: language === 'fr' ? 'Modéré' : 'Moderate', value: orgAssessments.filter(a => a.severity_level === 'moderate').length },
    { name: language === 'fr' ? 'Sévère' : 'Severe', value: orgAssessments.filter(a => ['moderately_severe', 'severe'].includes(a.severity_level)).length }
  ];

  // Monthly trend
  const getLast6Months = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.push(date.toISOString().substring(0, 7));
    }
    return months;
  };

  const trendData = getLast6Months().map(month => {
    const monthAssessments = orgAssessments.filter(a => a.date?.startsWith(month));
    const avgScore = monthAssessments.length > 0
      ? Math.round(monthAssessments.reduce((sum, a) => sum + (100 - a.total_score), 0) / monthAssessments.length)
      : 0;
    return {
      month: new Date(month).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'short' }),
      score: avgScore
    };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-3 md:p-4 pb-24">
      <div className="max-w-7xl mx-auto overflow-hidden">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2 gap-3">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 truncate">{organization.company_name}</h1>
              <p className="text-sm md:text-base text-gray-600">{t.title}</p>
            </div>
            <Badge className="bg-green-500 flex-shrink-0">
              {organization.status === 'trial' ? 'TRIAL' : organization.status?.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-gray-500 flex items-start gap-2">
            <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="break-words">{t.privacyNote}</span>
          </p>
        </div>

        {/* WHO Programmes Aggregated Banner */}
        {(() => {
          const memberEmails = members.filter(m => m.organization_id === organization.id).map(m => m.user_email);
          const activeWHO = whoEnrollments.filter(e => memberEmails.includes(e.user_email) && e.status === 'active').length;
          const completedWHO = whoEnrollments.filter(e => memberEmails.includes(e.user_email) && e.status === 'completed').length;
          if (activeWHO === 0 && completedWHO === 0) return null;
          return (
            <div className="mb-4 p-4 bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200 rounded-xl flex items-center gap-3">
              <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-violet-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-violet-800 text-sm">
                  {language === 'fr' ? 'Programmes OMS anti-stress' : 'WHO Anti-stress Programmes'}
                </p>
                <p className="text-xs text-violet-600">
                  {activeWHO} {language === 'fr' ? 'en cours' : 'active'} · {completedWHO} {language === 'fr' ? 'complétés' : 'completed'} — {language === 'fr' ? 'données anonymisées' : 'anonymized data'}
                </p>
              </div>
              <Shield className="w-4 h-4 text-violet-400 flex-shrink-0" />
            </div>
          );
        })()}

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{totalEmployees}</p>
                  <p className="text-xs text-gray-600">{t.totalEmployees}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{activeUsers}</p>
                  <p className="text-xs text-gray-600">{t.activeUsers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{participationRate}%</p>
                  <p className="text-xs text-gray-600">{t.participationRate}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{averageWellness}%</p>
                  <p className="text-xs text-gray-600">{t.averageWellness}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <InvitationLinkGenerator organization={organization} language={language} />
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            {t.downloadReport}
          </Button>
          {organization.onboarding_completed && (
            <Button 
              variant="outline" 
              onClick={() => setShowB2BOnboarding(true)}
              className="border-purple-200 text-purple-700 hover:bg-purple-50"
            >
              <Building2 className="w-4 h-4 mr-2" />
              {language === 'fr' ? 'Guide de démarrage' : 'Getting Started Guide'}
            </Button>
          )}
        </div>

        {/* B2B Onboarding Wizard */}
        <B2BOnboardingWizard
          organization={organization}
          open={showB2BOnboarding}
          onComplete={() => setShowB2BOnboarding(false)}
          language={language}
        />

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <div className="overflow-x-auto -mx-4 px-4">
            <TabsList className="inline-flex w-auto min-w-full">
              <TabsTrigger value="overview" className="flex-shrink-0 text-xs md:text-sm">{t.overview}</TabsTrigger>
              <TabsTrigger value="employees" className="flex-shrink-0 text-xs md:text-sm">{t.employees}</TabsTrigger>
              <TabsTrigger value="departments" className="flex-shrink-0 text-xs md:text-sm">{t.departments}</TabsTrigger>
              <TabsTrigger value="analytics" className="flex-shrink-0 text-xs md:text-sm">{t.analytics}</TabsTrigger>
              <TabsTrigger value="challenges" className="flex-shrink-0 text-xs md:text-sm">{t.challenges}</TabsTrigger>
              <TabsTrigger value="roles" className="flex-shrink-0 text-xs md:text-sm">{t.roles}</TabsTrigger>
              <TabsTrigger value="integrations" className="flex-shrink-0 text-xs md:text-sm">{t.integrations}</TabsTrigger>
              <TabsTrigger value="settings" className="flex-shrink-0 text-xs md:text-sm">{t.settings}</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-4">
            {/* Invitation Code Display */}
            <InvitationCodeDisplay organization={organization} language={language} />
            
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">{t.wellnessTrend}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">{t.riskDistribution}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={riskData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => entry.name}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {riskData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="employees">
            <EmployeeDepartmentManager organization={organization} language={language} />
          </TabsContent>

          <TabsContent value="departments" className="space-y-4">
            <DepartmentManager organization={organization} language={language} />
          </TabsContent>

          <TabsContent value="analytics">
            <DepartmentAnalytics organization={organization} language={language} />
          </TabsContent>

          <TabsContent value="challenges">
            <ChallengeManager organization={organization} language={language} />
          </TabsContent>

          <TabsContent value="roles">
            <RoleManager organization={organization} language={language} />
          </TabsContent>

          <TabsContent value="integrations">
            <HRISIntegrationManager organization={organization} language={language} />
          </TabsContent>

          <TabsContent value="settings">
            <OrganizationSettings organization={organization} language={language} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}