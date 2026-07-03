import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, Settings, Bell, AlertCircle, Info } from "lucide-react";
import AvailabilityManager from "../components/appointments/AvailabilityManager";
import AppointmentManagement from "../components/appointments/AppointmentManagement";
import ReminderManager from "../components/appointments/ReminderManager";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const translations = {
  fr: {
    title: "Mon Agenda",
    subtitle: "Gérez vos disponibilités et rendez-vous",
    availability: "Disponibilités",
    appointments: "Rendez-vous",
    reminders: "Rappels",
    accessDenied: "Accès Restreint",
    specialistsOnly: "Cette page est réservée aux spécialistes.",
    loading: "Chargement...",
    profileTip: "Astuce",
    profileTipText: "Complétez votre profil professionnel pour permettre aux patients de mieux vous connaître et augmenter vos réservations.",
    completeProfile: "Compléter mon profil"
  },
  en: {
    title: "My Schedule",
    subtitle: "Manage your availability and appointments",
    availability: "Availability",
    appointments: "Appointments",
    reminders: "Reminders",
    accessDenied: "Access Restricted",
    specialistsOnly: "This page is for specialists only.",
    loading: "Loading...",
    profileTip: "Tip",
    profileTipText: "Complete your professional profile to help patients know you better and increase bookings.",
    completeProfile: "Complete my profile"
  }
};

export default function Agenda() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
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

  const { data: therapist } = useQuery({
    queryKey: ['therapist', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const therapists = await base44.entities.Therapist.filter({ user_email: user.email });
      return therapists[0] || null;
    },
    enabled: !!user?.email,
    retry: false,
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
        <Card className="border-none shadow-xl">
          <CardContent className="p-12 text-center">
            <Clock className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600 text-lg">{t.loading}</p>
          </CardContent>
        </Card>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Calendar className="w-10 h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Profile Completion Tip */}
        {!therapist && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Card className="border-none shadow-lg bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-blue-500">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Info className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-gray-900">{t.profileTip}</h3>
                      <Badge className="bg-blue-500 text-white">Optionnel</Badge>
                    </div>
                    <p className="text-gray-700 text-sm mb-3">
                      {t.profileTipText}
                    </p>
                    <Link to={createPageUrl("SpecialistProfileSetup")}>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                      >
                        {t.completeProfile}
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <Tabs defaultValue="availability" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-3 bg-white shadow-lg">
            <TabsTrigger 
              value="availability"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white"
            >
              <Settings className="w-4 h-4 mr-2" />
              {t.availability}
            </TabsTrigger>
            <TabsTrigger 
              value="appointments"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t.appointments}
            </TabsTrigger>
            <TabsTrigger 
              value="reminders"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white"
            >
              <Bell className="w-4 h-4 mr-2" />
              {t.reminders}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="availability">
            <AvailabilityManager 
              specialistEmail={user.email}
              language={language}
            />
          </TabsContent>

          <TabsContent value="appointments">
            <AppointmentManagement 
              specialistEmail={user.email}
              language={language}
            />
          </TabsContent>

          <TabsContent value="reminders">
            <ReminderManager 
              language={language}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}