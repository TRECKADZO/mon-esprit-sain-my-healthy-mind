
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, Phone, MapPin, MessageCircle, Calendar, Clock, X, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import RescheduleModal from "./RescheduleModal";
import CancelModal from "./CancelModal";

const translations = {
  fr: {
    with: "avec",
    cancel: "Annuler",
    reschedule: "Reporter",
    join: "Rejoindre",
    notes: "Notes",
    add_to_calendar: "Ajouter au calendrier",
    status: {
      pending: "En attente",
      confirmed: "Confirmé",
      completed: "Terminé",
      cancelled: "Annulé",
      no_show: "Absent"
    }
  },
  en: {
    with: "with",
    cancel: "Cancel",
    reschedule: "Reschedule",
    join: "Join",
    notes: "Notes",
    add_to_calendar: "Add to Calendar",
    status: {
      pending: "Pending",
      confirmed: "Confirmed",
      completed: "Completed",
      cancelled: "Cancelled",
      no_show: "No Show"
    }
  }
};

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  completed: "bg-blue-100 text-blue-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800"
};

export default function AppointmentCard({ 
  appointment, 
  index, 
  onCancel, // Keep for backward compatibility if needed, though buttons now open modal
  onReschedule, // Keep for backward compatibility if needed, though buttons now open modal
  language, 
  userType,
  user,
  isPast = false,
  isCancelled = false
}) {
  const [showReschedule, setShowReschedule] = React.useState(false);
  const [showCancel, setShowCancel] = React.useState(false);
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const Icon = sessionIcons[appointment.session_type] || Video;
  
  const isPatient = userType === 'patient';
  const otherPersonName = isPatient ? appointment.specialist_name : appointment.patient_name;

  const handleAddToCalendar = () => {
    const startDate = new Date(appointment.appointment_date);
    const endDate = new Date(startDate.getTime() + appointment.duration_minutes * 60000);
    
    const formatDate = (date) => {
      // Format to YYYYMMDDTHHMMSSZ for Google Calendar
      return date.toISOString().replace(/[-:]|\.\d{3}/g, '').split('.')[0] + 'Z';
    };

    const title = encodeURIComponent(`${language === 'fr' ? 'Consultation' : 'Consultation'} - ${otherPersonName}`);
    const details = encodeURIComponent(appointment.notes || (language === 'fr' ? 'Rendez-vous de consultation' : 'Consultation appointment'));
    const location = encodeURIComponent(appointment.meeting_link || '');
    
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${formatDate(startDate)}/${formatDate(endDate)}&details=${details}&location=${location}`;
    
    window.open(googleCalendarUrl, '_blank');
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className={`border-none shadow-lg hover:shadow-xl transition-shadow ${isCancelled ? 'opacity-75' : ''}`}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{otherPersonName}</p>
                  <p className="text-sm text-gray-600">{t.with}</p>
                </div>
              </div>
              <Badge className={statusColors[appointment.status]}>
                {t.status[appointment.status]}
              </Badge>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  {format(new Date(appointment.appointment_date), "EEEE d MMMM yyyy", { locale })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-4 h-4" />
                <span className="text-sm">
                  {format(new Date(appointment.appointment_date), "HH:mm", { locale })}
                  {' '}({appointment.duration_minutes} min)
                </span>
              </div>
            </div>

            {appointment.notes && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">{t.notes}:</p>
                <p className="text-sm text-gray-700">{appointment.notes}</p>
              </div>
            )}

            {!isPast && !isCancelled && (
              <div className="flex gap-2 flex-wrap">
                {appointment.session_type === 'video' && appointment.meeting_link && (
                  <Button
                    onClick={() => window.open(appointment.meeting_link, '_blank')}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
                  >
                    <Video className="w-4 h-4 mr-2" />
                    {t.join}
                  </Button>
                )}
                <Button
                  onClick={handleAddToCalendar}
                  variant="outline"
                  className="flex-1"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  {t.add_to_calendar}
                </Button>
                <Button
                  onClick={() => setShowReschedule(true)}
                  variant="outline"
                  className="flex-1"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  {t.reschedule}
                </Button>
                <Button
                  onClick={() => setShowCancel(true)}
                  variant="outline"
                  className="text-red-600 hover:bg-red-50"
                >
                  <X className="w-4 h-4 mr-2" />
                  {t.cancel}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {showReschedule && (
        <RescheduleModal
          open={showReschedule}
          onClose={() => setShowReschedule(false)}
          appointment={appointment}
          language={language}
          user={user}
          // The actual rescheduling logic will be handled within the modal
          // For consistency with original onReschedule prop, you might pass it down
          // to be called after modal's internal logic, or handle all logic in modal.
          // For now, we assume the modal handles the full action.
        />
      )}

      {showCancel && (
        <CancelModal
          open={showCancel}
          onClose={() => setShowCancel(false)}
          appointment={appointment}
          language={language}
          user={user}
          // Similar to reschedule, actual cancellation logic handled in modal.
        />
      )}
    </>
  );
}
