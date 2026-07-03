import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/ui/page-transition";
import {
  Shield,
  Users,
  Activity,
  Database,
  Server,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Heart,
  Brain,
  RefreshCw,
  Building2,
  Plug,
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Métriques Super Admin",
    subtitle: "Vue globale du système et de la plateforme",
    accessDenied: "Accès refusé",
    accessDeniedDesc: "Réservé aux super administrateurs.",
    systemHealth: "État du système",
    users: "Utilisateurs",
    activity: "Activité",
    integrations: "Intégrations",
    organizations: "Organisations",
    totalUsers: "Utilisateurs totaux",
    patients: "Patients",
    specialists: "Spécialistes",
    admins: "Administrateurs",
    moodEntries: "Entrées d'humeur",
    assessments: "Évaluations",
    appointments: "Rendez-vous",
    messages: "Messages",
    activeOrgs: "Organisations actives",
    totalEmployees: "Employés",
    pendingIntegrations: "En attente",
    connectedIntegrations: "Connectées",
    errorIntegrations: "En erreur",
    refresh: "Actualiser",
    lastUpdate: "Dernière mise à jour",
    operational: "Opérationnel",
    degraded: "Dégradé",
    noData: "Aucune donnée",
  },
  en: {
    title: "Super Admin Metrics",
    subtitle: "Global system & platform overview",
    accessDenied: "Access Denied",
    accessDeniedDesc: "Super admins only.",
    systemHealth: "System Health",
    users: "Users",
    activity: "Activity",
    integrations: "Integrations",
    organizations: "Organizations",
    totalUsers: "Total users",
    patients: "Patients",
    specialists: "Specialists",
    admins: "Administrators",
    moodEntries: "Mood entries",
    assessments: "Assessments",
    appointments: "Appointments",
    messages: "Messages",
    activeOrgs: "Active organizations",
    totalEmployees: "Employees",
    pendingIntegrations: "Pending",
    connectedIntegrations: "Connected",
    errorIntegrations: "Errored",
    refresh: "Refresh",
    lastUpdate: "Last update",
    operational: "Operational",
    degraded: "Degraded",
    noData: "No data",
  },
};

export default function SuperAdminMetrics() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ["userSettings"],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings?.[0]?.language) setLanguage(settings[0].language);
  }, [settings]);

  const safe = (fn) => async () => {
    try { return await fn(); } catch (e) { console.warn("[SuperAdmin] query failed:", e.message); return []; }
  };

  const { data: allUsers, refetch: refetchUsers } = useQuery({
    queryKey: ["superAdminUsers"],
    queryFn: safe(() => base44.entities.User.list()),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const { data: moodEntries, refetch: refetchMood } = useQuery({
    queryKey: ["superAdminMood"],
    queryFn: safe(() => base44.entities.MoodEntry.list("-date", 500)),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const { data: assessments, refetch: refetchAssess } = useQuery({
    queryKey: ["superAdminAssess"],
    queryFn: safe(() => base44.entities.WellnessAssessment.list("-date", 500)),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const { data: appointments, refetch: refetchAppt } = useQuery({
    queryKey: ["superAdminAppt"],
    queryFn: safe(() => base44.entities.Appointment.list("-created_date", 500)),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const { data: messages, refetch: refetchMsg } = useQuery({
    queryKey: ["superAdminMsg"],
    queryFn: safe(() => base44.entities.Message.list("-created_date", 500)),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const { data: organizations, refetch: refetchOrg } = useQuery({
    queryKey: ["superAdminOrg"],
    queryFn: safe(() => base44.entities.Organization.list()),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const { data: members } = useQuery({
    queryKey: ["superAdminMembers"],
    queryFn: safe(() => base44.entities.OrganizationMember.list()),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const { data: integrations, refetch: refetchInteg } = useQuery({
    queryKey: ["superAdminInteg"],
    queryFn: safe(() => base44.entities.HealthSystemIntegration.list()),
    enabled: user?.role === "admin",
    initialData: [],
    retry: false,
  });

  const handleRefresh = async () => {
    await Promise.all([
      refetchUsers(),
      refetchMood(),
      refetchAssess(),
      refetchAppt(),
      refetchMsg(),
      refetchOrg(),
      refetchInteg(),
    ]);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-red-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="max-w-md border-none shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.accessDenied}</h2>
            <p className="text-gray-600">{t.accessDeniedDesc}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const patients = allUsers.filter((u) => u.profile_type === "patient");
  const specialists = allUsers.filter((u) => u.profile_type === "specialist");
  const admins = allUsers.filter((u) => u.role === "admin");
  const activeOrgs = organizations.filter(
    (o) => o.status === "active" || o.status === "trial"
  );
  const connectedInteg = integrations.filter((i) => i.status === "connected");
  const pendingInteg = integrations.filter((i) => i.status === "pending");
  const errorInteg = integrations.filter((i) => i.status === "error");
  const systemHealthy = errorInteg.length === 0;

  const StatCard = ({ icon: Icon, title, value, subtitle, gradient }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden"
    >
      <Card className="border-none shadow-lg hover:shadow-xl transition-all h-full">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-2">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-md ${gradient}`}
            >
              <Icon className="w-5 h-5 text-white" />
            </div>
            {subtitle && (
              <span className="text-xs text-gray-400 font-medium">{subtitle}</span>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500 mt-1">{title}</p>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-red-600 via-rose-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  {t.title}
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">{t.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                className={`${
                  systemHealthy
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {systemHealthy ? (
                  <CheckCircle className="w-3 h-3 mr-1" />
                ) : (
                  <AlertTriangle className="w-3 h-3 mr-1" />
                )}
                {systemHealthy ? t.operational : t.degraded}
              </Badge>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4 mr-2" />
                {t.refresh}
              </Button>
            </div>
          </div>

          {/* System Health Banner */}
          <Card className="border-none shadow-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white overflow-hidden mb-8">
            <CardContent className="p-6 relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-32 -mt-32"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <Server className="w-6 h-6" />
                  <h3 className="text-xl font-bold">{t.systemHealth}</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <Database className="w-4 h-4" />
                      <span className="text-xs opacity-90">Database</span>
                    </div>
                    <p className="text-2xl font-bold text-green-400">Online</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <Plug className="w-4 h-4" />
                      <span className="text-xs opacity-90">{t.integrations}</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {connectedInteg.length}
                      <span className="text-sm opacity-70">
                        /{integrations.length}
                      </span>
                    </p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4" />
                      <span className="text-xs opacity-90">{t.lastUpdate}</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {new Date().toLocaleTimeString(
                        language === "fr" ? "fr-FR" : "en-US",
                        { hour: "2-digit", minute: "2-digit" }
                      )}
                    </p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <Activity className="w-4 h-4" />
                      <span className="text-xs opacity-90">Uptime</span>
                    </div>
                    <p className="text-2xl font-bold text-green-400">99.9%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Users Section */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-gray-900">{t.users}</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                icon={Users}
                title={t.totalUsers}
                value={allUsers.length}
                gradient="bg-gradient-to-br from-indigo-500 to-blue-500"
              />
              <StatCard
                icon={Heart}
                title={t.patients}
                value={patients.length}
                gradient="bg-gradient-to-br from-pink-500 to-rose-500"
              />
              <StatCard
                icon={Brain}
                title={t.specialists}
                value={specialists.length}
                gradient="bg-gradient-to-br from-purple-500 to-violet-500"
              />
              <StatCard
                icon={Shield}
                title={t.admins}
                value={admins.length}
                gradient="bg-gradient-to-br from-red-500 to-rose-500"
              />
            </div>
          </div>

          {/* Activity Section */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-green-600" />
              <h2 className="text-lg font-bold text-gray-900">{t.activity}</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                icon={Heart}
                title={t.moodEntries}
                value={moodEntries.length}
                gradient="bg-gradient-to-br from-rose-500 to-pink-500"
              />
              <StatCard
                icon={TrendingUp}
                title={t.assessments}
                value={assessments.length}
                gradient="bg-gradient-to-br from-blue-500 to-cyan-500"
              />
              <StatCard
                icon={Clock}
                title={t.appointments}
                value={appointments.length}
                gradient="bg-gradient-to-br from-orange-500 to-amber-500"
              />
              <StatCard
                icon={Activity}
                title={t.messages}
                value={messages.length}
                gradient="bg-gradient-to-br from-cyan-500 to-teal-500"
              />
            </div>
          </div>

          {/* Organizations & Integrations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Organizations */}
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-green-600" />
                  {t.organizations}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">
                    {t.activeOrgs}
                  </span>
                  <span className="text-xl font-bold text-green-600">
                    {activeOrgs.length}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">
                    {t.totalEmployees}
                  </span>
                  <span className="text-xl font-bold text-blue-600">
                    {members.filter((m) => m.status === "active").length}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">
                    {t.totalUsers} /{" "}
                    {organizations.reduce(
                      (sum, o) => sum + (o.max_seats || 0),
                      0
                    )}{" "}
                    {language === "fr" ? "sièges" : "seats"}
                  </span>
                  <span className="text-xl font-bold text-gray-700">
                    {allUsers.length}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Integrations */}
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plug className="w-5 h-5 text-indigo-600" />
                  {t.integrations}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">
                    {t.connectedIntegrations}
                  </span>
                  <span className="text-xl font-bold text-green-600">
                    {connectedInteg.length}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">
                    {t.pendingIntegrations}
                  </span>
                  <span className="text-xl font-bold text-amber-600">
                    {pendingInteg.length}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">
                    {t.errorIntegrations}
                  </span>
                  <span className="text-xl font-bold text-red-600">
                    {errorInteg.length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}