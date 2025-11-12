import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar as CalendarIcon, Plus, Video, AlertCircle } from "lucide-react";
import AppointmentCard from "../components/appointments/AppointmentCard";
import AppointmentBookingModal from "../components/appointments/AppointmentBookingModal";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Rendez-vous",
    subtitle: "Gérez vos consultations",
    upcoming: "À venir",
    past: "Passés",
    cancelled: "Annulés",
    noAppointments: "Aucun rendez-vous",
    bookAppointment: "Prendre rendez-vous",
    videoCallInfo: "Les consultations vidéo peuvent être démarrées 15 minutes avant l'heure prévue"
  },
  en: {
    title: "Appointments",
    subtitle: "Manage your consultations",
    upcoming: "Upcoming",
    past: "Past",
    cancelled: "Cancelled",
    noAppointments: "No appointments",
    bookAppointment: "Book appointment",
    videoCallInfo: "Video consultations can be started 15 minutes before scheduled time"
  }
};

export default function Appointments() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const queryClient = useQueryClient();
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

  const { data: appointments } = useQuery({
    queryKey: ['appointments', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const allAppointments = await base44.entities.Appointment.list('-appointment_date');
      return allAppointments.filter(apt => 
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

  const cancelAppointmentMutation = useMutation({
    mutationFn: async (appointmentId) => {
      return await base44.entities.Appointment.update(appointmentId, {
        status: "cancelled",
        cancelled_by: user.email,
        cancellation_reason: "Cancelled by user"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    }
  });

  const now = new Date();
  const upcomingAppointments = appointments.filter(apt => 
    new Date(apt.appointment_date) > now && 
    apt.status !== "cancelled" && 
    apt.status !== "completed"
  );

  const pastAppointments = appointments.filter(apt => 
    new Date(apt.appointment_date) <= now || 
    apt.status === "completed"
  );

  const cancelledAppointments = appointments.filter(apt => 
    apt.status === "cancelled"
  );

  const userType = user?.profile_type === "specialist" ? "specialist" : "patient";
  const isPatient = userType === "patient";

  const handleCancel = (appointment) => {
    if (confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) {
      cancelAppointmentMutation.mutate(appointment.id);
    }
  };

  const handleReschedule = (appointment) => {
    // TODO: Implement reschedule functionality
    alert("Fonctionnalité de reprogrammation à venir");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <CalendarIcon className="w-10 h-10 text-blue-500" />
              {t.title}
            </h1>
            <p className="text-lg text-gray-600">{t.subtitle}</p>
          </div>
          {isPatient && (
            <Button
              onClick={() => setShowBookingModal(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              {t.bookAppointment}
            </Button>
          )}
        </div>

        {/* Video Call Info */}
        <Card className="border-none shadow-lg mb-6 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardContent className="p-4 flex items-start gap-3">
            <Video className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-700">{t.videoCallInfo}</p>
          </CardContent>
        </Card>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-white shadow-lg">
            <TabsTrigger value="upcoming" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white">
              {t.upcoming} ({upcomingAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="past" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white">
              {t.past} ({pastAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white">
              {t.cancelled} ({cancelledAppointments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            {upcomingAppointments.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {upcomingAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    language={language}
                    userType={userType}
                    user={user}
                    onCancel={handleCancel}
                    onReschedule={handleReschedule}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-none shadow-lg">
                <CardContent className="p-12 text-center">
                  <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">{t.noAppointments}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="past">
            {pastAppointments.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {pastAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    language={language}
                    userType={userType}
                    user={user}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-none shadow-lg">
                <CardContent className="p-12 text-center">
                  <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">{t.noAppointments}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="cancelled">
            {cancelledAppointments.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {cancelledAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    language={language}
                    userType={userType}
                    user={user}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-none shadow-lg">
                <CardContent className="p-12 text-center">
                  <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">{t.noAppointments}</p>
                </CardContent>
              </Card>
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