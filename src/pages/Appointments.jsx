import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Plus } from "lucide-react";
import AppointmentCard from "../components/appointments/AppointmentCard";
import SmartBookingSystem from "../components/appointments/SmartBookingSystem";
import { PageTransition, ScaleIn, ListItemTransition } from "../components/ui/page-transition";
import { SkeletonAppointment } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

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

  const upcomingAppointments = appointments.filter(apt => {
    try {
      if (apt.status !== 'confirmed' && apt.status !== 'pending') return false;
      const aptDate = new Date(apt.appointment_date);
      const now = new Date();
      if (isNaN(aptDate.getTime())) return false;
      return aptDate > now;
    } catch (error) {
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
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8 safe-bottom">
        <PullToRefresh onRefresh={refetchAppointments}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-2 md:gap-3">
                    <Calendar className="w-8 h-8 md:w-10 md:h-10 text-blue-500" />
                    {t.title}
                  </h1>
                  <p className="text-base md:text-lg text-gray-600">{t.subtitle}</p>
                </div>
                {isPatient && (
                  <Button
                    onClick={() => setShowBooking(true)}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white h-10 md:h-12 text-sm md:text-base active:scale-95 shadow-lg"
                  >
                    <Plus className="w-5 h-5 md:mr-2" />
                    <span className="hidden md:inline">{t.bookAppointment}</span>
                  </Button>
                )}
              </div>
            </ScaleIn>

            <Tabs defaultValue="upcoming" className="space-y-4 md:space-y-6">
              <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg rounded-xl h-12 md:h-auto">
                <TabsTrigger value="upcoming" className="text-xs md:text-base rounded-lg">
                  <span className="hidden md:inline">{t.upcoming}</span>
                  <span className="md:hidden">À venir</span>
                  <span className="ml-1">({upcomingAppointments.length})</span>
                </TabsTrigger>
                <TabsTrigger value="past" className="text-xs md:text-base rounded-lg">
                  <span className="hidden md:inline">{t.past}</span>
                  <span className="md:hidden">Passés</span>
                  <span className="ml-1">({pastAppointments.length})</span>
                </TabsTrigger>
                <TabsTrigger value="cancelled" className="text-xs md:text-base rounded-lg">
                  <span className="hidden md:inline">{t.cancelled}</span>
                  <span className="md:hidden">Annulés</span>
                  <span className="ml-1">({cancelledAppointments.length})</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="space-y-3 md:space-y-4 momentum-scroll">
                {isLoading ? (
                  <>
                    <SkeletonAppointment />
                    <SkeletonAppointment />
                    <SkeletonAppointment />
                  </>
                ) : upcomingAppointments.length > 0 ? (
                  upcomingAppointments.map((apt, index) => (
                    <ListItemTransition key={apt.id} index={index}>
                      <AppointmentCard appointment={apt} language={language} user={user} />
                    </ListItemTransition>
                  ))
                ) : (
                  <ScaleIn>
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 md:p-12 text-center empty-state">
                        <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-base">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                )}
              </TabsContent>

              <TabsContent value="past" className="space-y-3 md:space-y-4 momentum-scroll">
                {pastAppointments.length > 0 ? (
                  pastAppointments.map((apt, index) => (
                    <ListItemTransition key={apt.id} index={index}>
                      <AppointmentCard appointment={apt} language={language} user={user} />
                    </ListItemTransition>
                  ))
                ) : (
                  <ScaleIn>
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 md:p-12 text-center empty-state">
                        <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-base">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                )}
              </TabsContent>

              <TabsContent value="cancelled" className="space-y-3 md:space-y-4 momentum-scroll">
                {cancelledAppointments.length > 0 ? (
                  cancelledAppointments.map((apt, index) => (
                    <ListItemTransition key={apt.id} index={index}>
                      <AppointmentCard appointment={apt} language={language} user={user} />
                    </ListItemTransition>
                  ))
                ) : (
                  <ScaleIn>
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 md:p-12 text-center empty-state">
                        <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-base">{t.noAppointments}</p>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </PullToRefresh>
      </div>

      {showBooking && (
        <SmartBookingSystem
          open={showBooking}
          onClose={handleCloseBooking}
          language={language}
        />
      )}
    </PageTransition>
  );
}