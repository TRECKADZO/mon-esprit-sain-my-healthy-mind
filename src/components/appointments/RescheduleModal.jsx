import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { AlertCircle, Calendar as CalendarIcon } from "lucide-react";
import { format, setHours, setMinutes, addDays } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Reporter le rendez-vous",
    currentDate: "Date actuelle",
    newDate: "Nouvelle date",
    selectTime: "Choisir une heure",
    confirm: "Confirmer le report",
    cancel: "Annuler",
    confirmMessage: "Êtes-vous sûr de vouloir reporter ce rendez-vous ?",
    notification: "Le spécialiste sera notifié automatiquement",
    rescheduling: "Report en cours..."
  },
  en: {
    title: "Reschedule Appointment",
    currentDate: "Current date",
    newDate: "New date",
    selectTime: "Choose time",
    confirm: "Confirm reschedule",
    cancel: "Cancel",
    confirmMessage: "Are you sure you want to reschedule this appointment?",
    notification: "The specialist will be notified automatically",
    rescheduling: "Rescheduling..."
  }
};

const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 8; hour < 18; hour++) {
    for (let minute of [0, 30]) {
      const time = setMinutes(setHours(new Date(), hour), minute);
      slots.push(format(time, "HH:mm"));
    }
  }
  return slots;
};

export default function RescheduleModal({ open, onClose, appointment, language, user }) {
  const [selectedDate, setSelectedDate] = useState(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState("09:00");
  const [showConfirm, setShowConfirm] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const rescheduleMutation = useMutation({
    mutationFn: async () => {
      const [hours, minutes] = selectedTime.split(':');
      const newDate = new Date(selectedDate);
      newDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      // Update appointment
      await base44.entities.Appointment.update(appointment.id, {
        appointment_date: newDate.toISOString(),
        status: 'pending'
      });

      // Send notification to specialist
      const isPatient = user.profile_type === 'patient';
      const recipientEmail = isPatient ? appointment.specialist_email : appointment.patient_email;
      const recipientName = isPatient ? appointment.specialist_name : appointment.patient_name;

      // Create notification message
      const conversations = await base44.entities.Conversation.filter({
        patient_email: appointment.patient_email,
        specialist_email: appointment.specialist_email
      });

      if (conversations.length > 0) {
        await base44.entities.Message.create({
          conversation_id: conversations[0].id,
          sender_email: user.email,
          sender_name: user.full_name,
          sender_type: user.profile_type,
          recipient_email: recipientEmail,
          recipient_name: recipientName,
          recipient_type: isPatient ? 'specialist' : 'patient',
          content: `Le rendez-vous du ${format(new Date(appointment.appointment_date), "dd/MM/yyyy à HH:mm", { locale })} a été reporté au ${format(newDate, "dd/MM/yyyy à HH:mm", { locale })}.`
        });

        // Update conversation
        await base44.entities.Conversation.update(conversations[0].id, {
          last_message: "Rendez-vous reporté",
          last_message_date: new Date().toISOString(),
          unread_count_specialist: isPatient ? (conversations[0].unread_count_specialist || 0) + 1 : conversations[0].unread_count_specialist,
          unread_count_patient: !isPatient ? (conversations[0].unread_count_patient || 0) + 1 : conversations[0].unread_count_patient
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      onClose();
      setShowConfirm(false);
    },
  });

  const handleConfirm = () => {
    if (!showConfirm) {
      setShowConfirm(true);
    } else {
      rescheduleMutation.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-blue-500" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        {!showConfirm ? (
          <div className="space-y-6">
            {/* Current Date */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">{t.currentDate}</p>
              <p className="font-bold text-gray-900">
                {format(new Date(appointment.appointment_date), "EEEE d MMMM yyyy 'à' HH:mm", { locale })}
              </p>
            </div>

            {/* New Date Selection */}
            <div>
              <h3 className="font-bold text-gray-900 mb-3">{t.newDate}</h3>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={locale}
                disabled={(date) => date < new Date()}
                className="rounded-xl border"
              />
            </div>

            {/* Time Selection */}
            <div>
              <h3 className="font-bold text-gray-900 mb-3">{t.selectTime}</h3>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {generateTimeSlots().map((time) => (
                  <Button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    variant={selectedTime === time ? "default" : "outline"}
                    className={selectedTime === time ? "bg-blue-500 text-white" : ""}
                  >
                    {time}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={onClose} variant="outline" className="flex-1">
                {t.cancel}
              </Button>
              <Button
                onClick={handleConfirm}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
              >
                {t.confirm}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-8 h-8 text-orange-600 flex-shrink-0" />
                <div>
                  <p className="font-bold text-gray-900 mb-2">{t.confirmMessage}</p>
                  <p className="text-sm text-gray-700 mb-4">
                    Nouveau rendez-vous: {format(selectedDate, "EEEE d MMMM yyyy", { locale })} à {selectedTime}
                  </p>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    {t.notification}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={() => setShowConfirm(false)} variant="outline" className="flex-1">
                {t.cancel}
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={rescheduleMutation.isPending}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
              >
                {rescheduleMutation.isPending ? t.rescheduling : t.confirm}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}