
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
import { format } from "date-fns";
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

  const { data: appointments } = useQuery({
    queryKey: ['appointments', user?.email],
    queryFn: () => base44.entities.Appointment.filter({ patient_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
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

  const upcomingAppointments = appointments
    .filter(apt => apt.status === 'confirmed' && new Date(apt.appointment_date) > new Date())
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const pastAppointments = appointments
    .filter(apt => apt.status === 'completed')
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const cancelledAppointments = appointments
    .filter(apt => apt.status === 'cancelled')
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const completedSessions = appointments.filter(apt => apt.status === 'completed').length;
  const nextSession = upcomingAppointments[0];
  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const activePlan = treatmentPlans.find(p => p.status === 'active');

  const avgMood = moodEntries.length > 0 
    ? (moodEntries.reduce((sum, entry) => sum + entry.intensity, 0) / moodEntries.length).toFixed(1)
    : 0;

  const recentConversations = conversations
    .sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date))
    .slice(0, 3);

  // Get recommended resources based on mood and assessments
  const recommendedResources = resources
    .filter(r => {
      const latestAssessment = assessments[0];
      if (latestAssessment) {
        const categories = {
          'PHQ-9': 'depression',
          'GAD-7': 'anxiety',
          'PSS': 'stress'
        };
        return r.category === categories[latestAssessment.assessment_type];
      }
      return false;
    })
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-gray-200 px-4 py-4 md:px-8 md:py-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900 flex items-center gap-2">
              <User className="w-6 h-6 md:w-8 h-8 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-sm md:text-base text-gray-600">{t.subtitle}</p>
          </div>
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg md:text-xl">
              {user?.full_name?.[0]?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col gap-2">
                <Calendar className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{completedSessions}</p>
                  <p className="text-xs text-gray-600">{t.stats.totalSessions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col gap-2">
                <Clock className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="text-xl font-bold text-gray-900">
                    {nextSession ? format(new Date(nextSession.appointment_date), 'd MMM', { locale }) : '-'}
                  </p>
                  <p className="text-xs text-gray-600">{t.stats.nextSession}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col gap-2">
                <Heart className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{avgMood}/10</p>
                  <p className="text-xs text-gray-600">{t.stats.moodAverage}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-red-50">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col gap-2">
                <Target className="w-8 h-8 text-orange-600" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{activeGoals.length}</p>
                  <p className="text-xs text-gray-600">{t.stats.activeGoals}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-white shadow-lg rounded-xl h-auto p-1">
            <TabsTrigger value="overview" className="text-xs md:text-sm py-2">{t.overview}</TabsTrigger>
            <TabsTrigger value="calendar" className="text-xs md:text-sm py-2">{t.calendar}</TabsTrigger>
            <TabsTrigger value="appointments" className="text-xs md:text-sm py-2">{t.appointments}</TabsTrigger>
            <TabsTrigger value="health" className="text-xs md:text-sm py-2">{t.healthRecords}</TabsTrigger>
            <TabsTrigger value="messages" className="text-xs md:text-sm py-2">{t.messages}</TabsTrigger>
            <TabsTrigger value="goals" className="text-xs md:text-sm py-2">{t.goals}</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upcoming Appointments */}
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-500" />
                      {t.upcomingAppointments}
                    </CardTitle>
                    <Button size="sm" variant="ghost" onClick={() => setShowBookingModal(true)}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {upcomingAppointments.length > 0 ? (
                    <div className="space-y-3">
                      {upcomingAppointments.slice(0, 3).map((apt, idx) => (
                        <AppointmentCard key={apt.id} appointment={apt} language={language} compact />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-400 mb-4">{t.noAppointments}</p>
                      <Button onClick={() => setShowBookingModal(true)} size="sm" className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                        {t.bookAppointment}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Messages */}
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-purple-500" />
                      {t.recentMessages}
                    </CardTitle>
                    <Button size="sm" variant="ghost" onClick={() => window.location.href = '/Messages'}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentConversations.length > 0 ? (
                    <div className="space-y-3">
                      {recentConversations.map((conv, idx) => (
                        <motion.div
                          key={conv.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg cursor-pointer hover:shadow-md transition-shadow"
                          onClick={() => window.location.href = '/Messages'}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-bold text-sm text-gray-900">{conv.specialist_name}</p>
                            {conv.unread_count_patient > 0 && (
                              <Badge className="bg-red-500 text-white text-xs">{conv.unread_count_patient}</Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 line-clamp-1">{conv.last_message}</p>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-400 mb-4">Aucun message</p>
                      <Button size="sm" onClick={() => window.location.href = '/Messages'} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                        {t.sendMessage}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Access Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Active Goals */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow cursor-pointer" onClick={() => window.location.href = '/Goals'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-orange-500" />
                    {t.activeGoals}
                    <Badge className="ml-auto">{activeGoals.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {activeGoals.length > 0 ? (
                    <div className="space-y-3">
                      {activeGoals.slice(0, 3).map((goal, idx) => (
                        <div key={goal.id} className="p-3 bg-orange-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-bold text-sm text-gray-900 line-clamp-1">{goal.title}</p>
                            <Badge className="text-xs">{goal.progress_percentage}%</Badge>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-orange-400 to-red-500 h-2 rounded-full"
                              style={{ width: `${goal.progress_percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                      <Button size="sm" variant="ghost" className="w-full" onClick={(e) => {e.stopPropagation(); window.location.href = '/Goals';}}>
                        {t.viewAllGoals} <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm">Aucun objectif actif</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recommended Resources */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow cursor-pointer" onClick={() => window.location.href = '/Resources'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-cyan-500" />
                    {t.recommendedResources}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recommendedResources.length > 0 ? (
                    <div className="space-y-3">
                      {recommendedResources.map((resource, idx) => (
                        <div 
                          key={resource.id} 
                          className="p-3 bg-cyan-50 rounded-lg hover:bg-cyan-100 transition-colors cursor-pointer"
                          onClick={(e) => {e.stopPropagation(); window.location.href = `/ResourceDetail?id=${resource.id}`;}}
                        >
                          <p className="font-bold text-sm text-gray-900 line-clamp-1">
                            {language === "fr" ? resource.title_fr : resource.title_en}
                          </p>
                          <Badge className="text-xs mt-1">{resource.type}</Badge>
                        </div>
                      ))}
                      <Button size="sm" variant="ghost" className="w-full" onClick={(e) => {e.stopPropagation(); window.location.href = '/Resources';}}>
                        {t.viewAllResources} <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm">Ressources bientôt disponibles</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* NEW: Calendar Tab */}
          <TabsContent value="calendar">
            <PatientAppointmentCalendar 
              language={language}
              onBookAppointment={() => setShowBookingModal(true)}
            />
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Mes Rendez-vous</h2>
              <Button onClick={() => setShowBookingModal(true)} className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                {t.bookAppointment}
              </Button>
            </div>

            <Tabs defaultValue="upcoming">
              <TabsList className="bg-white shadow-md">
                <TabsTrigger value="upcoming">{t.upcomingAppointments}</TabsTrigger>
                <TabsTrigger value="past">{t.pastAppointments}</TabsTrigger>
                <TabsTrigger value="cancelled">{t.cancelledAppointments}</TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="mt-6">
                <div className="space-y-4">
                  {upcomingAppointments.length > 0 ? (
                    upcomingAppointments.map(apt => (
                      <AppointmentCard key={apt.id} appointment={apt} language={language} />
                    ))
                  ) : (
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-12 text-center">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="past" className="mt-6">
                <div className="space-y-4">
                  {pastAppointments.length > 0 ? (
                    pastAppointments.map(apt => (
                      <AppointmentCard key={apt.id} appointment={apt} language={language} />
                    ))
                  ) : (
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-12 text-center">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="cancelled" className="mt-6">
                <div className="space-y-4">
                  {cancelledAppointments.length > 0 ? (
                    cancelledAppointments.map(apt => (
                      <AppointmentCard key={apt.id} appointment={apt} language={language} />
                    ))
                  ) : (
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-12 text-center">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* Health Records Tab */}
          <TabsContent value="health" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Mood Journal */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer" onClick={() => window.location.href = '/MoodJournal'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-pink-500" />
                    {t.moodJournal}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-6">
                    <p className="text-4xl font-bold text-gray-900 mb-2">{moodEntries.length}</p>
                    <p className="text-gray-600 text-sm">entrées enregistrées</p>
                    <Button size="sm" className="mt-4 w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white">
                      {t.viewMoodJournal}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Assessments */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer" onClick={() => window.location.href = '/Assessments'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5 text-blue-500" />
                    {t.assessments}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-6">
                    <p className="text-4xl font-bold text-gray-900 mb-2">{assessments.length}</p>
                    <p className="text-gray-600 text-sm">évaluations complétées</p>
                    <Button size="sm" className="mt-4 w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                      {t.viewAssessments}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Treatment Plans */}
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer" onClick={() => window.location.href = '/TreatmentPlans'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                    {t.treatmentPlans}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-6">
                    <p className="text-4xl font-bold text-gray-900 mb-2">{treatmentPlans.length}</p>
                    <p className="text-gray-600 text-sm">plans générés</p>
                    <Button size="sm" className="mt-4 w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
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
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                    Plan actif: {activePlan.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Progression</span>
                      <Badge className="bg-yellow-500 text-white">{activePlan.completion_percentage}%</Badge>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all"
                        style={{ width: `${activePlan.completion_percentage}%` }}
                      />
                    </div>
                    <Button 
                      size="sm" 
                      className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
                      onClick={() => window.location.href = '/TreatmentPlans'}
                    >
                      Voir le plan complet <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <Card className="border-none shadow-xl">
              <CardContent className="p-12 text-center">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-6">Accédez à toutes vos conversations sécurisées</p>
                <Button onClick={() => window.location.href = '/Messages'} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  Ouvrir mes messages
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals">
            <Card className="border-none shadow-xl">
              <CardContent className="p-12 text-center">
                <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-6">Définissez et suivez vos objectifs SMART de bien-être</p>
                <Button onClick={() => window.location.href = '/Goals'} className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                  Gérer mes objectifs
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources">
            <Card className="border-none shadow-xl">
              <CardContent className="p-12 text-center">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-6">Accédez à des ressources éducatives adaptées à vos besoins</p>
                <Button onClick={() => window.location.href = '/Resources'} className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white">
                  Parcourir les ressources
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
          onClose={() => setShowBookingModal(false)}
          language={language}
        />
      )}
    </div>
  );
}
