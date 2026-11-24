import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Clock, 
  User, 
  Video, 
  Phone, 
  MessageCircle, 
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import VideoCallButton from "../video/VideoCallButton";

const translations = {
  fr: {
    with: "avec",
    duration: "Durée",
    minutes: "min",
    status: {
      pending: "En attente",
      confirmed: "Confirmé",
      completed: "Terminé",
      cancelled: "Annulé",
      no_show: "Absent"
    },
    sessionType: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    },
    actions: {
      cancel: "Annuler",
      reschedule: "Reprogrammer",
      join: "Rejoindre",
      startCall: "Démarrer"
    }
  },
  en: {
    with: "with",
    duration: "Duration",
    minutes: "min",
    status: {
      pending: "Pending",
      confirmed: "Confirmed",
      completed: "Completed",
      cancelled: "Cancelled",
      no_show: "No show"
    },
    sessionType: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In person"
    },
    actions: {
      cancel: "Cancel",
      reschedule: "Reschedule",
      join: "Join",
      startCall: "Start"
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

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  completed: "bg-blue-100 text-blue-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800"
};

const statusIcons = {
  pending: AlertCircle,
  confirmed: CheckCircle,
  completed: CheckCircle,
  cancelled: XCircle,
  no_show: XCircle
};

export default function AppointmentCard({ 
  appointment, 
  language = "fr", 
  userType = "patient",
  onCancel,
  onReschedule,
  user
}) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const Icon = sessionTypeIcons[appointment.session_type] || Video;

  const otherPersonName = userType === "patient" 
    ? appointment.specialist_name 
    : appointment.patient_name;

  const appointmentDate = new Date(appointment.appointment_date);
  const now = new Date();
  const isUpcoming = appointmentDate > now;
  const displayStatus =
    (appointment.status === "pending" || appointment.status === "confirmed") && !isUpcoming
      ? "completed"
      : appointment.status;
  const StatusIcon = statusIcons[displayStatus] || AlertCircle;
  const statusLabel = t.status[displayStatus] || displayStatus || "";
  const canJoinCall = appointment.status === "confirmed" && 
                      appointment.session_type === "video" &&
                      isUpcoming;

  const timeDiff = Math.abs(appointmentDate.getTime() - now.getTime());
  const isCallTime = timeDiff <= 15 * 60 * 1000;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="touch-manipulation"
    >
      <Card className="border-none shadow-lg hover:shadow-xl transition-all overflow-hidden active:shadow-md">
        <div className={`h-1.5 md:h-2 bg-gradient-to-r ${sessionTypeColors[appointment.session_type]}`} />
        <CardContent className="p-4 md:p-6">
          <div className="flex items-start justify-between mb-3 md:mb-4 gap-2">
            <div className="flex items-start gap-2 md:gap-4 flex-1 min-w-0">
              <div className={`w-10 h-10 md:w-14 md:h-14 bg-gradient-to-br ${sessionTypeColors[appointment.session_type]} rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                <Icon className="w-5 h-5 md:w-7 md:h-7 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-sm md:text-lg mb-0.5 md:mb-1 truncate">
                  {t.sessionType[appointment.session_type]}
                </h3>
                <p className="text-gray-600 flex items-center gap-1 text-xs md:text-base truncate">
                  <User className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                  {t.with} <span className="font-medium truncate">{otherPersonName}</span>
                </p>
              </div>
            </div>
            <Badge className={`${statusColors[displayStatus]} flex items-center gap-1 text-xs flex-shrink-0`}>
              <StatusIcon className="w-2.5 h-2.5 md:w-3 md:h-3" />
              <span className="hidden md:inline">{statusLabel}</span>
              <span className="md:hidden">{statusLabel.slice(0, 3)}</span>
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 mb-3 md:mb-4 bg-gray-50 rounded-lg md:rounded-xl p-3 md:p-4">
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar className="w-3.5 h-3.5 md:w-4 md:h-4 text-blue-500 flex-shrink-0" />
              <span className="text-xs md:text-sm truncate">
                {format(appointmentDate, "PPP", { locale })}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Clock className="w-3.5 h-3.5 md:w-4 md:h-4 text-purple-500 flex-shrink-0" />
              <span className="text-xs md:text-sm">
                {format(appointmentDate, "HH:mm")} ({appointment.duration_minutes} {t.minutes})
              </span>
            </div>
          </div>

          {appointment.notes && (
            <div className="mb-3 md:mb-4 p-2 md:p-3 bg-blue-50 rounded-lg">
              <p className="text-xs md:text-sm text-gray-700 line-clamp-2">{appointment.notes}</p>
            </div>
          )}

          {canJoinCall && (
            <div className="mb-3 md:mb-4">
              <VideoCallButton
                appointmentId={appointment.id}
                roomId={`consultation-${appointment.id}`}
                userName={user?.full_name}
                userEmail={user?.email}
                patientEmail={appointment.patient_email}
                specialistEmail={appointment.specialist_email}
                isHost={userType === "specialist"}
                language={language}
                className={`w-full text-white h-12 md:h-auto text-sm md:text-base ${
                  isCallTime 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 animate-pulse' 
                    : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90'
                }`}
              />
            </div>
          )}

          {appointment.meeting_link && appointment.session_type === "video" && (
            <div className="mb-3 md:mb-4">
              <a 
                href={appointment.meeting_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-xs md:text-sm flex items-center gap-2 active:opacity-70"
              >
                <Video className="w-3.5 h-3.5 md:w-4 md:h-4" />
                Lien de consultation
              </a>
            </div>
          )}

          {(appointment.status === "pending" || appointment.status === "confirmed") && isUpcoming && (
            <div className="flex gap-2">
              <Button
                onClick={() => onReschedule?.(appointment)}
                variant="outline"
                className="flex-1 h-10 md:h-auto text-xs md:text-base active:scale-95"
              >
                <span className="hidden md:inline">{t.actions.reschedule}</span>
                <span className="md:hidden">Reprogram.</span>
              </Button>
              <Button
                onClick={() => onCancel?.(appointment)}
                variant="outline"
                className="flex-1 h-10 md:h-auto text-xs md:text-base text-red-600 hover:text-red-700 hover:bg-red-50 active:scale-95"
              >
                {t.actions.cancel}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}