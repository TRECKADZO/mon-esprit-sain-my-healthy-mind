import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Briefcase, 
  Calendar, 
  User, 
  DollarSign,
  TrendingUp,
  Users,
  Clock,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AppointmentHistory from "../components/practice/AppointmentHistory";
import ProfileManagement from "../components/practice/ProfileManagement";
import RevenueTracking from "../components/practice/RevenueTracking";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Gestion de Cabinet",
    subtitle: "Gérez votre pratique professionnelle",
    overview: "Vue d'ensemble",
    appointments: "Historique RDV",
    profile: "Mon Profil",
    revenue: "Revenus",
    stats: {
      totalAppointments: "RDV Total",
      thisMonth: "Ce mois",
      completedSessions: "Sessions complétées",
      activePatients: "Patients actifs",
      revenue: "Revenus",
      avgSessionDuration: "Durée moyenne",
      minutes: "min"
    },
    accessDenied: "Accès restreint",
    specialistsOnly: "Cette page est réservée aux spécialistes.",
    loading: "Chargement des données..."
  },
  en: {
    title: "Practice Management",
    subtitle: "Manage your professional practice",
    overview: "Overview",
    appointments: "Appointment History",
    profile: "My Profile",
    revenue: "Revenue",
    stats: {
      totalAppointments: "Total Appointments",
      thisMonth: "This month",
      completedSessions: "Completed sessions",
      activePatients: "Active patients",
      revenue: "Revenue",
      avgSessionDuration: "Avg. duration",
      minutes: "min"
    },
    accessDenied: "Access Restricted",
    specialistsOnly: "This page is for specialists only.",
    loading: "Loading data..."
  }
};

export default function PracticeManagement() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        console.log("🔍 Current User:", currentUser);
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
    queryFn: async () => {
      if (!user?.email) return [];
      const allAppointments = await base44.entities.Appointment.list();
      return allAppointments.filter(apt => apt.specialist_email === user.email);
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: therapist, isLoading: isLoadingTherapist } = useQuery({
    queryKey: ['therapist', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      
      console.log("🔍 Fetching therapist for email:", user.email);
      
      // Search by user_email field (main field in Therapist entity)
      const therapists = await base44.entities.Therapist.filter({ user_email: user.email });
      console.log("📋 Therapists found:", therapists);
      
      return therapists[0] || null;
    },
    enabled: !!user?.email,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const isSpecialist = user?.profile_type === 'specialist';

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8 flex items-center justify-center">
        <p className="text-gray-600">{t.loading}</p>
      </div>
    );
  }

  if (!isSpecialist) {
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
              <Button 
                onClick={() => window.location.href = '/Dashboard'}
                className="mt-6 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
              >
                Retour au tableau de bord
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Calculate stats
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonthAppointments = appointments.filter(apt => 
    new Date(apt.appointment_date) >= thisMonthStart
  );
  
  const completedSessions = appointments.filter(apt => apt.status === 'completed').length;
  
  const uniquePatients = new Set(
    appointments
      .filter(apt => apt.status === 'completed')
      .map(apt => apt.patient_email)
  );
  
  const avgDuration = appointments.length > 0
    ? Math.round(appointments.reduce((sum, apt) => sum + (apt.duration_minutes || 0), 0) / appointments.length)
    : 0;

  const totalRevenue = appointments
    .filter(apt => apt.status === 'completed')
    .reduce((sum, apt) => sum + (apt.price_per_session || therapist?.price_per_session || 0), 0);

  const stats = [
    {
      label: t.stats.totalAppointments,
      value: appointments.length,
      subValue: `${thisMonthAppointments.length} ${t.stats.thisMonth}`,
      icon: Calendar,
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      label: t.stats.completedSessions,
      value: completedSessions,
      icon: Clock,
      gradient: "from-green-500 to-emerald-500"
    },
    {
      label: t.stats.activePatients,
      value: uniquePatients.size,
      icon: Users,
      gradient: "from-purple-500 to-pink-500"
    },
    {
      label: t.stats.avgSessionDuration,
      value: `${avgDuration} ${t.stats.minutes}`,
      icon: TrendingUp,
      gradient: "from-orange-500 to-red-500"
    }
  ];

  console.log("📊 Therapist data:", therapist);
  console.log("📊 Is loading therapist:", isLoadingTherapist);

  return (
    <div className="min-h-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-32 relative z-0">
      <div className="max-w-7xl mx-auto relative z-0">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-2 md:gap-3">
            <Briefcase className="w-7 h-7 md:w-10 md:h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-sm md:text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-all">
                <CardContent className="p-3 md:p-6">
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-2 md:gap-4">
                    <div className={`w-10 h-10 md:w-14 md:h-14 bg-gradient-to-br ${stat.gradient} rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <stat.icon className="w-5 h-5 md:w-7 md:h-7 text-white" />
                    </div>
                    <div className="text-center md:text-left">
                      <p className="text-xl md:text-3xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-xs md:text-sm text-gray-600">{stat.label}</p>
                      {stat.subValue && (
                        <p className="text-xs md:text-xs text-gray-500 mt-1 hidden md:block">{stat.subValue}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tabs Section */}
        <Tabs defaultValue="profile" className="space-y-4 md:space-y-6 relative z-0">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg h-auto relative z-10">
            <TabsTrigger 
              value="profile" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white py-3 md:py-2 text-xs md:text-sm"
            >
              <User className="w-4 h-4 mr-1.5 shrink-0" />
              <span className="text-[11px] md:text-sm">{language === 'fr' ? 'Profil' : 'Profile'}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="appointments" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white py-3 md:py-2 text-xs md:text-sm"
            >
              <Calendar className="w-4 h-4 mr-1.5 shrink-0" />
              <span className="text-[11px] md:text-sm">{language === 'fr' ? 'RDV' : 'Appts'}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="revenue" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white py-3 md:py-2 text-xs md:text-sm"
            >
              <DollarSign className="w-4 h-4 mr-1.5 shrink-0" />
              <span className="text-[11px] md:text-sm">{language === 'fr' ? 'Revenus' : 'Revenue'}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            {isLoadingTherapist ? (
              <Card className="border-none shadow-xl">
                <CardContent className="p-12 text-center">
                  <p className="text-gray-500">{t.loading}</p>
                </CardContent>
              </Card>
            ) : (
              <ProfileManagement 
                therapist={therapist}
                user={user}
                language={language}
              />
            )}
          </TabsContent>

          <TabsContent value="appointments">
            <AppointmentHistory 
              appointments={appointments}
              language={language}
            />
          </TabsContent>

          <TabsContent value="revenue">
            <RevenueTracking 
              appointments={appointments}
              therapist={therapist}
              language={language}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}