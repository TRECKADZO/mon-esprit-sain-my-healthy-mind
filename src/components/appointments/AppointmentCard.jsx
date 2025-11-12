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
      startCall: "Démarrer la consultation"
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
      startCall: "Start consultation"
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
  const StatusIcon = statusIcons[appointment.status] || AlertCircle;

  const otherPersonName = userType === "patient" 
    ? appointment.specialist_name 
    : appointment.patient_name;

  const appointmentDate = new Date(appointment.appointment_date);
  const now = new Date();
  const isUpcoming = appointmentDate > now;
  const canJoinCall = appointment.status === "confirmed" && 
                      appointment.session_type === "video" &&
                      isUpcoming;

  // Check if appointment is within 15 minutes (before or after start time)
  const timeDiff = Math.abs(appointmentDate.getTime() - now.getTime());
  const isCallTime = timeDiff <= 15 * 60 * 1000; // 15 minutes

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="border-none shadow-lg hover:shadow-xl transition-all overflow-hidden">
        <div className={`h-2 bg-gradient-to-r ${sessionTypeColors[appointment.session_type]}`} />
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 bg-gradient-to-br ${sessionTypeColors[appointment.session_type]} rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg mb-1">
                  {t.sessionType[appointment.session_type]}
                </h3>
                <p className="text-gray-600 flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {t.with} <span className="font-medium">{otherPersonName}</span>
                </p>
              </div>
            </div>
            <Badge className={`${statusColors[appointment.status]} flex items-center gap-1`}>
              <StatusIcon className="w-3 h-3" />
              {t.status[appointment.status]}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4 bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar className="w-4 h-4 text-blue-500" />
              <span className="text-sm">
                {format(appointmentDate, "PPP", { locale })}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Clock className="w-4 h-4 text-purple-500" />
              <span className="text-sm">
                {format(appointmentDate, "HH:mm", { locale })} ({appointment.duration_minutes} {t.minutes})
              </span>
            </div>
          </div>

          {appointment.notes && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-700">{appointment.notes}</p>
            </div>
          )}

          {/* Video Call Button - Show if video appointment and near time */}
          {canJoinCall && isCallTime && (
            <div className="mb-4">
              <VideoCallButton
                appointmentId={appointment.id}
                roomId={`appointment-${appointment.id}`}
                userName={user?.full_name}
                userEmail={user?.email}
                language={language}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
              />
            </div>
          )}

          {appointment.meeting_link && appointment.session_type === "video" && (
            <div className="mb-4">
              <a 
                href={appointment.meeting_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-2"
              >
                <Video className="w-4 h-4" />
                Lien de consultation
              </a>
            </div>
          )}

          {appointment.status === "pending" && isUpcoming && (
            <div className="flex gap-2">
              <Button
                onClick={() => onReschedule?.(appointment)}
                variant="outline"
                className="flex-1"
              >
                {t.actions.reschedule}
              </Button>
              <Button
                onClick={() => onCancel?.(appointment)}
                variant="outline"
                className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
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