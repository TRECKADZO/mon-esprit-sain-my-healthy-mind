import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MessageSquare, Users, TrendingUp, AlertCircle, Settings, MessageCircle, ArrowLeft, ArrowRight, Stethoscope } from "lucide-react";
import UpcomingAppointments from "../components/specialist/UpcomingAppointments";
import PatientInvitations from "../components/specialist/PatientInvitations";
import PracticeStats from "../components/specialist/PracticeStats";
import AvailabilityCalendar from "../components/specialist/AvailabilityCalendar";
import PerformanceAnalytics from "../components/specialist/PerformanceAnalytics";
import ReminderSettings from "../components/specialist/ReminderSettings";
import PatientInvitationGenerator from "../components/specialist/PatientInvitationGenerator";
import SpecialistInvitationCode from "../components/specialist/SpecialistInvitationCode";
import AdvancedAnalytics from "../components/specialist/AdvancedAnalytics";
import PatientProgressOverview from "../components/specialist/PatientProgressOverview";
import AISessionNotesGenerator from "../components/specialist/AISessionNotesGenerator";
import PatientTracking from "../components/specialist/PatientTracking";
import PatientManagement from "../components/specialist/PatientManagement";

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
  { id: 'patientManagement', visible: true, order: 1 },
  { id: 'upcomingAppointments', visible: true, order: 2 },
  { id: 'urgentTasks', visible: true, order: 3 },
  { id: 'patientMoodTrend', visible: true, order: 4 },
  { id: 'patientAlerts', visible: true, order: 5 },
  { id: 'recentActivity', visible: true, order: 6 },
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

  const { data: userInvitation } = useQuery({
    queryKey: ['userInvitation', user?.email],
    queryFn: async () => {
      const invites = await base44.entities.PatientInvitation.filter({ therapist_email: user.email });
      let invitation = invites[0];
      
      // Create invitation if doesn't exist (secure token)
      if (!invitation && user?.email && user?.full_name) {
        const tokenResponse = await base44.asServiceRole.functions.invoke('generateSecureToken', {
          type: 'patient_invitation',
          length: 12
        });
        
        if (tokenResponse.data?.success) {
          invitation = await base44.entities.PatientInvitation.create({
            therapist_email: user.email,
            therapist_name: user.full_name,
            invitation_token: tokenResponse.data.token,
            created_at: new Date().toISOString()
          });
        }
      }
      
      return invitation;
    },
    enabled: !!user?.email && !!user?.full_name,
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
        if (!currentUser) {
          window.location.href = '/Home';
          return;
        }
        setUser(currentUser);

        // Redirect non-specialists
        if (currentUser.profile_type !== 'specialist') {
          window.location.href = '/Dashboard';
          return;
        }
      } catch (error) {
        console.error("Error loading user:", error);
        window.location.href = '/Home';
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

  // Check if specialist profile is complete
  const needsProfileSetup = user && isSpecialist && (!therapistProfile || therapistProfile.length === 0);
  
  // Debug log
  if (user && isSpecialist) {
    console.log('SpecialistDashboard - Profile check:', { 
      hasUser: !!user, 
      isSpecialist, 
      therapistProfile: therapistProfile?.length,
      needsProfileSetup 
    });
  }

  // Loading state
  if (!user || loadingAppointments) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <Stethoscope className="w-8 h-8 text-white animate-pulse" />
            </div>
            <p className="text-gray-600">{t.loading}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (needsProfileSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 flex items-center justify-center">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Settings className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                {language === 'fr' ? 'Complétez votre profil' : 'Complete your profile'}
              </h2>
              <p className="text-gray-600 text-lg mb-8">
                {language === 'fr' 
                  ? 'Vous devez compléter votre profil professionnel pour accéder à votre cabinet.'
                  : 'You must complete your professional profile to access your practice dashboard.'
                }
              </p>
              <Button
                onClick={() => window.location.href = createPageUrl('SpecialistProfileSetup')}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-6 text-lg"
              >
                {language === 'fr' ? 'Compléter mon profil' : 'Complete my profile'}
              </Button>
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
  const visibleWidgets = (widgetLayout && widgetLayout.length > 0 ? widgetLayout : defaultLayout)
    .filter(w => w.visible)
    .sort((a, b) => a.order - b.order);

  const renderWidget = (widgetId) => {
    try {
      console.log('Rendering widget:', widgetId);
      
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
        
        case 'patientManagement':
          return (
            <PatientManagement
              key={widgetId}
              language={language}
              specialistEmail={user?.email}
            />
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
    } catch (error) {
      console.error('Error rendering widget:', widgetId, error);
      return (
        <Card key={widgetId} className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-red-600 text-sm">Erreur de chargement du widget: {widgetId}</p>
          </CardContent>
        </Card>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-32 md:pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2">
            {t.welcome} {user?.full_name ? `, Dr. ${user.full_name.split(' ')[0]}` : ''} 👨‍⚕️
          </h1>
          <p className="text-sm md:text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Dashboard Customizer */}
        <div className="mb-6">
          <DashboardCustomizer
            language={language}
            onLayoutChange={setWidgetLayout}
          />
        </div>

        {/* Quick Actions */}
        <Card className="border-none shadow-lg md:shadow-xl mb-6 md:mb-8 overflow-hidden">
          <CardHeader className="pb-3 md:pb-6">
            <CardTitle className="text-base md:text-xl font-bold">{t.quickActions}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 md:gap-3">
              <Button
                onClick={() => window.location.href = '/Messages'}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white active:scale-95 py-5 md:py-2 text-sm md:text-base"
              >
                <MessageCircle className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                {t.messages}
              </Button>
              <Button
                onClick={() => window.location.href = '/Agenda'}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white active:scale-95 py-5 md:py-2 text-sm md:text-base"
              >
                <Calendar className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                Agenda
              </Button>
              <Button
                onClick={() => window.location.href = '/PracticeManagement'}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white active:scale-95 py-5 md:py-2 text-sm md:text-base"
              >
                <Settings className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                Gestion
              </Button>
              <div className="col-span-2 md:col-span-1">
                <PatientInvitationGenerator
                  language={language}
                  user={user}
                  therapistProfile={therapistProfile[0]}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invitation Code Display */}
        {userInvitation?.invitation_token && (
          <SpecialistInvitationCode 
            invitationToken={userInvitation.invitation_token}
            language={language}
          />
        )}

        {/* Customizable Widgets Grid */}
        <div className="space-y-6 pb-20">
          {!visibleWidgets || visibleWidgets.length === 0 ? (
            <Card className="border-none shadow-xl">
              <CardContent className="p-8 text-center">
                <p className="text-gray-600">Aucun widget configuré</p>
              </CardContent>
            </Card>
          ) : (
            visibleWidgets.map((widget) => {
              try {
                const widgetComponent = renderWidget(widget.id);
                return <div key={widget.id} className="w-full">{widgetComponent}</div>;
              } catch (error) {
                console.error('Error rendering widget in map:', widget.id, error);
                return (
                  <Card key={widget.id} className="border-red-200 bg-red-50">
                    <CardContent className="p-4">
                      <p className="text-red-600 text-sm">Erreur: {widget.id}</p>
                    </CardContent>
                  </Card>
                );
              }
            })
          )}
        </div>
      </div>
    </div>
  );
}