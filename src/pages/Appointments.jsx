import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Plus, AlertCircle } from "lucide-react";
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
    noAppointments: "Aucun rendez-vous"
  },
  en: {
    title: "My Appointments",
    subtitle: "Manage your consultations",
    bookAppointment: "Book",
    upcoming: "Upcoming",
    past: "Past",
    cancelled: "Cancelled",
    noAppointments: "No appointments"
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

  const { data: appointments } = useQuery({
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
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.appointment_date);
    return isFuture(aptDate) && (apt.status === 'confirmed' || apt.status === 'pending');
  });

  const pastAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.appointment_date);
    return isPast(aptDate) && apt.status === 'completed';
  });

  const cancelledAppointments = appointments.filter(apt => 
    apt.status === 'cancelled' || apt.status === 'no_show'
  );

  const isPatient = user?.profile_type === 'patient';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Calendar className="w-10 h-10 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-lg text-gray-600">{t.subtitle}</p>
          </div>
          {isPatient && (
            <Button
              onClick={() => setShowBooking(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              {t.bookAppointment}
            </Button>
          )}
        </div>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-3 bg-white shadow-lg">
            <TabsTrigger value="upcoming">
              {t.upcoming} ({upcomingAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="past">
              {t.past} ({pastAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled">
              {t.cancelled} ({cancelledAppointments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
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
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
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
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-4">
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
          </TabsContent>
        </Tabs>
      </div>

      {showBooking && (
        <SmartBookingSystem
          open={showBooking}
          onClose={() => setShowBooking(false)}
          language={language}
        />
      )}
    </div>
  );
}