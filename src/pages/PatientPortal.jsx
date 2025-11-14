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
    title: "Mon Portail",
    subtitle: "Votre espace santé",
    overview: "Vue",
    calendar: "Cal.",
    appointments: "RDV",
    healthRecords: "Santé",
    messages: "Msg",
    goals: "Obj.",
    upcomingAppointments: "Prochains RDV",
    pastAppointments: "RDV Passés",
    cancelledAppointments: "RDV Annulés",
    bookAppointment: "Réserver",
    noAppointments: "Aucun RDV",
    moodJournal: "Journal",
    assessments: "Évaluations",
    treatmentPlans: "Plans",
    viewMoodJournal: "Voir",
    viewAssessments: "Voir",
    takeAssessment: "Évaluer",
    viewPlans: "Voir",
    activeGoals: "Objectifs",
    viewAllGoals: "Tout voir",
    recommendedResources: "Ressources",
    viewAllResources: "Tout voir",
    recentMessages: "Messages",
    sendMessage: "Envoyer",
    stats: {
      totalSessions: "Séances",
      nextSession: "Prochain",
      moodAverage: "Humeur",
      activeGoals: "Objectifs"
    }
  },
  en: {
    title: "My Portal",
    subtitle: "Your health space",
    overview: "Overview",
    calendar: "Cal.",
    appointments: "Appts",
    healthRecords: "Health",
    messages: "Msg",
    goals: "Goals",
    upcomingAppointments: "Upcoming",
    pastAppointments: "Past",
    cancelledAppointments: "Cancelled",
    bookAppointment: "Book",
    noAppointments: "No appts",
    moodJournal: "Journal",
    assessments: "Assessments",
    treatmentPlans: "Plans",
    viewMoodJournal: "View",
    viewAssessments: "View",
    takeAssessment: "Assess",
    viewPlans: "View",
    activeGoals: "Goals",
    viewAllGoals: "View all",
    recommendedResources: "Resources",
    viewAllResources: "View all",
    recentMessages: "Messages",
    sendMessage: "Send",
    stats: {
      totalSessions: "Sessions",
      nextSession: "Next",
      moodAverage: "Mood",
      activeGoals: "Goals"
    }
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
    .filter(apt => {
      try {
        if (apt.status === 'cancelled' || apt.status === 'no_show') return false;
        const aptDate = new Date(apt.appointment_date);
        const now = new Date();
        return aptDate > now;
      } catch (error) {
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
    <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header - Compact mobile */}
      <div className="w-full bg-white/95 backdrop-blur-lg border-b border-gray-200 px-3 py-3 mb-4">
        <div className="w-full max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-bold text-gray-900 truncate flex items-center gap-1">
                <User className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <span className="truncate">{t.title}</span>
              </h1>
              <p className="text-xs text-gray-600 truncate">{t.subtitle}</p>
            </div>
            <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
              <span className="text-white font-bold text-sm">
                {user?.full_name?.[0]?.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-3 pb-24">
        {/* Stats Grid - Ultra compact */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <Card className="border-none shadow-md bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden">
            <CardContent className="p-2.5">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold text-gray-900">{completedSessions}</p>
                  <p className="text-[10px] text-gray-600 truncate">{t.stats.totalSessions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden">
            <CardContent className="p-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-600 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900 truncate">
                    {nextSession ? format(new Date(nextSession.appointment_date), 'd MMM', { locale }) : '-'}
                  </p>
                  <p className="text-[10px] text-gray-600 truncate">{t.stats.nextSession}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-gradient-to-br from-green-50 to-emerald-50 overflow-hidden">
            <CardContent className="p-2.5">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold text-gray-900">{avgMood}/10</p>
                  <p className="text-[10px] text-gray-600 truncate">{t.stats.moodAverage}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-gradient-to-br from-orange-50 to-red-50 overflow-hidden">
            <CardContent className="p-2.5">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-600 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold text-gray-900">{activeGoals.length}</p>
                  <p className="text-[10px] text-gray-600 truncate">{t.stats.activeGoals}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs - Ultra compact */}
        <Tabs defaultValue="overview" className="w-full">
          <div className="w-full overflow-x-auto pb-2 -mx-3 px-3">
            <TabsList className="inline-flex w-auto min-w-full bg-white shadow-lg rounded-xl h-auto p-1 gap-0.5">
              <TabsTrigger value="overview" className="text-[10px] py-2 px-2 whitespace-nowrap">
                {t.overview}
              </TabsTrigger>
              <TabsTrigger value="calendar" className="text-[10px] py-2 px-2 whitespace-nowrap">
                {t.calendar}
              </TabsTrigger>
              <TabsTrigger value="appointments" className="text-[10px] py-2 px-2 whitespace-nowrap">
                {t.appointments}
              </TabsTrigger>
              <TabsTrigger value="health" className="text-[10px] py-2 px-2 whitespace-nowrap">
                {t.healthRecords}
              </TabsTrigger>
              <TabsTrigger value="messages" className="text-[10px] py-2 px-2 whitespace-nowrap">
                {t.messages}
              </TabsTrigger>
              <TabsTrigger value="goals" className="text-[10px] py-2 px-2 whitespace-nowrap">
                {t.goals}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-3 mt-4">
            {/* Upcoming Appointments */}
            <Card className="border-none shadow-lg overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
                    <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span className="truncate">{t.upcomingAppointments}</span>
                  </CardTitle>
                  <Button size="sm" variant="ghost" onClick={() => setShowBookingModal(true)} className="h-7 px-2 flex-shrink-0">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                {upcomingAppointments.length > 0 ? (
                  <div className="space-y-2">
                    {upcomingAppointments.slice(0, 2).map((apt) => (
                      <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-400 text-xs mb-3">{t.noAppointments}</p>
                    <Button 
                      onClick={() => setShowBookingModal(true)} 
                      size="sm" 
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-9 text-xs"
                    >
                      {t.bookAppointment}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Messages */}
            <Card className="border-none shadow-lg overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
                    <MessageCircle className="w-4 h-4 text-purple-500 flex-shrink-0" />
                    <span className="truncate">{t.recentMessages}</span>
                  </CardTitle>
                  <Button size="sm" variant="ghost" onClick={() => window.location.href = '/Messages'} className="h-7 px-2 flex-shrink-0">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                {recentConversations.length > 0 ? (
                  <div className="space-y-2">
                    {recentConversations.map((conv, idx) => (
                      <div
                        key={conv.id}
                        className="p-2.5 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg cursor-pointer hover:shadow-sm transition-shadow active:scale-98"
                        onClick={() => window.location.href = '/Messages'}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <p className="font-bold text-xs text-gray-900 truncate flex-1 min-w-0">{conv.specialist_name}</p>
                          {conv.unread_count_patient > 0 && (
                            <Badge className="bg-red-500 text-white text-[10px] h-4 px-1.5 flex-shrink-0">{conv.unread_count_patient}</Badge>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-600 line-clamp-1">{conv.last_message}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-400 text-xs mb-3">Aucun message</p>
                    <Button size="sm" onClick={() => window.location.href = '/Messages'} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white h-9 text-xs">
                      {t.sendMessage}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Access - 2 columns */}
            <div className="grid grid-cols-2 gap-2">
              {/* Active Goals */}
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer active:scale-98 overflow-hidden" onClick={() => window.location.href = '/Goals'}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-1 text-xs">
                    <Target className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                    <span className="truncate flex-1">{t.activeGoals}</span>
                    <Badge className="text-[10px] h-4 px-1.5 flex-shrink-0">{activeGoals.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  {activeGoals.length > 0 ? (
                    <div className="space-y-2">
                      {activeGoals.slice(0, 2).map((goal) => (
                        <div key={goal.id} className="p-2 bg-orange-50 rounded-md">
                          <div className="flex items-center justify-between gap-1 mb-1.5">
                            <p className="font-semibold text-[10px] text-gray-900 line-clamp-1 flex-1 min-w-0">{goal.title}</p>
                            <Badge className="text-[9px] h-3.5 px-1 flex-shrink-0">{goal.progress_percentage}%</Badge>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-gradient-to-r from-orange-400 to-red-500 h-1 rounded-full"
                              style={{ width: `${goal.progress_percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-3">
                      <Target className="w-8 h-8 text-gray-300 mx-auto mb-1" />
                      <p className="text-gray-400 text-[10px]">Aucun objectif</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recommended Resources */}
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer active:scale-98 overflow-hidden" onClick={() => window.location.href = '/Resources'}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-1 text-xs">
                    <BookOpen className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0" />
                    <span className="truncate flex-1">{t.recommendedResources}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  {recommendedResources.length > 0 ? (
                    <div className="space-y-2">
                      {recommendedResources.slice(0, 2).map((resource) => (
                        <div 
                          key={resource.id} 
                          className="p-2 bg-cyan-50 rounded-md hover:bg-cyan-100 transition-colors cursor-pointer active:scale-98"
                          onClick={(e) => {e.stopPropagation(); window.location.href = `/ResourceDetail?id=${resource.id}`;}}
                        >
                          <p className="font-semibold text-[10px] text-gray-900 line-clamp-2 mb-1">
                            {language === "fr" ? resource.title_fr : resource.title_en}
                          </p>
                          <Badge className="text-[9px] h-3.5 px-1">{resource.type}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-3">
                      <BookOpen className="w-8 h-8 text-gray-300 mx-auto mb-1" />
                      <p className="text-gray-400 text-[10px] line-clamp-2">Bientôt</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="mt-4">
            <PatientAppointmentCalendar 
              language={language}
              onBookAppointment={() => setShowBookingModal(true)}
            />
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-3 mt-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-gray-900 truncate">Mes RDV</h2>
              <Button 
                onClick={() => setShowBookingModal(true)} 
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-9 text-xs px-3"
                size="sm"
              >
                <Calendar className="w-3.5 h-3.5 mr-1" />
                <span className="truncate">{t.bookAppointment}</span>
              </Button>
            </div>

            <Tabs defaultValue="upcoming" className="w-full">
              <div className="w-full overflow-x-auto pb-2 -mx-3 px-3">
                <TabsList className="inline-flex w-auto min-w-full bg-white shadow-md h-auto p-0.5">
                  <TabsTrigger value="upcoming" className="text-[10px] flex-1 min-w-0 py-2 px-2">
                    <span className="truncate">À venir ({upcomingAppointments.length})</span>
                  </TabsTrigger>
                  <TabsTrigger value="past" className="text-[10px] flex-1 min-w-0 py-2 px-2">
                    <span className="truncate">Passés ({pastAppointments.length})</span>
                  </TabsTrigger>
                  <TabsTrigger value="cancelled" className="text-[10px] flex-1 min-w-0 py-2 px-2">
                    <span className="truncate">Annulés ({cancelledAppointments.length})</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="upcoming" className="mt-3 space-y-2">
                {upcomingAppointments.length > 0 ? (
                  upcomingAppointments.map(apt => (
                    <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                  ))
                ) : (
                  <Card className="border-none shadow-md">
                    <CardContent className="p-6 text-center">
                      <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-400 text-xs">{t.noAppointments}</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="past" className="mt-3 space-y-2">
                {pastAppointments.length > 0 ? (
                  pastAppointments.map(apt => (
                    <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                  ))
                ) : (
                  <Card className="border-none shadow-md">
                    <CardContent className="p-6 text-center">
                      <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-400 text-xs">{t.noAppointments}</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="cancelled" className="mt-3 space-y-2">
                {cancelledAppointments.length > 0 ? (
                  cancelledAppointments.map(apt => (
                    <AppointmentCard key={apt.id} appointment={apt} language={language} user={user} />
                  ))
                ) : (
                  <Card className="border-none shadow-md">
                    <CardContent className="p-6 text-center">
                      <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-400 text-xs">{t.noAppointments}</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* Health Records Tab */}
          <TabsContent value="health" className="space-y-3 mt-4">
            <div className="grid grid-cols-1 gap-3">
              {/* Mood Journal */}
              <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-98 overflow-hidden" onClick={() => window.location.href = '/MoodJournal'}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-1.5 text-sm">
                    <Heart className="w-4 h-4 text-pink-500 flex-shrink-0" />
                    <span className="truncate">{t.moodJournal}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{moodEntries.length}</p>
                      <p className="text-gray-600 text-[10px]">entrées</p>
                    </div>
                    <Button size="sm" className="bg-gradient-to-r from-pink-500 to-purple-500 text-white h-8 text-[10px] px-3">
                      {t.viewMoodJournal}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Assessments */}
              <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-98 overflow-hidden" onClick={() => window.location.href = '/Assessments'}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-1.5 text-sm">
                    <ClipboardCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span className="truncate">{t.assessments}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{assessments.length}</p>
                      <p className="text-gray-600 text-[10px]">complétées</p>
                    </div>
                    <Button size="sm" className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white h-8 text-[10px] px-3">
                      {t.takeAssessment}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Treatment Plans */}
              <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-98 overflow-hidden" onClick={() => window.location.href = '/TreatmentPlans'}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-1.5 text-sm">
                    <Sparkles className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                    <span className="truncate">{t.treatmentPlans}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{treatmentPlans.length}</p>
                      <p className="text-gray-600 text-[10px]">plans</p>
                    </div>
                    <Button size="sm" className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white h-8 text-[10px] px-3">
                      {t.viewPlans}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Plan */}
            {activePlan && (
              <Card className="border-none shadow-lg overflow-hidden">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-1.5 text-xs">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0" />
                    <span className="truncate flex-1">Plan: {activePlan.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 text-[10px]">Progression</span>
                    <Badge className="bg-yellow-500 text-white text-[9px] h-3.5 px-1.5">{activePlan.completion_percentage}%</Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-gradient-to-r from-yellow-400 to-orange-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${activePlan.completion_percentage}%` }}
                    />
                  </div>
                  <Button 
                    size="sm" 
                    className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white h-8 text-[10px]"
                    onClick={() => window.location.href = '/TreatmentPlans'}
                  >
                    Voir le plan
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="mt-4">
            <Card className="border-none shadow-lg overflow-hidden">
              <CardContent className="p-8 text-center">
                <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 text-xs mb-4">Conversations sécurisées</p>
                <Button onClick={() => window.location.href = '/Messages'} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white h-10 text-xs">
                  Ouvrir messages
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="mt-4">
            <Card className="border-none shadow-lg overflow-hidden">
              <CardContent className="p-8 text-center">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 text-xs mb-4 line-clamp-2">Objectifs SMART bien-être</p>
                <Button onClick={() => window.location.href = '/Goals'} className="bg-gradient-to-r from-orange-500 to-red-500 text-white h-10 text-xs">
                  Gérer objectifs
                </Button>
              </CardContent>
            </Card>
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