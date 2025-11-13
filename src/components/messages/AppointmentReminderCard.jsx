import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Video, Phone, MessageCircle, MapPin, Bell, CheckCircle } from "lucide-react";
import { format, parseISO, formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    appointmentReminder: "Rappel de rendez-vous",
    upcoming: "Prochain rendez-vous",
    tomorrow: "Demain",
    today: "Aujourd'hui",
    in: "dans",
    with: "avec",
    duration: "Durée",
    minutes: "min",
    viewDetails: "Voir détails",
    addToCalendar: "Ajouter au calendrier",
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    }
  },
  en: {
    appointmentReminder: "Appointment reminder",
    upcoming: "Upcoming appointment",
    tomorrow: "Tomorrow",
    today: "Today",
    in: "in",
    with: "with",
    duration: "Duration",
    minutes: "min",
    viewDetails: "View details",
    addToCalendar: "Add to calendar",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In-person"
    }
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

export default function AppointmentReminderCard({ appointment, language = "fr", userType = "patient" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const Icon = sessionTypeIcons[appointment.session_type] || Calendar;
  const gradient = sessionTypeColors[appointment.session_type];
  const aptDateTime = parseISO(appointment.appointment_date);
  const now = new Date();
  const hoursUntil = (aptDateTime - now) / (1000 * 60 * 60);

  const getTimeLabel = () => {
    if (hoursUntil < 24 && hoursUntil > 0) {
      return t.today;
    } else if (hoursUntil < 48 && hoursUntil > 24) {
      return t.tomorrow;
    }
    return formatDistanceToNow(aptDateTime, { locale, addSuffix: true });
  };

  const isUrgent = hoursUntil < 2 && hoursUntil > 0;
  const otherPersonName = userType === 'patient' ? appointment.specialist_name : appointment.patient_name;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-4"
    >
      <Card className={`border-none shadow-lg ${isUrgent ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-orange-500' : 'bg-gradient-to-r from-blue-50 to-purple-50'}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Bell className={`w-4 h-4 ${isUrgent ? 'text-orange-600 animate-pulse' : 'text-blue-600'}`} />
                <p className="font-bold text-gray-900 text-sm">
                  {t.appointmentReminder}
                </p>
                {isUrgent && (
                  <Badge className="bg-orange-500 text-white text-xs animate-pulse">
                    {t.in} {Math.round(hoursUntil * 60)} min
                  </Badge>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700 font-medium">
                    {format(aptDateTime, "EEEE d MMMM yyyy", { locale })}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700 font-medium">
                    {format(aptDateTime, "HH:mm", { locale })} ({appointment.duration_minutes} {t.minutes})
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">
                    {t.with} <span className="font-bold">{otherPersonName}</span>
                  </span>
                </div>
                
                <Badge className="bg-blue-100 text-blue-800 text-xs">
                  {t.sessionTypes[appointment.session_type]}
                </Badge>
              </div>

              {appointment.notes && (
                <div className="mt-3 p-2 bg-white/50 rounded-lg">
                  <p className="text-xs text-gray-600 italic">
                    "{appointment.notes}"
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}