import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, Video, Phone, MapPin, MessageCircle, Plus, X, Check } from "lucide-react";
import { format, addDays, startOfWeek, isSameDay, parseISO } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import AppointmentBookingModal from "../components/appointments/AppointmentBookingModal";
import AppointmentCard from "../components/appointments/AppointmentCard";

const translations = {
  fr: {
    title: "Mes Rendez-vous",
    subtitle: "Gérez vos consultations",
    upcoming: "À venir",
    past: "Passés",
    cancelled: "Annulés",
    bookNew: "Nouveau RDV",
    noAppointments: "Aucun rendez-vous",
    status: {
      pending: "En attente",
      confirmed: "Confirmé",
      completed: "Terminé",
      cancelled: "Annulé",
      no_show: "Absent"
    }
  },
  en: {
    title: "My Appointments",
    subtitle: "Manage your consultations",
    upcoming: "Upcoming",
    past: "Past",
    cancelled: "Cancelled",
    bookNew: "New Appointment",
    noAppointments: "No appointments",
    status: {
      pending: "Pending",
      confirmed: "Confirmed",
      completed: "Completed",
      cancelled: "Cancelled",
      no_show: "No Show"
    }
  }
};

export default function Appointments() {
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
    queryFn: async () => {
      if (!user?.email) return [];
      const isPatient = user.profile_type === 'patient';
      return await base44.entities.Appointment.filter(
        isPatient 
          ? { patient_email: user.email }
          : { specialist_email: user.email }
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

  const updateAppointmentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Appointment.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const upcomingAppointments = appointments
    .filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate >= new Date() && apt.status !== 'cancelled' && apt.status !== 'completed';
    })
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const pastAppointments = appointments
    .filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate < new Date() || apt.status === 'completed';
    })
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const cancelledAppointments = appointments
    .filter(apt => apt.status === 'cancelled')
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  const handleCancelAppointment = (appointment) => {
    updateAppointmentMutation.mutate({
      id: appointment.id,
      data: {
        status: 'cancelled',
        cancelled_by: user?.email,
        cancellation_reason: 'Cancelled by user'
      }
    });
  };

  const handleReschedule = (appointment) => {
    // TODO: Implement reschedule logic
    console.log('Reschedule:', appointment);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Calendar className="w-10 h-10 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-lg text-gray-600">{t.subtitle}</p>
          </div>
          {user?.profile_type === 'patient' && (
            <Button
              onClick={() => setShowBookingModal(true)}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              {t.bookNew}
            </Button>
          )}
        </div>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-white shadow-lg">
            <TabsTrigger 
              value="upcoming"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              {t.upcoming}
              {upcomingAppointments.length > 0 && (
                <Badge className="ml-2 bg-white text-blue-600">
                  {upcomingAppointments.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger 
              value="past"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gray-500 data-[state=active]:to-gray-600 data-[state=active]:text-white"
            >
              {t.past}
            </TabsTrigger>
            <TabsTrigger 
              value="cancelled"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              {t.cancelled}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            {upcomingAppointments.length === 0 ? (
              <Card className="border-none shadow-xl">
                <CardContent className="p-12 text-center">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">{t.noAppointments}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingAppointments.map((appointment, index) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    index={index}
                    onCancel={handleCancelAppointment}
                    onReschedule={handleReschedule}
                    language={language}
                    userType={user?.profile_type}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past">
            {pastAppointments.length === 0 ? (
              <Card className="border-none shadow-xl">
                <CardContent className="p-12 text-center">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">{t.noAppointments}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pastAppointments.map((appointment, index) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    index={index}
                    language={language}
                    userType={user?.profile_type}
                    isPast
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="cancelled">
            {cancelledAppointments.length === 0 ? (
              <Card className="border-none shadow-xl">
                <CardContent className="p-12 text-center">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">{t.noAppointments}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cancelledAppointments.map((appointment, index) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    index={index}
                    language={language}
                    userType={user?.profile_type}
                    isCancelled
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {showBookingModal && (
        <AppointmentBookingModal
          open={showBookingModal}
          onClose={() => setShowBookingModal(false)}
          language={language}
          user={user}
        />
      )}
    </div>
  );
}