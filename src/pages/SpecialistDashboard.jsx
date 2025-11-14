
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MessageSquare, Users, TrendingUp, AlertCircle, Settings, MessageCircle, ArrowLeft, ArrowRight } from "lucide-react";
import UpcomingAppointments from "../components/specialist/UpcomingAppointments";
import PatientInvitations from "../components/specialist/PatientInvitations";
import PracticeStats from "../components/specialist/PracticeStats";
import AvailabilityCalendar from "../components/specialist/AvailabilityCalendar";
import PerformanceAnalytics from "../components/specialist/PerformanceAnalytics";
import ReminderSettings from "../components/specialist/ReminderSettings";
import PatientInvitationGenerator from "../components/specialist/PatientInvitationGenerator";
import AdvancedAnalytics from "../components/specialist/AdvancedAnalytics";
import PatientProgressOverview from "../components/specialist/PatientProgressOverview";
import AISessionNotesGenerator from "../components/specialist/AISessionNotesGenerator";
import PatientTracking from "../components/specialist/PatientTracking";

// New Interactive Widgets
import DashboardCustomizer from "../components/specialist/DashboardCustomizer";
import QuickStatsWidget from "../components/specialist/widgets/QuickStatsWidget";
import UpcomingAppointmentsWidget from "../components/specialist/widgets/UpcomingAppointmentsWidget";
import UrgentTasksWidget from "../components/specialist/widgets/UrgentTasksWidget";
import PatientMoodTrendWidget from "../components/specialist/widgets/PatientMoodTrendWidget";
import PatientAlertWidget from "../components/specialist/widgets/PatientAlertWidget";
import RecentActivityWidget from "../components/specialist/widgets/RecentActivityWidget";

import { fr, enUS } from "date-fns/locale";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { PageTransition, ScaleIn, ListItemTransition } from "../components/ui/page-transition";
import { SkeletonCard } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

const translations = {
  fr: {
    welcome: "Bienvenue",
    subtitle: "Gérez votre pratique professionnelle",
    appointments: "Rendez-vous",
    messages: "Messages",
    patients: "Patients",
    consultations: "Consultations",
    accessDenied: "Accès restreint",
    specialistsOnly: "Ce tableau de bord est réservé aux spécialistes.",
    quickActions: "Actions rapides",
    viewMessages: "Voir les messages",
    viewCommunity: "Voir la communauté",
    manageProfile: "Gérer mon profil",
    community: "Communauté",
    myPatients: "Mes patients",
    thisWeek: "Cette semaine",
    thisMonth: "Ce mois"
  },
  en: {
    welcome: "Welcome",
    subtitle: "Manage your professional practice",
    appointments: "Appointments",
    messages: "Messages",
    patients: "Patients",
    consultations: "Consultations",
    accessDenied: "Access Restricted",
    specialistsOnly: "This dashboard is reserved for specialists.",
    quickActions: "Quick Actions",
    viewMessages: "View messages",
    viewCommunity: "View community",
    manageProfile: "Manage my profile",
    community: "Community",
    myPatients: "My Patients",
    thisWeek: "This week",
    thisMonth: "This month"
  }
};

const defaultLayout = [
  { id: 'quickStats', visible: true, order: 0 },
  { id: 'upcomingAppointments', visible: true, order: 1 },
  { id: 'urgentTasks', visible: true, order: 2 },
  { id: 'patientMoodTrend', visible: true, order: 3 },
  { id: 'patientAlerts', visible: true, order: 4 },
  { id: 'recentActivity', visible: true, order: 5 },
  { id: 'patientList', visible: true, order: 6 },
  { id: 'analytics', visible: true, order: 7 }
];

export default function SpecialistDashboard() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [widgetLayout, setWidgetLayout] = useState(defaultLayout);
  const queryClient = useQueryClient();
  
  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: therapistProfile } = useQuery({
    queryKey: ['therapistProfile', user?.email],
    queryFn: () => base44.entities.Therapist.filter({ created_by: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: appointments, refetch: refetchAppointments, isLoading: loadingAppointments } = useQuery({
    queryKey: ['myAppointments', user?.email],
    queryFn: () => base44.entities.Appointment.filter({ specialist_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: patientLinks, refetch: refetchLinks } = useQuery({
    queryKey: ['patientLinks', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ therapist_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: invitations, refetch: refetchInvitations } = useQuery({
    queryKey: ['invitations', user?.email],
    queryFn: () => base44.entities.PatientInvitation.filter({ therapist_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: conversations, refetch: refetchConversations } = useQuery({
    queryKey: ['conversations', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const convs = await base44.entities.Conversation.list('-last_message_date');
      return convs.filter(c => c.specialist_email === user.email);
    },
    enabled: !!user?.email,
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
    if (settings && settings[0]?.dashboard_layout) {
      setWidgetLayout(settings[0].dashboard_layout);
    }
  }, [settings]);

  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const isSpecialist = user?.profile_type === 'specialist';

  const handleRefresh = async () => {
    await Promise.all([
      refetchAppointments(),
      refetchLinks(),
      refetchInvitations(),
      refetchConversations()
    ]);
  };

  if (user && !isSpecialist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.accessDenied}</h2>
              <p className="text-gray-600 text-lg">{t.specialistsOnly}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const upcomingAppointments = appointments.filter(
    apt => (apt.status === 'confirmed' || apt.status === 'pending') && new Date(apt.appointment_date) >= new Date()
  ).sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const completedAppointments = appointments.filter(apt => apt.status === 'completed');
  const pendingInvitations = invitations.filter(inv => inv.status === 'pending');
  const activePatients = patientLinks.filter(link => link.status === 'active');
  const unreadMessages = conversations.reduce((sum, conv) => sum + (conv.unread_count_specialist || 0), 0);

  // Calculate trends
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  
  const thisWeekApts = appointments.filter(a => new Date(a.created_date) >= oneWeekAgo).length;
  const lastWeekApts = appointments.filter(a => 
    new Date(a.created_date) >= twoWeeksAgo && new Date(a.created_date) < oneWeekAgo
  ).length;
  const aptTrend = lastWeekApts > 0 ? Math.round(((thisWeekApts - lastWeekApts) / lastWeekApts) * 100) : 0;

  const patientEmails = activePatients.map(p => p.patient_email);

  if (selectedPatient) {
    return (
      <PageTransition variant="slideLeft">
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 safe-bottom">
          <div className="max-w-7xl mx-auto">
            <Button
              variant="ghost"
              onClick={() => setSelectedPatient(null)}
              className="mb-6 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour au tableau de bord
            </Button>

            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Suivi de {selectedPatient.patient_name}
              </h1>
              <p className="text-gray-600">{selectedPatient.patient_email}</p>
            </div>

            <PatientTracking 
              patientEmail={selectedPatient.patient_email}
              language={language}
            />
          </div>
        </div>
      </PageTransition>
    );
  }

  // Organize widgets by layout
  const visibleWidgets = widgetLayout
    .filter(w => w.visible)
    .sort((a, b) => a.order - b.order);

  const renderWidget = (widgetId) => {
    switch(widgetId) {
      case 'quickStats':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" key={widgetId}>
            <QuickStatsWidget
              icon={Calendar}
              label={t.appointments}
              value={upcomingAppointments.length}
              subValue={`${thisWeekApts} ${t.thisWeek}`}
              trend={aptTrend}
              gradient="from-blue-400 to-cyan-500"
              onClick={() => window.location.href = '/Appointments'}
            />
            <QuickStatsWidget
              icon={MessageSquare}
              label={t.messages}
              value={unreadMessages}
              gradient="from-purple-400 to-pink-500"
              onClick={() => window.location.href = '/Messages'}
            />
            <QuickStatsWidget
              icon={Users}
              label={t.patients}
              value={activePatients.length}
              gradient="from-green-400 to-emerald-500"
            />
            <QuickStatsWidget
              icon={TrendingUp}
              label={t.consultations}
              value={completedAppointments.length}
              subValue={t.thisMonth}
              gradient="from-orange-400 to-red-500"
            />
          </div>
        );
      
      case 'upcomingAppointments':
        return (
          <UpcomingAppointmentsWidget
            key={widgetId}
            appointments={upcomingAppointments}
            language={language}
          />
        );
      
      case 'urgentTasks':
        return (
          <UrgentTasksWidget
            key={widgetId}
            appointments={appointments}
            invitations={pendingInvitations}
            conversations={conversations}
            language={language}
          />
        );
      
      case 'patientMoodTrend':
        return (
          <PatientMoodTrendWidget
            key={widgetId}
            patientEmails={patientEmails}
            language={language}
          />
        );
      
      case 'patientAlerts':
        return (
          <PatientAlertWidget
            key={widgetId}
            patientEmails={patientEmails}
            language={language}
            onViewPatient={setSelectedPatient}
          />
        );
      
      case 'recentActivity':
        return (
          <RecentActivityWidget
            key={widgetId}
            appointments={appointments}
            patientLinks={activePatients}
            conversations={conversations}
            language={language}
          />
        );
      
      case 'patientList':
        return (
          <Card key={widgetId} className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                {t.myPatients}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {activePatients.slice(0, 8).map((link, idx) => (
                  <motion.div
                    key={link.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => setSelectedPatient(link)}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">
                          {link.patient_name?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{link.patient_name || link.patient_email}</p>
                        <p className="text-sm text-gray-600">
                          {format(new Date(link.linked_date), "d MMM yyyy", { locale })}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPatient(link);
                      }}
                    >
                      Voir
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      
      case 'analytics':
        return (
          <div key={widgetId} className="space-y-6">
            <AdvancedAnalytics
              appointments={appointments}
              patients={activePatients}
              language={language}
            />
            <PerformanceAnalytics
              appointments={appointments}
              patients={activePatients}
              therapistProfile={therapistProfile[0]}
              language={language}
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                  {t.welcome} {user?.full_name ? `, Dr. ${user.full_name.split(' ')[0]}` : ''} 👨‍⚕️
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            {/* Dashboard Customizer */}
            <ScaleIn delay={0.1}>
              <DashboardCustomizer
                language={language}
                onLayoutChange={setWidgetLayout}
              />
            </ScaleIn>

            {/* Quick Actions */}
            <ScaleIn delay={0.2}>
              <Card className="border-none shadow-xl mb-8 overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-xl font-bold">{t.quickActions}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      onClick={() => window.location.href = '/Messages'}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white min-w-[150px] active:scale-95"
                    >
                      <MessageCircle className="w-5 h-5 mr-2" />
                      {t.messages}
                    </Button>
                    <Button
                      onClick={() => window.location.href = '/Agenda'}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white min-w-[150px] active:scale-95"
                    >
                      <Calendar className="w-5 h-5 mr-2" />
                      Agenda
                    </Button>
                    <Button
                      onClick={() => window.location.href = '/PracticeManagement'}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white min-w-[150px] active:scale-95"
                    >
                      <Settings className="w-5 h-5 mr-2" />
                      Gestion
                    </Button>
                    <PatientInvitationGenerator
                      language={language}
                      user={user}
                      therapistProfile={therapistProfile[0]}
                    />
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>

            {/* Customizable Widgets Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {visibleWidgets.map((widget, index) => {
                const widgetComponent = renderWidget(widget.id);
                
                return (
                  <ScaleIn key={widget.id} delay={0.3 + (index * 0.05)}>
                    {widget.id === 'quickStats' && (
                      <div className="lg:col-span-3">{widgetComponent}</div>
                    )}
                    {widget.id === 'analytics' && (
                      <div className="lg:col-span-3">{widgetComponent}</div>
                    )}
                    {widget.id === 'patientList' && (
                      <div className="lg:col-span-2">{widgetComponent}</div>
                    )}
                    {!['quickStats', 'analytics', 'patientList'].includes(widget.id) && widgetComponent}
                  </ScaleIn>
                );
              })}
            </div>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}
