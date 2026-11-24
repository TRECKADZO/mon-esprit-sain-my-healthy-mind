import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Video, Phone, MessageCircle, MapPin, Clock } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { openExternalUrl } from "@/lib/safeUrl";

const translations = {
  fr: {
    title: "Rendez-vous à venir",
    noAppointments: "Aucun rendez-vous programmé",
    today: "Aujourd'hui",
    tomorrow: "Demain",
    joinSession: "Rejoindre",
    viewDetails: "Détails",
    with: "avec",
    in: "dans"
  },
  en: {
    title: "Upcoming Appointments",
    noAppointments: "No upcoming appointments",
    today: "Today",
    tomorrow: "Tomorrow",
    joinSession: "Join",
    viewDetails: "Details",
    with: "with",
    in: "in"
  }
};

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

export default function UpcomingAppointments({ appointments, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  if (!appointments || appointments.length === 0) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noAppointments}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSessionIcon = (type) => {
    const Icon = sessionIcons[type] || Video;
    return Icon;
  };

  const getTimeUntil = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = date - now;
    
    if (diff < 0) return null;
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min`;
    return formatDistanceToNow(date, { locale, addSuffix: true });
  };

  const isToday = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isTomorrow = (dateString) => {
    const date = new Date(dateString);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return date.toDateString() === tomorrow.toDateString();
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {appointments.map((appointment, index) => {
            const Icon = getSessionIcon(appointment.session_type);
            const timeUntil = getTimeUntil(appointment.session_date);
            const showToday = isToday(appointment.session_date);
            const showTomorrow = isTomorrow(appointment.session_date);

            return (
              <motion.div
                key={appointment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`${showToday ? 'border-2 border-blue-500 bg-blue-50' : 'bg-gray-50'}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-12 h-12 ${showToday ? 'bg-blue-500' : 'bg-gradient-to-br from-indigo-400 to-purple-500'} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-gray-900">
                              {appointment.patient_name || "Patient"}
                            </h4>
                            {showToday && (
                              <Badge className="bg-blue-500 text-white">{t.today}</Badge>
                            )}
                            {showTomorrow && (
                              <Badge variant="outline">{t.tomorrow}</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {format(new Date(appointment.session_date), "HH:mm", { locale })}
                            </span>
                            {timeUntil && (
                              <span className="text-blue-600 font-medium">
                                {t.in} {timeUntil}
                              </span>
                            )}
                          </div>
                          {appointment.notes && (
                            <p className="text-xs text-gray-500 mt-2 line-clamp-1">
                              {appointment.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {appointment.session_type === 'video' && appointment.meeting_link && (
                        <Button
                          onClick={() => openExternalUrl(appointment.meeting_link)}
                          size="sm"
                          className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white flex-1"
                        >
                          <Video className="w-4 h-4 mr-2" />
                          {t.joinSession}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className={appointment.session_type === 'video' ? '' : 'flex-1'}
                      >
                        {t.viewDetails}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}