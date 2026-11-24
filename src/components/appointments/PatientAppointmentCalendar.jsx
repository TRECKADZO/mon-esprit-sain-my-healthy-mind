import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock, Video, Phone, MapPin, MessageCircle, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import AvailableSpecialistsForDate from "@/components/appointments/AvailableSpecialistsForDate";

const translations = {
  fr: {
    title: "Mon Calendrier",
    myAppointments: "Mes rendez-vous",
    confirmed: "Confirmé",
    pending: "En attente",
    completed: "Terminé",
    cancelled: "Annulé",
    bookAppointment: "Prendre RDV",
    today: "Aujourd'hui",
    noAppointments: "Aucun rendez-vous ce jour",
    viewDetails: "Voir détails"
  },
  en: {
    title: "My Calendar",
    myAppointments: "My appointments",
    confirmed: "Confirmed",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled",
    bookAppointment: "Book appointment",
    today: "Today",
    noAppointments: "No appointments this day",
    viewDetails: "View details"
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

export default function PatientAppointmentCalendar({ language = "fr", onBookAppointment }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());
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

  const { data: appointments } = useQuery({
    queryKey: ['myAppointments', user?.email],
    queryFn: () => base44.entities.Appointment.filter({
      $or: [{ patient_email: user.email }, { specialist_email: user.email }]
    }),
    enabled: !!user?.email,
    initialData: [],
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getAppointmentsForDay = (day) => {
    return appointments.filter(apt => 
      isSameDay(new Date(apt.appointment_date), day)
    );
  };

  const selectedDayAppointments = getAppointmentsForDay(selectedDay);

  const statusColors = {
    confirmed: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    completed: "bg-blue-100 text-blue-800",
    cancelled: "bg-red-100 text-red-800",
    no_show: "bg-gray-100 text-gray-800"
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-7 h-7 text-blue-500" />
          {t.title}
        </h2>
        {onBookAppointment && (
          <Button
            onClick={onBookAppointment}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t.bookAppointment}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="border-none shadow-xl lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="icon"
                aria-label="Mois précédent"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h3 className="text-lg font-bold text-gray-900">
                {format(currentMonth, "MMMM yyyy", { locale })}
              </h3>
              <Button
                variant="outline"
                size="icon"
                aria-label="Mois suivant"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {(language === 'fr'
                ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
                : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']).map(day => (
                <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-2">
              {/* Empty cells for days before month starts */}
              {Array.from({ length: (monthStart.getDay() + 6) % 7 }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square" />
              ))}

              {/* Month days */}
              {daysInMonth.map(day => {
                const dayAppointments = getAppointmentsForDay(day);
                const hasAppointments = dayAppointments.length > 0;
                const isToday = isSameDay(day, new Date());
                const isSelected = isSameDay(day, selectedDay);

                return (
                  <motion.button
                    key={day.toString()}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedDay(day)}
                    className={`aspect-square rounded-lg p-2 text-sm font-medium transition-all relative ${
                      isSelected
                        ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg'
                        : isToday
                        ? 'bg-blue-100 text-blue-900 border-2 border-blue-500'
                        : hasAppointments
                        ? 'bg-purple-50 text-purple-900 hover:bg-purple-100'
                        : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    {format(day, 'd')}
                    {hasAppointments && !isSelected && (
                      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-0.5">
                        {dayAppointments.slice(0, 3).map((_, i) => (
                          <div key={i} className="w-1 h-1 rounded-full bg-purple-500" />
                        ))}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Selected Day Details */}
        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg">
              {format(selectedDay, "d MMMM yyyy", { locale })}
            </CardTitle>
            {isSameDay(selectedDay, new Date()) && (
              <Badge className="w-fit bg-blue-100 text-blue-800">{t.today}</Badge>
            )}
          </CardHeader>
          <CardContent>
            {selectedDayAppointments.length > 0 ? (
              <div className="space-y-3">
                {selectedDayAppointments.map((apt) => {
                  const Icon = sessionTypeIcons[apt.session_type] || CalendarIcon;
                  return (
                    <motion.div
                      key={apt.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-4 bg-gray-50 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start gap-3 mb-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900">{apt.specialist_name}</p>
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(new Date(apt.appointment_date), "HH:mm", { locale })}
                          </p>
                        </div>
                      </div>
                      <Badge className={statusColors[apt.status]}>
                        {t[apt.status]}
                      </Badge>
                      {apt.notes && (
                        <p className="text-xs text-gray-600 mt-2 italic line-clamp-2">
                          "{apt.notes}"
                        </p>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">{t.noAppointments}</p>
                {onBookAppointment && (
                  <Button
                    onClick={onBookAppointment}
                    variant="outline"
                    size="sm"
                    className="mt-4 border-blue-300 text-blue-700 hover:bg-blue-50"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    {t.bookAppointment}
                  </Button>
                )}
              </div>
            )}
            <AvailableSpecialistsForDate date={selectedDay} language={language} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}