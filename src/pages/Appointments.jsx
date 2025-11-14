import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Plus, RefreshCw } from "lucide-react";
import AppointmentCard from "../components/appointments/AppointmentCard";
import SmartBookingSystem from "../components/appointments/SmartBookingSystem";
import { parseISO, isFuture, isPast } from "date-fns";

const translations = {
  fr: {
    title: "Mes Rendez-vous",
    subtitle: "Gérez vos consultations",
    bookAppointment: "Réserver",
    upcoming: "À venir",
    past: "Passés",
    cancelled: "Annulés",
    noAppointments: "Aucun rendez-vous",
    refresh: "Actualiser"
  },
  en: {
    title: "My Appointments",
    subtitle: "Manage your consultations",
    bookAppointment: "Book",
    upcoming: "Upcoming",
    past: "Past",
    cancelled: "Cancelled",
    noAppointments: "No appointments",
    refresh: "Refresh"
  }
};

export default function Appointments() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: appointments, refetch: refetchAppointments, isLoading } = useQuery({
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

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // CORRECTION ROBUSTE: Parse dates de manière plus sûre
  const upcomingAppointments = appointments.filter(apt => {
    try {
      // Accepter pending ET confirmed
      if (apt.status !== 'confirmed' && apt.status !== 'pending') return false;
      
      const aptDate = new Date(apt.appointment_date);
      const now = new Date();
      
      // Vérifier que la date est valide
      if (isNaN(aptDate.getTime())) {
        console.error("❌ Invalid date:", apt.appointment_date);
        return false;
      }
      
      return aptDate > now;
    } catch (error) {
      console.error("❌ Error parsing appointment:", apt.id, error);
      return false;
    }
  });

  const pastAppointments = appointments.filter(apt => {
    try {
      if (apt.status !== 'completed') return false;
      const aptDate = new Date(apt.appointment_date);
      if (isNaN(aptDate.getTime())) return false;
      return aptDate <= new Date();
    } catch (error) {
      return false;
    }
  });

  const cancelledAppointments = appointments.filter(apt => 
    apt.status === 'cancelled' || apt.status === 'no_show'
  );

  const isPatient = user?.profile_type === 'patient';

  const handleCloseBooking = () => {
    setShowBooking(false);
    setTimeout(() => {
      refetchAppointments();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-2 md:gap-3">
              <Calendar className="w-8 h-8 md:w-10 md:h-10 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-base md:text-lg text-gray-600">{t.subtitle}</p>
          </div>
          <div className="flex gap-2 md:gap-3">
            <Button
              onClick={() => refetchAppointments()}
              variant="outline"
              disabled={isLoading}
              size="sm"
              className="h-10 md:h-auto"
            >
              <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">{t.refresh}</span>
            </Button>
            {isPatient && (
              <Button
                onClick={() => setShowBooking(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white h-10 md:h-auto text-sm md:text-base"
              >
                <Plus className="w-5 h-5 md:mr-2" />
                <span className="hidden md:inline">{t.bookAppointment}</span>
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="upcoming" className="space-y-4 md:space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg h-12 md:h-auto">
            <TabsTrigger value="upcoming" className="text-xs md:text-base">
              <span className="hidden md:inline">{t.upcoming}</span>
              <span className="md:hidden">À venir</span>
              <span className="ml-1">({upcomingAppointments.length})</span>
            </TabsTrigger>
            <TabsTrigger value="past" className="text-xs md:text-base">
              <span className="hidden md:inline">{t.past}</span>
              <span className="md:hidden">Passés</span>
              <span className="ml-1">({pastAppointments.length})</span>
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="text-xs md:text-base">
              <span className="hidden md:inline">{t.cancelled}</span>
              <span className="md:hidden">Annulés</span>
              <span className="ml-1">({cancelledAppointments.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-3 md:space-y-4">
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
          </TabsContent>

          <TabsContent value="past" className="space-y-3 md:space-y-4">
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
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-3 md:space-y-4">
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
          </TabsContent>
        </Tabs>
      </div>

      {showBooking && (
        <SmartBookingSystem
          open={showBooking}
          onClose={handleCloseBooking}
          language={language}
        />
      )}
    </div>
  );
}