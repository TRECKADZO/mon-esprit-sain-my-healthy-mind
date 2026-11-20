import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Send, CheckCircle, XCircle, Clock } from "lucide-react";
import { format, parseISO } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Rappels Programmés",
    subtitle: "Rappels automatiques pour les rendez-vous",
    scheduled: "Programmé",
    sent: "Envoyé",
    failed: "Échoué",
    noReminders: "Aucun rappel",
    reminderTypes: {
      "24h_before": "24h avant",
      "1h_before": "1h avant",
      "15min_before": "15min avant"
    }
  },
  en: {
    title: "Scheduled Reminders",
    subtitle: "Automated appointment reminders",
    scheduled: "Scheduled",
    sent: "Sent",
    failed: "Failed",
    noReminders: "No reminders",
    reminderTypes: {
      "24h_before": "24h before",
      "1h_before": "1h before",
      "15min_before": "15min before"
    }
  }
};

const statusColors = {
  scheduled: "bg-blue-100 text-blue-800",
  sent: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-800"
};

export default function ReminderManager({ language = "fr" }) {
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: reminders } = useQuery({
    queryKey: ['reminders'],
    queryFn: () => base44.entities.AppointmentReminder.list('-scheduled_send_time', 50),
    initialData: [],
    refetchInterval: 60000, // Check every minute
  });

  const { data: appointments } = useQuery({
    queryKey: ['appointmentsForReminders'],
    queryFn: () => base44.entities.Appointment.list(),
    initialData: [],
  });

  const sendReminderMutation = useMutation({
    mutationFn: async (reminder) => {
      const appointment = appointments.find(a => a.id === reminder.appointment_id);
      if (!appointment) return;

      const aptDateTime = parseISO(appointment.appointment_date);

      await base44.integrations.Core.SendEmail({
        to: reminder.patient_email,
        subject: `Rappel: Rendez-vous ${t.reminderTypes[reminder.reminder_type]}`,
        body: `
Bonjour ${appointment.patient_name},

Rappel de votre rendez-vous:

📅 Date: ${format(aptDateTime, "EEEE d MMMM yyyy", { locale })}
⏰ Heure: ${format(aptDateTime, "HH:mm", { locale })}
👨‍⚕️ Spécialiste: ${appointment.specialist_name}
💬 Type: ${appointment.session_type}

À bientôt,
Mon Esprit Sain
        `
      });

      await base44.entities.AppointmentReminder.update(reminder.id, {
        status: 'sent',
        sent_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });

  // Auto-send reminders
  useEffect(() => {
    const checkAndSendReminders = () => {
      const now = new Date();
      const scheduledReminders = reminders.filter(r => 
        r.status === 'scheduled' && 
        parseISO(r.scheduled_send_time) <= now
      );

      scheduledReminders.forEach(reminder => {
        sendReminderMutation.mutate(reminder);
      });
    };

    checkAndSendReminders();
    // Paused while the document is hidden (WebView background), resumed on visibilitychange
    const interval = setInterval(() => {
      if (document.hidden) return;
      checkAndSendReminders();
    }, 60000);

    const onVisibility = () => {
      if (!document.hidden) checkAndSendReminders();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reminders]);

  const upcomingReminders = reminders.filter(r => r.status === 'scheduled').slice(0, 10);

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-500" />
            {t.title}
          </CardTitle>
          <Badge className="bg-blue-100 text-blue-800">
            {upcomingReminders.length} {t.scheduled}
          </Badge>
        </div>
        <p className="text-sm text-gray-600">{t.subtitle}</p>
      </CardHeader>
      <CardContent>
        {upcomingReminders.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {upcomingReminders.map((reminder, idx) => {
              const appointment = appointments.find(a => a.id === reminder.appointment_id);
              if (!appointment) return null;

              return (
                <motion.div
                  key={reminder.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-3 bg-blue-50 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={statusColors[reminder.status]}>
                          {t.reminderTypes[reminder.reminder_type]}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {appointment.patient_name}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">
                        Envoi: {format(parseISO(reminder.scheduled_send_time), "d MMM 'à' HH:mm", { locale })}
                      </p>
                    </div>
                    {reminder.status === 'sent' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : reminder.status === 'failed' ? (
                      <XCircle className="w-5 h-5 text-red-500" />
                    ) : (
                      <Clock className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">{t.noReminders}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}