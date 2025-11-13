import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Video, Phone, MessageCircle, MapPin, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Prochains RDV",
    today: "Aujourd'hui",
    tomorrow: "Demain",
    noAppointments: "Aucun RDV à venir",
    viewAll: "Voir tous",
    in: "dans",
    minutes: "minutes",
    hours: "heures"
  },
  en: {
    title: "Upcoming Appointments",
    today: "Today",
    tomorrow: "Tomorrow",
    noAppointments: "No upcoming appointments",
    viewAll: "View all",
    in: "in",
    minutes: "minutes",
    hours: "hours"
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const sessionTypeColors = {
  video: "from-blue-500 to-cyan-500",
  phone: "from-green-500 to-emerald-500",
  chat: "from-purple-500 to-pink-500",
  in_person: "from-orange-500 to-red-500"
};

export default function UpcomingAppointmentsWidget({ appointments = [], language = "fr" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const getTimeUntil = (date) => {
    const now = new Date();
    const aptDate = new Date(date);
    const diff = aptDate - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours < 1) {
      return `${t.in} ${minutes} ${t.minutes}`;
    }
    return `${t.in} ${hours} ${t.hours}`;
  };

  const isToday = (date) => {
    const today = new Date();
    const aptDate = new Date(date);
    return aptDate.toDateString() === today.toDateString();
  };

  const isTomorrow = (date) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const aptDate = new Date(date);
    return aptDate.toDateString() === tomorrow.toDateString();
  };

  const upcomingToday = appointments.filter(apt => isToday(apt.appointment_date)).slice(0, 3);

  return (
    <Card className="border-none shadow-xl h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-blue-500" />
            {t.title}
          </CardTitle>
          <Badge className="bg-blue-100 text-blue-800">
            {appointments.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {upcomingToday.length > 0 ? (
          <div className="space-y-3">
            {upcomingToday.map((apt, idx) => {
              const Icon = sessionTypeIcons[apt.session_type] || Calendar;
              const gradient = sessionTypeColors[apt.session_type];
              const now = new Date();
              const aptTime = new Date(apt.appointment_date);
              const isUrgent = (aptTime - now) < 30 * 60 * 1000; // Less than 30 min

              return (
                <motion.div
                  key={apt.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`p-4 rounded-xl border-l-4 transition-all hover:shadow-md ${
                    isUrgent 
                      ? 'border-red-500 bg-red-50' 
                      : 'border-blue-500 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 bg-gradient-to-br ${gradient} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">
                        {apt.patient_name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {format(aptTime, "HH:mm", { locale })}
                        </span>
                        {isUrgent && (
                          <Badge className="bg-red-500 text-white text-xs">
                            {getTimeUntil(apt.appointment_date)}
                          </Badge>
                        )}
                      </div>
                      {apt.notes && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-1 italic">
                          "{apt.notes}"
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {appointments.length > 3 && (
              <Button
                variant="outline"
                className="w-full mt-3"
                onClick={() => window.location.href = '/Appointments'}
              >
                {t.viewAll} ({appointments.length})
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">{t.noAppointments}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}