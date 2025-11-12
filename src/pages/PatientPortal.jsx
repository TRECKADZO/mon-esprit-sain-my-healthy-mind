import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Calendar, MessageCircle, Heart, Sparkles, TrendingUp, Clock, MapPin, Video, Phone, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import GamificationWidget from "../components/gamification/GamificationWidget";
import AIWellnessCoach from "../components/wellness/AIWellnessCoach";
import PatientProgressTracker from "../components/progress/PatientProgressTracker";

const translations = {
  fr: {
    title: "Mon Portail",
    subtitle: "Votre espace personnel",
    profile: "Profil",
    appointments: "RDV",
    messages: "Messages",
    moodJournal: "Humeur",
    overview: "Vue d'ensemble",
    progress: "📊 Progression",
    upcomingAppointments: "Prochains RDV",
    recentMessages: "Messages récents",
    moodTrend: "Tendance d'humeur",
    activePlan: "Plan actif",
    noAppointments: "Aucun RDV à venir",
    noMessages: "Aucun message récent",
    noMoodEntries: "Aucune entrée d'humeur",
    noPlan: "Aucun plan actif",
    viewAll: "Voir tout",
    bookAppointment: "Réserver",
    sendMessage: "Message",
    logMood: "Enregistrer",
    generatePlan: "Générer",
    myTherapists: "Mes thérapeutes",
    noTherapists: "Aucun thérapeute",
    totalSessions: "Séances",
    nextSession: "Prochain",
    moodAverage: "Moyenne",
    streakDays: "Suivi",
    profileInfo: "Profil",
    email: "Email",
    country: "Pays",
    memberSince: "Membre depuis",
    sessionTypes: {
      video: "Visio",
      phone: "Tel",
      chat: "Chat",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "My Portal",
    subtitle: "Your personal space",
    profile: "Profile",
    appointments: "Appointments",
    messages: "Messages",
    moodJournal: "Mood",
    overview: "Overview",
    progress: "📊 Progress",
    upcomingAppointments: "Upcoming",
    recentMessages: "Recent messages",
    moodTrend: "Mood trend",
    activePlan: "Active plan",
    noAppointments: "No upcoming appointments",
    noMessages: "No recent messages",
    noMoodEntries: "No mood entries",
    noPlan: "No active plan",
    viewAll: "View all",
    bookAppointment: "Book",
    sendMessage: "Message",
    logMood: "Log",
    generatePlan: "Generate",
    myTherapists: "My therapists",
    noTherapists: "No therapists",
    totalSessions: "Sessions",
    nextSession: "Next",
    moodAverage: "Average",
    streakDays: "Streak",
    profileInfo: "Profile",
    email: "Email",
    country: "Country",
    memberSince: "Member since",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In-person"
    }
  }
};

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

export default function PatientPortal() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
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
    queryKey: ['moodEntries', user?.email],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans', user?.email],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: therapistLinks } = useQuery({
    queryKey: ['therapistLinks', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ patient_email: user?.email, status: 'active' }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments', user?.email],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 30),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['goals', user?.email],
    queryFn: () => base44.entities.MentalHealthGoal.list(),
    enabled: !!user?.email,
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const upcomingAppointments = appointments
    .filter(apt => new Date(apt.appointment_date) > new Date() && apt.status !== 'cancelled')
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const completedSessions = appointments.filter(apt => apt.status === 'completed').length;
  const nextSession = upcomingAppointments[0];
  
  const recentConversations = conversations
    .sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date))
    .slice(0, 3);

  const activePlan = treatmentPlans.find(plan => plan.status === 'active');

  const moodTrendData = moodEntries.slice(0, 7).reverse().map(entry => ({
    date: format(new Date(entry.date), 'dd MMM', { locale }),
    intensity: entry.intensity
  }));

  const avgMood = moodEntries.length > 0 
    ? (moodEntries.reduce((sum, entry) => sum + entry.intensity, 0) / moodEntries.length).toFixed(1)
    : 0;

  const calculateStreak = (entries) => {
    if (entries.length === 0) return 0;
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sortedEntries = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDate = new Date(sortedEntries[i].date);
      entryDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - entryDate) / (1000 * 60 * 60 * 24));
      if (diffDays === streak) {
        streak++;
      } else if (diffDays > streak) {
        break;
      }
    }
    return streak;
  };

  const moodStreak = calculateStreak(moodEntries);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Mobile-optimized Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-gray-200 px-4 py-3 md:px-8 md:py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900 flex items-center gap-2">
              <User className="w-6 h-6 md:w-8 h-8 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-sm md:text-base text-gray-600">{t.subtitle}</p>
          </div>
          {/* Mobile Avatar */}
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg md:text-xl">
              {user?.full_name?.[0]?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Mobile-optimized Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50 active:scale-95 transition-transform">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <Calendar className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                <div className="md:text-right">
                  <p className="text-xl md:text-2xl font-bold text-gray-900">{completedSessions}</p>
                  <p className="text-xs md:text-sm text-gray-600">{t.totalSessions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50 active:scale-95 transition-transform">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <Clock className="w-6 h-6 md:w-8 md:h-8 text-purple-600" />
                <div className="md:text-right">
                  <p className="text-xl md:text-2xl font-bold text-gray-900">
                    {nextSession ? format(new Date(nextSession.appointment_date), 'd MMM', { locale }) : '-'}
                  </p>
                  <p className="text-xs md:text-sm text-gray-600">{t.nextSession}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 active:scale-95 transition-transform">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <Heart className="w-6 h-6 md:w-8 md:h-8 text-green-600" />
                <div className="md:text-right">
                  <p className="text-xl md:text-2xl font-bold text-gray-900">{avgMood}/10</p>
                  <p className="text-xs md:text-sm text-gray-600">{t.moodAverage}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-red-50 active:scale-95 transition-transform">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-orange-600" />
                <div className="md:text-right">
                  <p className="text-xl md:text-2xl font-bold text-gray-900">{moodStreak}j</p>
                  <p className="text-xs md:text-sm text-gray-600">{t.streakDays}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mobile-optimized Tabs */}
        <Tabs defaultValue="overview" className="space-y-4 md:space-y-6">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 bg-white shadow-lg rounded-xl h-auto p-1">
            <TabsTrigger value="overview" className="text-xs md:text-sm py-2 rounded-lg">{t.overview}</TabsTrigger>
            <TabsTrigger value="profile" className="text-xs md:text-sm py-2 rounded-lg">{t.profile}</TabsTrigger>
            <TabsTrigger value="progress" className="text-xs md:text-sm py-2 rounded-lg">📊</TabsTrigger>
            <TabsTrigger value="appointments" className="text-xs md:text-sm py-2 rounded-lg">{t.appointments}</TabsTrigger>
            <TabsTrigger value="messages" className="text-xs md:text-sm py-2 rounded-lg">{t.messages}</TabsTrigger>
            <TabsTrigger value="mood" className="text-xs md:text-sm py-2 rounded-lg">{t.moodJournal}</TabsTrigger>
          </TabsList>

          {/* Overview Tab - Mobile Optimized */}
          <TabsContent value="overview" className="space-y-4 md:space-y-6">
            {/* AI Wellness Coach */}
            <AIWellnessCoach language={language} />

            {/* Upcoming Appointments - Mobile Card */}
            <Card className="border-none shadow-xl">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    {t.upcomingAppointments}
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.location.href = '/Appointments'}
                    className="h-8 px-2 md:px-3"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {upcomingAppointments.length === 0 ? (
                  <div className="text-center py-6 md:py-8">
                    <Calendar className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2 md:mb-3" />
                    <p className="text-sm md:text-base text-gray-400 mb-3 md:mb-4">{t.noAppointments}</p>
                    <Button
                      size="sm"
                      onClick={() => window.location.href = '/Appointments'}
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm"
                    >
                      {t.bookAppointment}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingAppointments.slice(0, 3).map((apt, index) => {
                      const Icon = sessionIcons[apt.session_type];
                      return (
                        <motion.div
                          key={apt.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-3 md:p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl active:scale-98 transition-transform"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-bold text-sm md:text-base text-gray-900 truncate">{apt.specialist_name}</p>
                            <Badge className="bg-blue-500 text-white text-xs">
                              {Icon && <Icon className="w-3 h-3 mr-1" />}
                              {t.sessionTypes[apt.session_type]}
                            </Badge>
                          </div>
                          <p className="text-xs md:text-sm text-gray-600">
                            {format(new Date(apt.appointment_date), "EEE d MMM 'à' HH:mm", { locale })}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Messages - Mobile Optimized */}
            <Card className="border-none shadow-xl">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-purple-500" />
                    {t.recentMessages}
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.location.href = '/Messages'}
                    className="h-8 px-2 md:px-3"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {recentConversations.length === 0 ? (
                  <div className="text-center py-6 md:py-8">
                    <MessageCircle className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2 md:mb-3" />
                    <p className="text-sm md:text-base text-gray-400 mb-3 md:mb-4">{t.noMessages}</p>
                    <Button
                      size="sm"
                      onClick={() => window.location.href = '/Messages'}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm"
                    >
                      {t.sendMessage}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentConversations.map((conv, index) => (
                      <motion.div
                        key={conv.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 md:p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl active:scale-98 transition-transform cursor-pointer"
                        onClick={() => window.location.href = '/Messages'}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-bold text-sm md:text-base text-gray-900 truncate">{conv.specialist_name}</p>
                          {conv.unread_count_patient > 0 && (
                            <Badge className="bg-red-500 text-xs">{conv.unread_count_patient}</Badge>
                          )}
                        </div>
                        <p className="text-xs md:text-sm text-gray-600 line-clamp-2">{conv.last_message}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Mobile Gamification Widget */}
            <div className="md:hidden">
              <GamificationWidget language={language} />
            </div>

            {/* Mood Trend - Mobile Optimized */}
            <Card className="border-none shadow-xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                  <Heart className="w-5 h-5 text-green-500" />
                  {t.moodTrend}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {moodTrendData.length === 0 ? (
                  <div className="text-center py-6 md:py-8">
                    <Heart className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2 md:mb-3" />
                    <p className="text-sm md:text-base text-gray-400 mb-3 md:mb-4">{t.noMoodEntries}</p>
                    <Button
                      size="sm"
                      onClick={() => window.location.href = '/MoodJournal'}
                      className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm"
                    >
                      {t.logMood}
                    </Button>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={moodTrendData}>
                      <defs>
                        <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="date" tick={{fontSize: 12}} />
                      <YAxis domain={[0, 10]} tick={{fontSize: 12}} />
                      <Tooltip />
                      <Area type="monotone" dataKey="intensity" stroke="#10B981" fillOpacity={1} fill="url(#moodGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Active Plan - Mobile Optimized */}
            {activePlan && (
              <Card className="border-none shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                    {t.activePlan}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-3 md:p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                    <p className="font-bold text-sm md:text-base text-gray-900 mb-2">{activePlan.title}</p>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs md:text-sm text-gray-600">Progression</span>
                      <Badge className="bg-yellow-500 text-xs">{activePlan.completion_percentage}%</Badge>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${activePlan.completion_percentage}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Profile Tab - Mobile Optimized */}
          <TabsContent value="profile">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">{t.profileInfo}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 md:space-y-6">
                  <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-xl">
                      <span className="text-white font-bold text-2xl md:text-3xl">
                        {user?.full_name?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-center md:text-left">
                      <h3 className="text-xl md:text-2xl font-bold text-gray-900">{user?.full_name}</h3>
                      <p className="text-sm md:text-base text-gray-600">{user?.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">{t.email}</p>
                      <p className="font-bold text-sm md:text-base text-gray-900 break-all">{user?.email}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">{t.country}</p>
                      <p className="font-bold text-sm md:text-base text-gray-900">{user?.country || 'Non spécifié'}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">{t.memberSince}</p>
                      <p className="font-bold text-sm md:text-base text-gray-900">
                        {user?.created_date ? format(new Date(user.created_date), 'MMMM yyyy', { locale }) : '-'}
                      </p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">Type</p>
                      <p className="font-bold text-sm md:text-base text-gray-900 capitalize">{user?.profile_type || 'Patient'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress">
            <PatientProgressTracker
              moodEntries={moodEntries}
              assessments={assessments}
              goals={goals}
              language={language}
            />
          </TabsContent>

          {/* Other tabs - Mobile Optimized */}
          <TabsContent value="appointments">
            <Card className="border-none shadow-xl">
              <CardContent className="p-8 md:p-12 text-center">
                <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6">Accédez à tous vos rendez-vous</p>
                <Button
                  onClick={() => window.location.href = '/Appointments'}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white w-full md:w-auto"
                >
                  Voir mes rendez-vous
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages">
            <Card className="border-none shadow-xl">
              <CardContent className="p-8 md:p-12 text-center">
                <MessageCircle className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6">Accédez à toutes vos conversations</p>
                <Button
                  onClick={() => window.location.href = '/Messages'}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white w-full md:w-auto"
                >
                  Voir mes messages
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mood">
            <Card className="border-none shadow-xl">
              <CardContent className="p-8 md:p-12 text-center">
                <Heart className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6">Accédez à votre journal d'humeur complet</p>
                <Button
                  onClick={() => window.location.href = '/MoodJournal'}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white w-full md:w-auto"
                >
                  Voir mon journal
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}