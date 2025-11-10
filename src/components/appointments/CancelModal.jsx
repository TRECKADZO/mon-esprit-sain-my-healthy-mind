import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, X } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Annuler le rendez-vous",
    appointmentDetails: "Détails du rendez-vous",
    reason: "Raison de l'annulation (optionnel)",
    reasonPlaceholder: "Indiquez la raison de votre annulation...",
    confirm: "Confirmer l'annulation",
    cancel: "Retour",
    confirmMessage: "Êtes-vous sûr de vouloir annuler ce rendez-vous ?",
    notification: "Le spécialiste sera notifié automatiquement",
    cancelling: "Annulation en cours...",
    warning: "Cette action ne peut pas être annulée"
  },
  en: {
    title: "Cancel Appointment",
    appointmentDetails: "Appointment details",
    reason: "Cancellation reason (optional)",
    reasonPlaceholder: "Indicate the reason for your cancellation...",
    confirm: "Confirm cancellation",
    cancel: "Back",
    confirmMessage: "Are you sure you want to cancel this appointment?",
    notification: "The specialist will be notified automatically",
    cancelling: "Cancelling...",
    warning: "This action cannot be undone"
  }
};

export default function CancelModal({ open, onClose, appointment, language, user }) {
  const [reason, setReason] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const cancelMutation = useMutation({
    mutationFn: async () => {
      // Update appointment
      await base44.entities.Appointment.update(appointment.id, {
        status: 'cancelled',
        cancelled_by: user.email,
        cancellation_reason: reason || 'No reason provided'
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
        const message = reason 
          ? `Le rendez-vous du ${format(new Date(appointment.appointment_date), "dd/MM/yyyy à HH:mm", { locale })} a été annulé. Raison: ${reason}`
          : `Le rendez-vous du ${format(new Date(appointment.appointment_date), "dd/MM/yyyy à HH:mm", { locale })} a été annulé.`;

        await base44.entities.Message.create({
          conversation_id: conversations[0].id,
          sender_email: user.email,
          sender_name: user.full_name,
          sender_type: user.profile_type,
          recipient_email: recipientEmail,
          recipient_name: recipientName,
          recipient_type: isPatient ? 'specialist' : 'patient',
          content: message
        });

        // Update conversation
        await base44.entities.Conversation.update(conversations[0].id, {
          last_message: "Rendez-vous annulé",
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
      setReason("");
    },
  });

  const handleConfirm = () => {
    if (!showConfirm) {
      setShowConfirm(true);
    } else {
      cancelMutation.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2 text-red-600">
            <X className="w-6 h-6" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        {!showConfirm ? (
          <div className="space-y-6">
            {/* Appointment Details */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">{t.appointmentDetails}</p>
              <p className="font-bold text-gray-900">
                {format(new Date(appointment.appointment_date), "EEEE d MMMM yyyy 'à' HH:mm", { locale })}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                {appointment.specialist_name || appointment.patient_name}
              </p>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.reason}
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t.reasonPlaceholder}
                className="h-24"
              />
            </div>

            <div className="flex gap-3">
              <Button onClick={onClose} variant="outline" className="flex-1">
                {t.cancel}
              </Button>
              <Button
                onClick={handleConfirm}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
              >
                {t.confirm}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-6 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-8 h-8 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-bold text-gray-900 mb-2">{t.confirmMessage}</p>
                  <p className="text-sm text-gray-700 mb-3">
                    {format(new Date(appointment.appointment_date), "EEEE d MMMM yyyy 'à' HH:mm", { locale })}
                  </p>
                  <p className="text-sm text-gray-600 flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4" />
                    {t.notification}
                  </p>
                  <p className="text-sm font-bold text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    {t.warning}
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
                disabled={cancelMutation.isPending}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
              >
                {cancelMutation.isPending ? t.cancelling : t.confirm}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}