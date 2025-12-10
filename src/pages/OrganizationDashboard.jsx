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
  AlertCircle,
  Download,
  Settings,
  UserPlus,
  BarChart3,
  Shield,
  Building2
} from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import OrganizationOnboarding from "@/components/organization/OrganizationOnboarding";
import EmployeeInvitation from "@/components/organization/EmployeeInvitation";
import OrganizationSettings from "@/components/organization/OrganizationSettings";
import DepartmentManager from "@/components/organization/DepartmentManager";
import DepartmentAnalytics from "@/components/organization/DepartmentAnalytics";
import EmployeeDepartmentManager from "@/components/organization/EmployeeDepartmentManager";
import RoleManager from "@/components/organization/RoleManager";
import HRISIntegrationManager from "@/components/organization/HRISIntegrationManager";
import { usePermissions } from "@/components/organization/PermissionGate";
import { Link } from "react-router-dom";

const translations = {
  fr: {
    title: "Dashboard Entreprise",
    overview: "Vue d'ensemble",
    employees: "Employés",
    departments: "Départements",
    analytics: "Analyses",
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
    departmentAnalysis: "Analyse par département",
    monthlyActivity: "Activité mensuelle",
    privacyNote: "📊 Toutes les données sont agrégées et anonymisées conformément au RGPD",
    noOrganization: "Aucune organisation trouvée",
    setupOrganization: "Configurer votre organisation"
  },
  en: {
    title: "Organization Dashboard",
    overview: "Overview",
    employees: "Employees",
    departments: "Departments",
    analytics: "Analytics",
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
    departmentAnalysis: "Department analysis",
    monthlyActivity: "Monthly activity",
    privacyNote: "📊 All data is aggregated and anonymized in compliance with GDPR",
    noOrganization: "No organization found",
    setupOrganization: "Setup your organization"
  }
};

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

export default function OrganizationDashboard() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const t = translations[language];

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: organizations, isLoading: loadingOrg, refetch: refetchOrgs } = useQuery({
    queryKey: ['organizations', user?.email],
    queryFn: async () => {
      const orgs = await base44.entities.Organization.list();
      console.log('Organizations fetched:', orgs);
      return orgs;
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: members, isLoading: loadingMembers } = useQuery({
    queryKey: ['organizationMembers'],
    queryFn: () => base44.entities.OrganizationMember.list(),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['allAssessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 1000),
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
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Filter organizations where current user is admin OR check by profile_type
  const userOrgs = user && organizations.length > 0 
    ? organizations.filter(org => 
        org.admin_email === user.email || 
        (user.profile_type === 'organization' && org.admin_email === user.email)
      ) 
    : [];
  
  // Also check if user has organization profile type but no filtered orgs
  const organization = userOrgs.length > 0 
    ? userOrgs[0] 
    : (user?.profile_type === 'organization' && organizations.length > 0 
        ? organizations[0] 
        : null);
        
  const isAdmin = !!organization;

  // Get user permissions
  const { hasPermission, hasAnyPermission } = usePermissions(organization?.id, user?.email);

  // Filter members for this organization only
  const orgMembers = organization ? members.filter(m => m.organization_id === organization.id) : [];
  
  // Calculate metrics
  const activeMembers = orgMembers.filter(m => m.status === 'active');
  const totalEmployees = activeMembers.length;
  const activeUsers = orgMembers.filter(m => m.last_assessment_date && 
    new Date(m.last_assessment_date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;
  const participationRate = totalEmployees > 0 ? Math.round((activeUsers / totalEmployees) * 100) : 0;

  // Get organization member emails
  const memberEmails = orgMembers.map(m => m.user_email);
  
  // Filter assessments for organization members only
  const orgAssessments = assessments.filter(a => memberEmails.includes(a.created_by));
  
  // Calculate average wellness (inverted from severity)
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

  // Wait for both user and organizations to load
  if (loadingOrg || !user || (user.profile_type === 'organization' && organizations.length === 0)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Only show "no organization" if user is not organization type OR has explicitly no orgs
  if (!organization && (!user.profile_type || user.profile_type !== 'organization')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 pb-24">
        <div className="max-w-4xl mx-auto">
          <Card className="text-center py-12">
            <CardContent>
              <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.noOrganization}</h2>
              <Button
                onClick={() => setShowOnboarding(true)}
                className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {t.setupOrganization}
              </Button>
            </CardContent>
          </Card>
        </div>
        <OrganizationOnboarding 
          open={showOnboarding} 
          onClose={() => { setShowOnboarding(false); refetchOrgs(); }}
          language={language}
        />
      </div>
    );
  }

  // If we still don't have an organization but user has organization profile, force refetch
  if (!organization && user.profile_type === 'organization') {
    refetchOrgs();
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{organization.company_name}</h1>
              <p className="text-gray-600">{t.title}</p>
            </div>
            <Badge className="bg-green-500">
              {organization.status === 'trial' ? 'TRIAL' : organization.status.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            {t.privacyNote}
          </p>
        </div>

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
        {(isAdmin || hasPermission('invite_employees')) && (
          <div className="flex gap-3 mb-6 flex-wrap">
            {(isAdmin || hasPermission('invite_employees')) && (
              <EmployeeInvitation organization={organization} language={language} />
            )}
            {(isAdmin || hasPermission('export_reports')) && (
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                {t.downloadReport}
              </Button>
            )}
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-7 md:grid-cols-7 overflow-x-auto">
            <TabsTrigger value="overview">{t.overview}</TabsTrigger>
            {(isAdmin || hasPermission('view_employees')) && (
              <TabsTrigger value="employees">{t.employees}</TabsTrigger>
            )}
            {(isAdmin || hasPermission('view_departments')) && (
              <TabsTrigger value="departments">{t.departments}</TabsTrigger>
            )}
            {(isAdmin || hasPermission('view_analytics')) && (
              <TabsTrigger value="analytics">{t.analytics}</TabsTrigger>
            )}
            {isAdmin && (
              <TabsTrigger value="roles">{t.roles}</TabsTrigger>
            )}
            {isAdmin && (
              <TabsTrigger value="integrations">{t.integrations}</TabsTrigger>
            )}
            {(isAdmin || hasPermission('manage_settings')) && (
              <TabsTrigger value="settings">{t.settings}</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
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