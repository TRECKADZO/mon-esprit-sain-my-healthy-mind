
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Calendar, MessageCircle, Heart, Sparkles, TrendingUp, Clock, MapPin, Video, Phone } from "lucide-react";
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
    subtitle: "Votre espace personnel de santé mentale",
    profile: "Mon Profil",
    appointments: "Rendez-vous",
    messages: "Messages",
    moodJournal: "Journal d'humeur",
    treatmentPlans: "Plans de traitement",
    overview: "Vue d'ensemble",
    upcomingAppointments: "Prochains RDV",
    recentMessages: "Messages récents",
    moodTrend: "Tendance d'humeur",
    activePlan: "Plan actif",
    noAppointments: "Aucun rendez-vous à venir",
    noMessages: "Aucun message récent",
    noMoodEntries: "Aucune entrée d'humeur",
    noPlan: "Aucun plan actif",
    viewAll: "Tout voir",
    bookAppointment: "Réserver un RDV",
    sendMessage: "Envoyer un message",
    logMood: "Enregistrer humeur",
    generatePlan: "Générer un plan",
    myTherapists: "Mes thérapeutes",
    noTherapists: "Aucun thérapeute lié",
    totalSessions: "Séances totales",
    nextSession: "Prochaine séance",
    moodAverage: "Humeur moyenne",
    streakDays: "Jours de suivi",
    profileInfo: "Informations du profil",
    email: "Email",
    country: "Pays",
    memberSince: "Membre depuis",
    lastActive: "Dernière activité",
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "My Portal",
    subtitle: "Your personal mental health space",
    profile: "My Profile",
    appointments: "Appointments",
    messages: "Messages",
    moodJournal: "Mood Journal",
    treatmentPlans: "Treatment Plans",
    overview: "Overview",
    upcomingAppointments: "Upcoming appointments",
    recentMessages: "Recent messages",
    moodTrend: "Mood trend",
    activePlan: "Active plan",
    noAppointments: "No upcoming appointments",
    noMessages: "No recent messages",
    noMoodEntries: "No mood entries",
    noPlan: "No active plan",
    viewAll: "View all",
    bookAppointment: "Book appointment",
    sendMessage: "Send message",
    logMood: "Log mood",
    generatePlan: "Generate plan",
    myTherapists: "My therapists",
    noTherapists: "No linked therapists",
    totalSessions: "Total sessions",
    nextSession: "Next session",
    moodAverage: "Average mood",
    streakDays: "Tracking streak",
    profileInfo: "Profile information",
    email: "Email",
    country: "Country",
    memberSince: "Member since",
    lastActive: "Last active",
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
    queryFn: () => base44.entities.MoodEntry.filter({ patient_email: user?.email }, '-date', 30),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans', user?.email],
    queryFn: () => base44.entities.TreatmentPlan.filter({ patient_email: user?.email }, '-created_date'),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: therapistLinks } = useQuery({
    queryKey: ['therapistLinks', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ patient_email: user?.email, status: 'active' }),
    enabled: !!user?.email,
    initialData: [],
  });

  // New queries for PatientProgressTracker
  const { data: assessments } = useQuery({
    queryKey: ['assessments', user?.email],
    queryFn: () => base44.entities.Assessment.filter({ patient_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['goals', user?.email],
    queryFn: () => base44.entities.Goal.filter({ patient_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Calculate statistics
  const upcomingAppointments = appointments
    .filter(apt => new Date(apt.appointment_date) > new Date() && apt.status !== 'cancelled')
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const completedSessions = appointments.filter(apt => apt.status === 'completed').length;
  
  const nextSession = upcomingAppointments[0];
  
  const recentConversations = conversations
    .sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date))
    .slice(0, 3);

  const activePlan = treatmentPlans.find(plan => plan.status === 'active');

  // Mood trend data
  const moodTrendData = moodEntries.slice(0, 7).reverse().map(entry => ({
    date: format(new Date(entry.date), 'dd MMM', { locale }),
    intensity: entry.intensity
  }));

  const avgMood = moodEntries.length > 0 
    ? (moodEntries.reduce((sum, entry) => sum + entry.intensity, 0) / moodEntries.length).toFixed(1)
    : 0;

  const moodStreak = calculateStreak(moodEntries);

  function calculateStreak(entries) {
    if (entries.length === 0) return 0;
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Sort entries by date descending to ensure recent entries are first
    const sortedEntries = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));

    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDate = new Date(sortedEntries[i].date);
      entryDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((today - entryDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) { // If entry is from today or (today - streak) day
        streak++;
      } else if (diffDays > streak) { // If there's a gap, streak is broken
        break;
      }
      // If diffDays < streak, it means there are multiple entries on the same day or a past day, ignore
    }
    return streak;
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <User className="w-10 h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Calendar className="w-8 h-8 text-blue-600" />
                <Badge className="bg-blue-500">{completedSessions}</Badge>
              </div>
              <p className="text-sm text-gray-600">{t.totalSessions}</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-8 h-8 text-purple-600" />
                <Badge className="bg-purple-500">
                  {nextSession ? format(new Date(nextSession.appointment_date), 'd MMM', { locale }) : '-'}
                </Badge>
              </div>
              <p className="text-sm text-gray-600">{t.nextSession}</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Heart className="w-8 h-8 text-green-600" />
                <Badge className="bg-green-500">{avgMood}/10</Badge>
              </div>
              <p className="text-sm text-gray-600">{t.moodAverage}</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-orange-50 to-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-orange-600" />
                <Badge className="bg-orange-500">{moodStreak}j</Badge>
              </div>
              <p className="text-sm text-gray-600">{t.streakDays}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-white shadow-lg">
            <TabsTrigger value="overview">{t.overview}</TabsTrigger>
            <TabsTrigger value="profile">{t.profile}</TabsTrigger>
            <TabsTrigger value="progress">📊 Progression</TabsTrigger>
            <TabsTrigger value="appointments">{t.appointments}</TabsTrigger>
            <TabsTrigger value="messages">{t.messages}</TabsTrigger>
            <TabsTrigger value="mood">{t.moodJournal}</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* AI Wellness Coach - Full Width */}
            <AIWellnessCoach language={language} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Larger Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Upcoming Appointments */}
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-500" />
                        {t.upcomingAppointments}
                      </CardTitle>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.location.href = '/Appointments'}
                      >
                        {t.viewAll}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {upcomingAppointments.length === 0 ? (
                      <div className="text-center py-8">
                        <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-400 mb-4">{t.noAppointments}</p>
                        <Button
                          size="sm"
                          onClick={() => window.location.href = '/Appointments'}
                          className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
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
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <p className="font-bold text-gray-900">{apt.specialist_name}</p>
                                <Badge className="bg-blue-500 text-white">
                                  {Icon && <Icon className="w-3 h-3 mr-1" />}
                                  {t.sessionTypes[apt.session_type]}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">
                                {format(new Date(apt.appointment_date), "EEEE d MMMM 'à' HH:mm", { locale })}
                              </p>
                            </motion.div>
                          );
                        })}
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
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.location.href = '/Messages'}
                      >
                        {t.viewAll}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {recentConversations.length === 0 ? (
                      <div className="text-center py-8">
                        <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-400 mb-4">{t.noMessages}</p>
                        <Button
                          size="sm"
                          onClick={() => window.location.href = '/Messages'}
                          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                        >
                          {t.sendMessage}
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {recentConversations.map((conv, index) => (
                          <motion.div
                            key={conv.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl cursor-pointer hover:opacity-80"
                            onClick={() => window.location.href = '/Messages'}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-bold text-gray-900">{conv.specialist_name}</p>
                              {conv.unread_count_patient > 0 && (
                                <Badge className="bg-red-500">{conv.unread_count_patient}</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">{conv.last_message}</p>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Widgets */}
              <div className="space-y-6">
                {/* Gamification Widget */}
                <GamificationWidget language={language} />

                {/* Mood Trend */}
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-green-500" />
                      {t.moodTrend}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {moodTrendData.length === 0 ? (
                      <div className="text-center py-8">
                        <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-400 mb-4">{t.noMoodEntries}</p>
                        <Button
                          size="sm"
                          onClick={() => window.location.href = '/MoodJournal'}
                          className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
                        >
                          {t.logMood}
                        </Button>
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={moodTrendData}>
                          <defs>
                            <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis domain={[0, 10]} />
                          <Tooltip />
                          <Area type="monotone" dataKey="intensity" stroke="#10B981" fillOpacity={1} fill="url(#moodGradient)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                {/* Active Treatment Plan */}
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-yellow-500" />
                      {t.activePlan}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!activePlan ? (
                      <div className="text-center py-8">
                        <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-400 mb-4">{t.noPlan}</p>
                        <Button
                          size="sm"
                          onClick={() => window.location.href = '/TreatmentPlans'}
                          className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:opacity-90 text-white"
                        >
                          {t.generatePlan}
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                          <p className="font-bold text-gray-900 mb-2">{activePlan.title}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Progression</span>
                            <Badge className="bg-yellow-500">{activePlan.completion_percentage}%</Badge>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div 
                              className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full"
                              style={{ width: `${activePlan.completion_percentage}%` }}
                            />
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.location.href = '/TreatmentPlans'}
                          className="w-full"
                        >
                          {t.viewAll}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* My Therapists */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>{t.myTherapists}</CardTitle>
              </CardHeader>
              <CardContent>
                {therapistLinks.length === 0 ? (
                  <div className="text-center py-8">
                    <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-400">{t.noTherapists}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {therapistLinks.map((link, index) => (
                      <motion.div
                        key={link.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {link.therapist_name?.[0]?.toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{link.therapist_name}</p>
                            <p className="text-xs text-gray-600">
                              {format(new Date(link.linked_date), 'MMM yyyy', { locale })}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.location.href = '/Messages'}
                            className="flex-1"
                          >
                            <MessageCircle className="w-3 h-3 mr-1" />
                            Message
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.location.href = '/Appointments'}
                            className="flex-1"
                          >
                            <Calendar className="w-3 h-3 mr-1" />
                            RDV
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-6 h-6 text-blue-500" />
                  {t.profileInfo}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-xl">
                      <span className="text-white font-bold text-3xl">
                        {user?.full_name?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{user?.full_name}</h3>
                      <p className="text-gray-600">{user?.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">{t.email}</p>
                      <p className="font-bold text-gray-900">{user?.email}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">{t.country}</p>
                      <p className="font-bold text-gray-900">{user?.country || 'Non spécifié'}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">{t.memberSince}</p>
                      <p className="font-bold text-gray-900">
                        {user?.created_date ? format(new Date(user.created_date), 'MMMM yyyy', { locale }) : '-'}
                      </p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">{t.lastActive}</p>
                      <p className="font-bold text-gray-900">
                        {format(new Date(), 'dd MMMM yyyy', { locale })}
                      </p>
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

          {/* Other tabs redirect to respective pages */}
          <TabsContent value="appointments">
            <Card className="border-none shadow-xl">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-6">Accédez à tous vos rendez-vous</p>
                <Button
                  onClick={() => window.location.href = '/Appointments'}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
                >
                  Voir mes rendez-vous
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages">
            <Card className="border-none shadow-xl">
              <CardContent className="p-12 text-center">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-6">Accédez à toutes vos conversations</p>
                <Button
                  onClick={() => window.location.href = '/Messages'}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                >
                  Voir mes messages
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mood">
            <Card className="border-none shadow-xl">
              <CardContent className="p-12 text-center">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-6">Accédez à votre journal d'humeur complet</p>
                <Button
                  onClick={() => window.location.href = '/MoodJournal'}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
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
