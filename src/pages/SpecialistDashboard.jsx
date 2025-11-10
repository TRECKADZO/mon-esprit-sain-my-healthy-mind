
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MessageSquare, Users, TrendingUp, AlertCircle, Settings, MessageCircle } from "lucide-react"; // Added MessageCircle
import UpcomingAppointments from "../components/specialist/UpcomingAppointments";
import PatientInvitations from "../components/specialist/PatientInvitations";
import PracticeStats from "../components/specialist/PracticeStats";
import AvailabilityCalendar from "../components/specialist/AvailabilityCalendar";
import PatientManagement from "../components/specialist/PatientManagement";
import PerformanceAnalytics from "../components/specialist/PerformanceAnalytics";
import ReminderSettings from "../components/specialist/ReminderSettings";
import PatientInvitationGenerator from "../components/specialist/PatientInvitationGenerator"; // New import
import AdvancedAnalytics from "../components/specialist/AdvancedAnalytics";
import PatientProgressOverview from "../components/specialist/PatientProgressOverview";
import AISessionNotesGenerator from "../components/specialist/AISessionNotesGenerator";
import SpecialistCollaboration from "../components/specialist/SpecialistCollaboration";

const translations = {
  fr: {
    welcome: "Bienvenue",
    subtitle: "Gérez votre pratique professionnelle",
    appointments: "Rendez-vous",
    messages: "Messages", // Updated text
    patients: "Patients",
    consultations: "Consultations",
    accessDenied: "Accès restreint",
    specialistsOnly: "Ce tableau de bord est réservé aux spécialistes.",
    quickActions: "Actions rapides",
    viewMessages: "Voir les messages",
    viewCommunity: "Voir la communauté",
    manageProfile: "Gérer mon profil",
    community: "Communauté" // New translation
  },
  en: {
    welcome: "Welcome",
    subtitle: "Manage your professional practice",
    appointments: "Appointments",
    messages: "Messages", // Updated text
    patients: "Patients",
    consultations: "Consultations",
    accessDenied: "Access Restricted",
    specialistsOnly: "This dashboard is reserved for specialists.",
    quickActions: "Quick Actions",
    viewMessages: "View messages",
    viewCommunity: "View community",
    manageProfile: "Manage my profile",
    community: "Community" // New translation
  }
};

export default function SpecialistDashboard() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);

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

  const { data: appointments } = useQuery({
    queryKey: ['myAppointments', user?.email],
    queryFn: () => base44.entities.Appointment.filter({ specialist_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinks', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ therapist_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: invitations } = useQuery({
    queryKey: ['invitations', user?.email],
    queryFn: () => base44.entities.PatientInvitation.filter({ therapist_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: conversations } = useQuery({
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
  }, [settings]);

  const t = translations[language];
  const isSpecialist = user?.profile_type === 'specialist';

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
    apt => apt.status === 'confirmed' || apt.status === 'pending'
  ).filter(
    apt => new Date(apt.appointment_date) >= new Date()
  ).sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const completedAppointments = appointments.filter(apt => apt.status === 'completed');
  
  const pendingInvitations = invitations.filter(inv => inv.status === 'pending');
  const activePatients = patientLinks.filter(link => link.status === 'active');

  const unreadMessages = conversations.reduce((sum, conv) => sum + (conv.unread_count_specialist || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            {t.welcome} {user?.full_name ? `, Dr. ${user.full_name.split(' ')[0]}` : ''} 👨‍⚕️
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{upcomingAppointments.length}</p>
                  <p className="text-sm text-gray-600">{t.appointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <MessageSquare className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{unreadMessages}</p>
                  <p className="text-sm text-gray-600">{t.messages}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{activePatients.length}</p>
                  <p className="text-sm text-gray-600">{t.patients}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-orange-50 to-red-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{completedAppointments.length}</p>
                  <p className="text-sm text-gray-600">{t.consultations}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-none shadow-xl mb-8">
          <CardHeader>
            <CardTitle className="text-xl font-bold">{t.quickActions}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => window.location.href = '/Messages'}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white min-w-[150px]"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                {t.messages}
              </Button>
              <Button
                onClick={() => window.location.href = '/Community'}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white min-w-[150px]"
              >
                <Users className="w-5 h-5 mr-2" />
                {t.community}
              </Button>
              <PatientInvitationGenerator
                language={language}
                user={user}
                therapistProfile={therapistProfile[0]}
              />
            </div>
          </CardContent>
        </Card>

        {/* Specialist Collaboration */}
        <div className="mb-8">
          <SpecialistCollaboration
            specialistEmail={user?.email}
            language={language}
          />
        </div>

        {/* Patient Progress Overview */}
        <div className="mb-8">
          <PatientProgressOverview
            specialistEmail={user?.email}
            language={language}
          />
        </div>

        {/* AI Session Notes Generator */}
        <div className="mb-8">
          <AISessionNotesGenerator
            specialistEmail={user?.email}
            language={language}
          />
        </div>

        {/* Advanced Analytics */}
        <div className="mb-8">
          <AdvancedAnalytics
            appointments={appointments}
            patients={activePatients}
            language={language}
          />
        </div>

        {/* Performance Analytics */}
        <div className="mb-8">
          <PerformanceAnalytics
            appointments={appointments}
            patients={activePatients}
            therapistProfile={therapistProfile[0]}
            language={language}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <UpcomingAppointments 
              appointments={upcomingAppointments}
              language={language}
            />
            
            <PatientManagement
              language={language}
              specialistEmail={user?.email}
            />
          </div>

          <div className="space-y-6">
            <ReminderSettings
              therapistProfile={therapistProfile[0]}
              language={language}
            />
            
            <PatientInvitations 
              invitations={pendingInvitations}
              language={language}
            />
            
            <AvailabilityCalendar 
              therapistProfile={therapistProfile[0]}
              language={language}
            />
            
            <PracticeStats 
              appointments={appointments}
              patients={activePatients}
              therapistProfile={therapistProfile[0]}
              language={language}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
