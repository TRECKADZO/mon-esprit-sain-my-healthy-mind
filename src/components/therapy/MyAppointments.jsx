import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { Video, Phone, MessageCircle, MapPin, Calendar, Clock, User } from "lucide-react";
import { motion } from "framer-motion";

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const translations = {
  fr: {
    title: "Mes rendez-vous",
    noAppointments: "Aucun rendez-vous",
    upcoming: "À venir",
    completed: "Terminé",
    cancelled: "Annulé",
    rescheduled: "Reporté",
    with: "avec",
    duration: "Durée",
    minutes: "minutes",
    joinSession: "Rejoindre la session",
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "En personne"
    }
  },
  en: {
    title: "My Appointments",
    noAppointments: "No appointments",
    upcoming: "Upcoming",
    completed: "Completed",
    cancelled: "Cancelled",
    rescheduled: "Rescheduled",
    with: "with",
    duration: "Duration",
    minutes: "minutes",
    joinSession: "Join Session",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In Person"
    }
  }
};

const statusColors = {
  scheduled: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  rescheduled: "bg-yellow-100 text-yellow-800"
};

export default function MyAppointments({ sessions, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const upcomingSessions = sessions.filter(s => s.status === "scheduled" && new Date(s.session_date) > new Date());
  const pastSessions = sessions.filter(s => s.status === "completed" || new Date(s.session_date) < new Date());

  const SessionCard = ({ session }) => {
    const Icon = sessionIcons[session.session_type];
    const isUpcoming = new Date(session.session_date) > new Date();

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{session.therapist_name}</h3>
                  <p className="text-sm text-gray-600">{t.sessionTypes[session.session_type]}</p>
                </div>
              </div>
              <Badge className={statusColors[session.status]}>
                {t[session.status] || session.status}
              </Badge>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>{format(new Date(session.session_date), "EEEE d MMMM yyyy", { locale })}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>{format(new Date(session.session_date), "HH:mm", { locale })}</span>
                {session.duration_minutes && (
                  <span className="text-sm text-gray-500">
                    ({session.duration_minutes} {t.minutes})
                  </span>
                )}
              </div>
            </div>

            {session.notes && (
              <div className="p-3 bg-gray-50 rounded-lg mb-4">
                <p className="text-sm text-gray-600">{session.notes}</p>
              </div>
            )}

            {isUpcoming && session.session_type === "video" && session.meeting_link && (
              <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white">
                <Video className="w-4 h-4 mr-2" />
                {t.joinSession}
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="space-y-8">
      {upcomingSessions.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.upcoming}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingSessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        </div>
      )}

      {pastSessions.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Historique</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pastSessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        </div>
      )}

      {sessions.length === 0 && (
        <Card className="border-none shadow-xl">
          <CardContent className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">{t.noAppointments}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}