import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDays, Clock, User, Plus } from "lucide-react";
import SmartBookingSystem from "../components/appointments/SmartBookingSystem";
import PatientAppointmentCalendar from "../components/appointments/PatientAppointmentCalendar";
import AppointmentCard from "../components/appointments/AppointmentCard";
import CancelModal from "../components/appointments/CancelModal";
import RescheduleModal from "../components/appointments/RescheduleModal";
import { PageTransition, ScaleIn, ListItemTransition } from "../components/ui/page-transition";
import { SkeletonAppointment } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

const translations = {
  fr: {
    title: "Mes Rendez-vous",
    subtitle: "Gérez vos consultations et rendez-vous",
    calendar: "Calendrier",
    upcoming: "À venir",
    past: "Passés",
    cancelled: "Annulés",
    book: "Nouveau RDV",
    noUpcoming: "Aucun rendez-vous à venir",
    noPast: "Aucun rendez-vous passé",
    noCancelled: "Aucun rendez-vous annulé",
  },
  en: {
    title: "My Appointments",
    subtitle: "Manage your consultations and appointments",
    calendar: "Calendar",
    upcoming: "Upcoming",
    past: "Past",
    cancelled: "Cancelled",
    book: "New Appointment",
    noUpcoming: "No upcoming appointments",
    noPast: "No past appointments",
    noCancelled: "No cancelled appointments",
  }
};

export default function Appointments() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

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

  const { data: appointments = [], isLoading, refetch: refetchAppointments } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => base44.entities.Appointment.list('-appointment_date'),
    staleTime: 0,
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];
  const isPatient = !!user && user.profile_type !== 'specialist';

  const now = new Date();
  const upcomingAppointments = appointments
    .filter(apt => new Date(apt.appointment_date) >= now && apt.status !== 'cancelled')
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));
  const pastAppointments = appointments.filter(apt => 
    new Date(apt.appointment_date) < now && apt.status !== 'cancelled'
  );
  const cancelledAppointments = appointments.filter(apt => 
    apt.status === 'cancelled'
  );

  if (showBooking) {
    return (
      <SmartBookingSystem
        open={showBooking}
        onClose={() => setShowBooking(false)}
        language={language}
        user={user}
      />
    );
  }

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={refetchAppointments}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-6 md:mb-8 flex items-center justify-between">
                <div>
                  <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-2 md:gap-3">
                    <Calendar className="w-8 h-8 md:w-12 md:h-12 text-blue-500" />
                    {t.title}
                  </h1>
                  <p className="text-base md:text-lg text-gray-600">{t.subtitle}</p>
                </div>
                
                {isPatient && (
                  <Button
                    onClick={() => setShowBooking(true)}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:opacity-90 active:scale-95"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    <span className="hidden md:inline">{t.book}</span>
                  </Button>
                )}
              </div>
            </ScaleIn>

            <ScaleIn delay={0.1}>
              <Tabs defaultValue="calendar" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4 bg-white shadow-lg rounded-xl overflow-hidden">
                  <TabsTrigger
                    value="calendar"
                    className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-blue-500 data-[state=active]:text-white"
                  >
                    <CalendarDays className="w-4 h-4 mr-1 sm:mr-2" />
                    {t.calendar}
                  </TabsTrigger>
                  <TabsTrigger
                    value="upcoming"
                    className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white"
                  >
                    <Clock className="w-4 h-4 mr-1 sm:mr-2" />
                    {t.upcoming}
                  </TabsTrigger>
                  <TabsTrigger
                    value="past"
                    className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white"
                  >
                    <Calendar className="w-4 h-4 mr-1 sm:mr-2" />
                    {t.past}
                  </TabsTrigger>
                  <TabsTrigger
                    value="cancelled"
                    className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
                    {t.cancelled}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="calendar">
                  <PatientAppointmentCalendar
                    language={language}
                    onBookAppointment={isPatient ? () => setShowBooking(true) : undefined}
                  />
                </TabsContent>

                <TabsContent value="upcoming">
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <SkeletonAppointment key={i} />
                      ))}
                    </div>
                  ) : upcomingAppointments.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingAppointments.map((apt, idx) => (
                        <ListItemTransition key={apt.id} index={idx}>
                          <AppointmentCard
                            appointment={apt}
                            language={language}
                            user={user}
                            userType={apt.specialist_email === user?.email ? "specialist" : "patient"}
                            onCancel={setCancelTarget}
                            onReschedule={setRescheduleTarget}
                          />
                        </ListItemTransition>
                      ))}
                    </div>
                  ) : (
                    <Card className="border-none shadow-xl overflow-hidden">
                      <CardContent className="p-12 text-center empty-state">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-lg text-gray-400">{t.noUpcoming}</p>
                        {isPatient && (
                          <Button
                            onClick={() => setShowBooking(true)}
                            className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:opacity-90"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            {t.book}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="past">
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <SkeletonAppointment key={i} />
                      ))}
                    </div>
                  ) : pastAppointments.length > 0 ? (
                    <div className="space-y-4">
                      {pastAppointments.map((apt, idx) => (
                        <ListItemTransition key={apt.id} index={idx}>
                          <AppointmentCard
                            appointment={apt}
                            language={language}
                            user={user}
                            userType={apt.specialist_email === user?.email ? "specialist" : "patient"}
                            onCancel={setCancelTarget}
                            onReschedule={setRescheduleTarget}
                          />
                        </ListItemTransition>
                      ))}
                    </div>
                  ) : (
                    <Card className="border-none shadow-xl overflow-hidden">
                      <CardContent className="p-12 text-center empty-state">
                        <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-lg text-gray-400">{t.noPast}</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="cancelled">
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <SkeletonAppointment key={i} />
                      ))}
                    </div>
                  ) : cancelledAppointments.length > 0 ? (
                    <div className="space-y-4">
                      {cancelledAppointments.map((apt, idx) => (
                        <ListItemTransition key={apt.id} index={idx}>
                          <AppointmentCard
                            appointment={apt}
                            language={language}
                            user={user}
                            userType={apt.specialist_email === user?.email ? "specialist" : "patient"}
                            onCancel={setCancelTarget}
                            onReschedule={setRescheduleTarget}
                          />
                        </ListItemTransition>
                      ))}
                    </div>
                  ) : (
                    <Card className="border-none shadow-xl overflow-hidden">
                      <CardContent className="p-12 text-center empty-state">
                        <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-lg text-gray-400">{t.noCancelled}</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </ScaleIn>
          </div>
        </PullToRefresh>

        {cancelTarget && (
          <CancelModal
            open
            onClose={() => setCancelTarget(null)}
            appointment={cancelTarget}
            language={language}
            user={user}
          />
        )}
        {rescheduleTarget && (
          <RescheduleModal
            open
            onClose={() => setRescheduleTarget(null)}
            appointment={rescheduleTarget}
            language={language}
            user={user}
          />
        )}
      </div>
    </PageTransition>
  );
}