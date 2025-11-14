import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Calendar, 
  MessageCircle, 
  Heart, 
  Sparkles, 
  Target,
  BookOpen,
  ClipboardCheck,
  ChevronRight,
  BarChart3,
  Award
} from "lucide-react";
import { motion } from "framer-motion";
import AppointmentCard from "../components/appointments/AppointmentCard";
import PatientAppointmentCalendar from "../components/appointments/PatientAppointmentCalendar";
import EnhancedBookingModal from "../components/appointments/EnhancedBookingModal";
import PersonalizedDashboard from "../components/portal/PersonalizedDashboard";
import HealthMetricsTracker from "../components/portal/HealthMetricsTracker";
import ExerciseProgress from "../components/portal/ExerciseProgress";
import QuickMessaging from "../components/portal/QuickMessaging";
import GamificationWidget from "../components/gamification/GamificationWidget";

const translations = {
  fr: {
    title: "Mon Portail",
    subtitle: "Votre espace santé personnalisé",
    overview: "Vue d'ensemble",
    appointments: "Rendez-vous",
    health: "Santé",
    progress: "Progrès",
    messages: "Messages",
    bookAppointment: "Réserver",
    noAppointments: "Aucun RDV",
    viewCalendar: "Voir calendrier",
    upcomingTab: "À venir",
    pastTab: "Passés",
    cancelledTab: "Annulés"
  },
  en: {
    title: "My Portal",
    subtitle: "Your personalized health space",
    overview: "Overview",
    appointments: "Appointments",
    health: "Health",
    progress: "Progress",
    messages: "Messages",
    bookAppointment: "Book",
    noAppointments: "No appointments",
    viewCalendar: "View calendar",
    upcomingTab: "Upcoming",
    pastTab: "Past",
    cancelledTab: "Cancelled"
  }
};

export default function PatientPortal() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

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

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: appointments, refetch: refetchAppointments } = useQuery({
    queryKey: ['appointments', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const all = await base44.entities.Appointment.list('-appointment_date');
      return all.filter(apt => 
        apt.patient_email === user.email || apt.specialist_email === user.email
      );
    },
    enabled: !!user?.email,
    initialData: [],
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  const { data: conversations } = useQuery({
    queryKey: ['conversations', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const convs = await base44.entities.Conversation.list('-last_message_date');
      return convs.filter(c => 
        c.patient_email === user.email || c.specialist_email === user.email
      );
    },
    enabled: !!user?.email,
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

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.list('-created_date'),
    initialData: [],
  });

  const { data: userProgress } = useQuery({
    queryKey: ['userProgress'],
    queryFn: () => base44.entities.UserProgress.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const upcomingAppointments = appointments
    .filter(apt => {
      try {
        if (apt.status === 'cancelled' || apt.status === 'no_show') return false;
        return new Date(apt.appointment_date) > new Date();
      } catch (error) {
        return false;
      }
    })
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const pastAppointments = appointments
    .filter(apt => {
      try {
        if (apt.status !== 'completed') return false;
        return new Date(apt.appointment_date) <= new Date();
      } catch (error) {
        return false;
      }
    })
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const cancelledAppointments = appointments
    .filter(apt => apt.status === 'cancelled' || apt.status === 'no_show')
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const activePlan = treatmentPlans.find(p => p.status === 'active');

  return (
    <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="w-full bg-white/95 backdrop-blur-lg border-b border-gray-200 px-3 py-3 mb-4 sticky top-0 z-10">
        <div className="w-full max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-gray-900 truncate flex items-center gap-2">
                <User className="w-5 h-5 text-blue-500 flex-shrink-0" />
                <span className="truncate">{t.title}</span>
              </h1>
              <p className="text-xs text-gray-600 truncate">{t.subtitle}</p>
            </div>
            <Button 
              onClick={() => setShowBookingModal(true)} 
              className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-9 text-xs px-3 flex-shrink-0"
              size="sm"
            >
              <Calendar className="w-3.5 h-3.5 md:mr-1" />
              <span className="hidden md:inline">{t.bookAppointment}</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-3 pb-24">
        {/* Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <div className="w-full overflow-x-auto pb-2 -mx-3 px-3 mb-4">
            <TabsList className="inline-flex w-auto min-w-full bg-white shadow-lg rounded-xl h-auto p-1 gap-0.5">
              <TabsTrigger value="overview" className="text-xs py-2 px-3 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                {t.overview}
              </TabsTrigger>
              <TabsTrigger value="appointments" className="text-xs py-2 px-3 whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                {t.appointments}
              </TabsTrigger>
              <TabsTrigger value="health" className="text-xs py-2 px-3 whitespace-nowrap">
                <BarChart3 className="w-3.5 h-3.5 mr-1" />
                {t.health}
              </TabsTrigger>
              <TabsTrigger value="progress" className="text-xs py-2 px-3 whitespace-nowrap">
                <Award className="w-3.5 h-3.5 mr-1" />
                {t.progress}
              </TabsTrigger>
              <TabsTrigger value="messages" className="text-xs py-2 px-3 whitespace-nowrap">
                <MessageCircle className="w-3.5 h-3.5 mr-1" />
                {t.messages}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 mt-0">
            <PersonalizedDashboard
              language={language}
              user={user}
              appointments={upcomingAppointments}
              conversations={conversations}
              goals={goals}
              userProgress={userProgress}
              moodEntries={moodEntries}
              assessments={assessments}
            />
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-3 mt-0">
            <Tabs defaultValue="upcoming" className="w-full">
              <TabsList className="grid grid-cols-3 w-full bg-white shadow-md h-auto p-0.5">
                <TabsTrigger value="upcoming" className="text-xs py-2">
                  {t.upcomingTab} ({upcomingAppointments.length})
                </TabsTrigger>
                <TabsTrigger value="past" className="text-xs py-2">
                  {t.pastTab} ({pastAppointments.length})
                </TabsTrigger>
                <TabsTrigger value="cancelled" className="text-xs py-2">
                  {t.cancelledTab} ({cancelledAppointments.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="mt-3 space-y-2">
                {upcomingAppointments.length > 0 ? (
                  upcomingAppointments.map(apt => (
                    <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                  ))
                ) : (
                  <Card className="border-none shadow-md">
                    <CardContent className="p-8 text-center">
                      <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-400 text-xs mb-4">{t.noAppointments}</p>
                      <Button 
                        onClick={() => setShowBookingModal(true)} 
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-9 text-xs"
                      >
                        {t.bookAppointment}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="past" className="mt-3 space-y-2">
                {pastAppointments.map(apt => (
                  <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                ))}
              </TabsContent>

              <TabsContent value="cancelled" className="mt-3 space-y-2">
                {cancelledAppointments.map(apt => (
                  <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                ))}
              </TabsContent>
            </Tabs>

            <Button 
              variant="outline" 
              size="sm"
              className="w-full h-10 text-xs"
              onClick={() => window.location.href = '/Appointments'}
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t.viewCalendar}
            </Button>
          </TabsContent>

          {/* Health Metrics Tab */}
          <TabsContent value="health" className="space-y-4 mt-0">
            <HealthMetricsTracker 
              language={language}
              moodEntries={moodEntries}
            />
          </TabsContent>

          {/* Progress & Gamification Tab */}
          <TabsContent value="progress" className="space-y-4 mt-0">
            <GamificationWidget language={language} />
            <ExerciseProgress 
              language={language}
              treatmentPlan={activePlan}
              userProgress={userProgress}
            />
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-4 mt-0">
            <QuickMessaging
              language={language}
              user={user}
              conversations={conversations}
            />
          </TabsContent>
        </Tabs>
      </div>

      {showBookingModal && (
        <EnhancedBookingModal
          open={showBookingModal}
          onClose={() => {
            setShowBookingModal(false);
            refetchAppointments();
          }}
          language={language}
        />
      )}
    </div>
  );
}