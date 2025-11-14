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
  TrendingUp, 
  Clock, 
  Target,
  BookOpen,
  ClipboardCheck,
  ChevronRight,
  ArrowRight
} from "lucide-react";
import { format, parseISO, isFuture } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import AppointmentCard from "../components/appointments/AppointmentCard";
import PatientAppointmentCalendar from "../components/appointments/PatientAppointmentCalendar";
import EnhancedBookingModal from "../components/appointments/EnhancedBookingModal";

const translations = {
  fr: {
    title: "Mon Portail Patient",
    subtitle: "Votre espace santé mentale personnalisé",
    overview: "Vue d'ensemble",
    calendar: "Calendrier",
    appointments: "Rendez-vous",
    healthRecords: "Dossier Santé",
    messages: "Messages",
    goals: "Objectifs",
    resources: "Ressources",
    upcomingAppointments: "Prochains RDV",
    pastAppointments: "RDV Passés",
    cancelledAppointments: "RDV Annulés",
    bookAppointment: "Réserver un RDV",
    noAppointments: "Aucun rendez-vous",
    moodJournal: "Journal d'humeur",
    assessments: "Auto-évaluations",
    treatmentPlans: "Plans de traitement",
    viewMoodJournal: "Voir le journal",
    viewAssessments: "Voir les évaluations",
    takeAssessment: "Faire une évaluation",
    viewPlans: "Voir les plans",
    activeGoals: "Objectifs actifs",
    viewAllGoals: "Voir tous les objectifs",
    recommendedResources: "Ressources recommandées",
    viewAllResources: "Voir toutes les ressources",
    recentMessages: "Messages récents",
    sendMessage: "Envoyer un message",
    stats: {
      totalSessions: "Séances totales",
      nextSession: "Prochain RDV",
      moodAverage: "Humeur moyenne",
      activeGoals: "Objectifs actifs"
    },
    viewDetails: "Voir détails"
  },
  en: {
    title: "My Patient Portal",
    subtitle: "Your personalized mental health space",
    overview: "Overview",
    calendar: "Calendar",
    appointments: "Appointments",
    healthRecords: "Health Records",
    messages: "Messages",
    goals: "Goals",
    resources: "Resources",
    upcomingAppointments: "Upcoming",
    pastAppointments: "Past",
    cancelledAppointments: "Cancelled",
    bookAppointment: "Book Appointment",
    noAppointments: "No appointments",
    moodJournal: "Mood Journal",
    assessments: "Self-Assessments",
    treatmentPlans: "Treatment Plans",
    viewMoodJournal: "View journal",
    viewAssessments: "View assessments",
    takeAssessment: "Take assessment",
    viewPlans: "View plans",
    activeGoals: "Active goals",
    viewAllGoals: "View all goals",
    recommendedResources: "Recommended resources",
    viewAllResources: "View all resources",
    recentMessages: "Recent messages",
    sendMessage: "Send message",
    stats: {
      totalSessions: "Total sessions",
      nextSession: "Next appointment",
      moodAverage: "Average mood",
      activeGoals: "Active goals"
    },
    viewDetails: "View details"
  }
};

export default function PatientPortal() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        console.log("👤 User loaded:", currentUser);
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
      console.log("📅 Fetching appointments for:", user.email);
      const all = await base44.entities.Appointment.list('-appointment_date');
      console.log("📋 All appointments:", all);
      const filtered = all.filter(apt => 
        apt.patient_email === user.email || apt.specialist_email === user.email
      );
      console.log("✅ Filtered appointments:", filtered);
      return filtered;
    },
    enabled: !!user?.email,
    initialData: [],
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  const { data: conversations } = useQuery({
    queryKey: ['conversations', user?.email],
    queryFn: () => base44.entities.Conversation.filter({ patient_email: user?.email }),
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

  const { data: resources } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // CORRECTION ROBUSTE: Parse dates correctement
  const upcomingAppointments = appointments
    .filter(apt => {
      try {
        // Accepter tous les statuts sauf cancelled et no_show
        if (apt.status === 'cancelled' || apt.status === 'no_show') return false;
        
        // Parse la date de manière robuste
        const aptDate = new Date(apt.appointment_date);
        const now = new Date();
        
        console.log(`📊 Appointment ${apt.id}:`, {
          date: apt.appointment_date,
          parsed: aptDate,
          isFuture: aptDate > now,
          status: apt.status
        });
        
        return aptDate > now;
      } catch (error) {
        console.error("❌ Error parsing date for appointment:", apt.id, error);
        return false;
      }
    })
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const pastAppointments = appointments
    .filter(apt => {
      try {
        if (apt.status !== 'completed') return false;
        const aptDate = new Date(apt.appointment_date);
        return aptDate <= new Date();
      } catch (error) {
        return false;
      }
    })
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const cancelledAppointments = appointments
    .filter(apt => apt.status === 'cancelled' || apt.status === 'no_show')
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const completedSessions = appointments.filter(apt => apt.status === 'completed').length;
  const nextSession = upcomingAppointments[0];
  
  console.log("🎯 Next session:", nextSession);
  console.log("📊 Upcoming count:", upcomingAppointments.length);

  const activeGoals = goals.filter(g => g.status === 'active');
  const activePlan = treatmentPlans.find(p => p.status === 'active');

  const avgMood = moodEntries.length > 0 
    ? (moodEntries.reduce((sum, entry) => sum + (entry.overall_intensity || 5), 0) / moodEntries.length).toFixed(1)
    : 0;

  const recentConversations = conversations
    .sort((a, b) => new Date(b.last_message_date || 0) - new Date(a.last_message_date || 0))
    .slice(0, 3);

  const recommendedResources = resources
    .filter(r => {
      const latestAssessment = assessments[0];
      if (latestAssessment) {
        const categories = {
          'PHQ-9': 'depression_support',
          'GAD-7': 'anxiety_relief',
          'PSS': 'stress_management'
        };
        return r.category === categories[latestAssessment.assessment_type];
      }
      return false;
    })
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8">
      {/* Header - Mobile optimized */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-gray-200 px-3 py-3 md:px-8 md:py-6 -mx-3 md:-mx-8 mb-4 md:mb-8">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div>
            <h1 className="text-xl md:text-4xl font-bold text-gray-900 flex items-center gap-2">
              <User className="w-5 h-5 md:w-8 md:h-8 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-xs md:text-base text-gray-600">{t.subtitle}</p>
          </div>
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-base md:text-xl">
              {user?.full_name?.[0]?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Stats Grid - Mobile optimized */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-3 md:p-6">
              <div className="flex flex-col gap-1 md:gap-2">
                <Calendar className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                <div>
                  <p className="text-xl md:text-2xl font-bold text-gray-900">{completedSessions}</p>
                  <p className="text-xs text-gray-600 line-clamp-1">{t.stats.totalSessions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-3 md:p-6">
              <div className="flex flex-col gap-1 md:gap-2">
                <Clock className="w-6 h-6 md:w-8 md:h-8 text-purple-600" />
                <div>
                  <p className="text-base md:text-xl font-bold text-gray-900 truncate">
                    {nextSession ? format(new Date(nextSession.appointment_date), 'd MMM', { locale }) : '-'}
                  </p>
                  <p className="text-xs text-gray-600 line-clamp-1">{t.stats.nextSession}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-3 md:p-6">
              <div className="flex flex-col gap-1 md:gap-2">
                <Heart className="w-6 h-6 md:w-8 md:h-8 text-green-600" />
                <div>
                  <p className="text-xl md:text-2xl font-bold text-gray-900">{avgMood}/10</p>
                  <p className="text-xs text-gray-600 line-clamp-1">{t.stats.moodAverage}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-red-50">
            <CardContent className="p-3 md:p-6">
              <div className="flex flex-col gap-1 md:gap-2">
                <Target className="w-6 h-6 md:w-8 md:h-8 text-orange-600" />
                <div>
                  <p className="text-xl md:text-2xl font-bold text-gray-900">{activeGoals.length}</p>
                  <p className="text-xs text-gray-600 line-clamp-1">{t.stats.activeGoals}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs - Mobile optimized */}
        <Tabs defaultValue="overview" className="space-y-4 md:space-y-6">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 bg-white shadow-lg rounded-xl h-auto p-1 gap-1">
            <TabsTrigger value="overview" className="text-xs md:text-sm py-2 px-1 md:px-3">
              <span className="hidden md:inline">{t.overview}</span>
              <span className="md:hidden">Vue</span>
            </TabsTrigger>
            <TabsTrigger value="calendar" className="text-xs md:text-sm py-2 px-1 md:px-3">
              <span className="hidden md:inline">{t.calendar}</span>
              <span className="md:hidden">Cal.</span>
            </TabsTrigger>
            <TabsTrigger value="appointments" className="text-xs md:text-sm py-2 px-1 md:px-3">
              <span className="hidden md:inline">{t.appointments}</span>
              <span className="md:hidden">RDV</span>
            </TabsTrigger>
            <TabsTrigger value="health" className="text-xs md:text-sm py-2 px-1 md:px-3">
              <span className="hidden md:inline">{t.healthRecords}</span>
              <span className="md:hidden">Santé</span>
            </TabsTrigger>
            <TabsTrigger value="messages" className="text-xs md:text-sm py-2 px-1 md:px-3">
              <span className="hidden md:inline">{t.messages}</span>
              <span className="md:hidden">Msg</span>
            </TabsTrigger>
            <TabsTrigger value="goals" className="text-xs md:text-sm py-2 px-1 md:px-3">
              <span className="hidden md:inline">{t.goals}</span>
              <span className="md:hidden">Obj.</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 gap-4 md:gap-6">
              {/* Upcoming Appointments */}
              <Card className="border-none shadow-xl">
                <CardHeader className="pb-3 md:pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                      <Calendar className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                      {t.upcomingAppointments}
                    </CardTitle>
                    <Button size="sm" variant="ghost" onClick={() => setShowBookingModal(true)} className="h-8 md:h-auto">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {upcomingAppointments.length > 0 ? (
                    <div className="space-y-2 md:space-y-3">
                      {upcomingAppointments.slice(0, 3).map((apt) => (
                        <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 md:py-8">
                      <Calendar className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2 md:mb-3" />
                      <p className="text-gray-400 text-sm md:text-base mb-3 md:mb-4">{t.noAppointments}</p>
                      <Button 
                        onClick={() => setShowBookingModal(true)} 
                        size="sm" 
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-10 md:h-auto"
                      >
                        {t.bookAppointment}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Messages */}
              <Card className="border-none shadow-xl">
                <CardHeader className="pb-3 md:pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                      <MessageCircle className="w-4 h-4 md:w-5 md:h-5 text-purple-500" />
                      {t.recentMessages}
                    </CardTitle>
                    <Button size="sm" variant="ghost" onClick={() => window.location.href = '/Messages'} className="h-8 md:h-auto">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentConversations.length > 0 ? (
                    <div className="space-y-2 md:space-y-3">
                      {recentConversations.map((conv, idx) => (
                        <motion.div
                          key={conv.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg cursor-pointer hover:shadow-md transition-shadow active:scale-95"
                          onClick={() => window.location.href = '/Messages'}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-bold text-sm text-gray-900 truncate flex-1">{conv.specialist_name}</p>
                            {conv.unread_count_patient > 0 && (
                              <Badge className="bg-red-500 text-white text-xs ml-2">{conv.unread_count_patient}</Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 line-clamp-1">{conv.last_message}</p>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 md:py-8">
                      <MessageCircle className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2 md:mb-3" />
                      <p className="text-gray-400 text-sm md:text-base mb-3 md:mb-4">Aucun message</p>
                      <Button size="sm" onClick={() => window.location.href = '/Messages'} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white h-10 md:h-auto">
                        {t.sendMessage}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Access Cards - Mobile optimized */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* Active Goals */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow cursor-pointer active:scale-95" onClick={() => window.location.href = '/Goals'}>
                <CardHeader className="pb-3 md:pb-4">
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <Target className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
                    {t.activeGoals}
                    <Badge className="ml-auto text-xs">{activeGoals.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {activeGoals.length > 0 ? (
                    <div className="space-y-2 md:space-y-3">
                      {activeGoals.slice(0, 3).map((goal) => (
                        <div key={goal.id} className="p-2 md:p-3 bg-orange-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-bold text-xs md:text-sm text-gray-900 line-clamp-1 flex-1">{goal.title}</p>
                            <Badge className="text-xs ml-2">{goal.progress_percentage}%</Badge>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5 md:h-2">
                            <div 
                              className="bg-gradient-to-r from-orange-400 to-red-500 h-1.5 md:h-2 rounded-full"
                              style={{ width: `${goal.progress_percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                      <Button size="sm" variant="ghost" className="w-full h-10 md:h-auto text-xs md:text-sm" onClick={(e) => {e.stopPropagation(); window.location.href = '/Goals';}}>
                        {t.viewAllGoals} <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-2" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-4 md:py-6">
                      <Target className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-400 text-xs md:text-sm">Aucun objectif actif</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recommended Resources */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow cursor-pointer active:scale-95" onClick={() => window.location.href = '/Resources'}>
                <CardHeader className="pb-3 md:pb-4">
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-cyan-500" />
                    {t.recommendedResources}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recommendedResources.length > 0 ? (
                    <div className="space-y-2 md:space-y-3">
                      {recommendedResources.map((resource) => (
                        <div 
                          key={resource.id} 
                          className="p-2 md:p-3 bg-cyan-50 rounded-lg hover:bg-cyan-100 transition-colors cursor-pointer active:scale-95"
                          onClick={(e) => {e.stopPropagation(); window.location.href = `/ResourceDetail?id=${resource.id}`;}}
                        >
                          <p className="font-bold text-xs md:text-sm text-gray-900 line-clamp-1">
                            {language === "fr" ? resource.title_fr : resource.title_en}
                          </p>
                          <Badge className="text-xs mt-1">{resource.type}</Badge>
                        </div>
                      ))}
                      <Button size="sm" variant="ghost" className="w-full h-10 md:h-auto text-xs md:text-sm" onClick={(e) => {e.stopPropagation(); window.location.href = '/Resources';}}>
                        {t.viewAllResources} <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-2" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-4 md:py-6">
                      <BookOpen className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-400 text-xs md:text-sm">Ressources bientôt disponibles</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar">
            <PatientAppointmentCalendar 
              language={language}
              onBookAppointment={() => setShowBookingModal(true)}
            />
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-4 md:space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">Mes Rendez-vous</h2>
              <Button 
                onClick={() => setShowBookingModal(true)} 
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-10 md:h-auto text-xs md:text-base"
                size="sm"
              >
                <Calendar className="w-4 h-4 mr-2" />
                <span className="hidden md:inline">{t.bookAppointment}</span>
                <span className="md:hidden">Réserver</span>
              </Button>
            </div>

            <Tabs defaultValue="upcoming">
              <TabsList className="bg-white shadow-md w-full h-auto">
                <TabsTrigger value="upcoming" className="text-xs md:text-sm flex-1">
                  <span className="hidden md:inline">{t.upcomingAppointments}</span>
                  <span className="md:hidden">À venir</span>
                  <span className="ml-1">({upcomingAppointments.length})</span>
                </TabsTrigger>
                <TabsTrigger value="past" className="text-xs md:text-sm flex-1">
                  <span className="hidden md:inline">{t.pastAppointments}</span>
                  <span className="md:hidden">Passés</span>
                  <span className="ml-1">({pastAppointments.length})</span>
                </TabsTrigger>
                <TabsTrigger value="cancelled" className="text-xs md:text-sm flex-1">
                  <span className="hidden md:inline">{t.cancelledAppointments}</span>
                  <span className="md:hidden">Annulés</span>
                  <span className="ml-1">({cancelledAppointments.length})</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="mt-4 md:mt-6">
                <div className="space-y-3 md:space-y-4">
                  {upcomingAppointments.length > 0 ? (
                    upcomingAppointments.map(apt => (
                      <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                    ))
                  ) : (
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 md:p-12 text-center">
                        <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-base">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="past" className="mt-4 md:mt-6">
                <div className="space-y-3 md:space-y-4">
                  {pastAppointments.length > 0 ? (
                    pastAppointments.map(apt => (
                      <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                    ))
                  ) : (
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 md:p-12 text-center">
                        <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-base">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="cancelled" className="mt-4 md:mt-6">
                <div className="space-y-3 md:space-y-4">
                  {cancelledAppointments.length > 0 ? (
                    cancelledAppointments.map(apt => (
                      <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                    ))
                  ) : (
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 md:p-12 text-center">
                        <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-base">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* Health Records Tab */}
          <TabsContent value="health" className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {/* Mood Journal */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer active:scale-95" onClick={() => window.location.href = '/MoodJournal'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <Heart className="w-4 h-4 md:w-5 md:h-5 text-pink-500" />
                    {t.moodJournal}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4 md:py-6">
                    <p className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{moodEntries.length}</p>
                    <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4">entrées enregistrées</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white h-10 md:h-auto text-xs md:text-sm">
                      {t.viewMoodJournal}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Assessments */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer active:scale-95" onClick={() => window.location.href = '/Assessments'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <ClipboardCheck className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                    {t.assessments}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4 md:py-6">
                    <p className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{assessments.length}</p>
                    <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4">évaluations complétées</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-10 md:h-auto text-xs md:text-sm">
                      {t.takeAssessment}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Treatment Plans */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer active:scale-95" onClick={() => window.location.href = '/TreatmentPlans'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
                    {t.treatmentPlans}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4 md:py-6">
                    <p className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{treatmentPlans.length}</p>
                    <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4">plans générés</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white h-10 md:h-auto text-xs md:text-sm">
                      {t.viewPlans}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Plan Summary */}
            {activePlan && (
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
                    Plan actif: {activePlan.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 text-sm md:text-base">Progression</span>
                      <Badge className="bg-yellow-500 text-white text-xs">{activePlan.completion_percentage}%</Badge>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 md:h-3">
                      <div 
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 md:h-3 rounded-full transition-all"
                        style={{ width: `${activePlan.completion_percentage}%` }}
                      />
                    </div>
                    <Button 
                      size="sm" 
                      className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white h-10 md:h-auto text-xs md:text-sm"
                      onClick={() => window.location.href = '/TreatmentPlans'}
                    >
                      Voir le plan complet <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <Card className="border-none shadow-xl">
              <CardContent className="p-8 md:p-12 text-center">
                <MessageCircle className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                <p className="text-gray-600 text-sm md:text-base mb-4 md:mb-6">Accédez à toutes vos conversations sécurisées</p>
                <Button onClick={() => window.location.href = '/Messages'} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white h-12 md:h-auto">
                  Ouvrir mes messages
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals">
            <Card className="border-none shadow-xl">
              <CardContent className="p-8 md:p-12 text-center">
                <Target className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                <p className="text-gray-600 text-sm md:text-base mb-4 md:mb-6">Définissez et suivez vos objectifs SMART de bien-être</p>
                <Button onClick={() => window.location.href = '/Goals'} className="bg-gradient-to-r from-orange-500 to-red-500 text-white h-12 md:h-auto">
                  Gérer mes objectifs
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Enhanced Booking Modal */}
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