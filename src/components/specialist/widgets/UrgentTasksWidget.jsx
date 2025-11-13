import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Clock, User, FileText, MessageSquare, Bell, ChevronRight } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Tâches Urgentes",
    noTasks: "Aucune tâche urgente",
    wellDone: "Tout est à jour !",
    pending: "En attente",
    urgent: "Urgent",
    invitationPending: "Invitation en attente",
    sessionNoteMissing: "Note de séance manquante",
    unreadMessage: "Message non lu",
    appointmentSoon: "RDV dans moins de 1h",
    viewAll: "Voir tout",
    respond: "Répondre",
    addNote: "Ajouter note",
    viewMessage: "Voir"
  },
  en: {
    title: "Urgent Tasks",
    noTasks: "No urgent tasks",
    wellDone: "All caught up!",
    pending: "Pending",
    urgent: "Urgent",
    invitationPending: "Pending invitation",
    sessionNoteMissing: "Session note missing",
    unreadMessage: "Unread message",
    appointmentSoon: "Appointment in less than 1h",
    viewAll: "View all",
    respond: "Respond",
    addNote: "Add note",
    viewMessage: "View"
  }
};

export default function UrgentTasksWidget({ 
  appointments = [], 
  invitations = [], 
  conversations = [],
  language = "fr" 
}) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Generate urgent tasks
  const tasks = [];

  // Pending invitations
  const pendingInvites = invitations.filter(inv => inv.status === 'pending');
  pendingInvites.forEach(inv => {
    tasks.push({
      id: `inv-${inv.id}`,
      type: 'invitation',
      title: t.invitationPending,
      description: `${inv.patient_email}`,
      icon: User,
      color: 'blue',
      urgency: 'medium',
      action: () => window.location.href = '/SpecialistDashboard',
      actionLabel: t.respond
    });
  });

  // Appointments in less than 1 hour without specialist notes
  const now = new Date();
  const urgentAppointments = appointments.filter(apt => {
    const aptTime = new Date(apt.appointment_date);
    const diff = aptTime - now;
    return diff > 0 && diff < 60 * 60 * 1000 && apt.status === 'confirmed';
  });
  urgentAppointments.forEach(apt => {
    tasks.push({
      id: `apt-${apt.id}`,
      type: 'appointment',
      title: t.appointmentSoon,
      description: `${apt.patient_name} - ${format(new Date(apt.appointment_date), "HH:mm", { locale })}`,
      icon: Clock,
      color: 'red',
      urgency: 'high',
      action: () => window.location.href = '/Agenda',
      actionLabel: t.viewAll
    });
  });

  // Completed appointments without specialist notes
  const completedWithoutNotes = appointments.filter(apt => 
    apt.status === 'completed' && !apt.specialist_notes
  ).slice(0, 3);
  completedWithoutNotes.forEach(apt => {
    tasks.push({
      id: `note-${apt.id}`,
      type: 'note',
      title: t.sessionNoteMissing,
      description: `${apt.patient_name} - ${format(new Date(apt.appointment_date), "d MMM", { locale })}`,
      icon: FileText,
      color: 'orange',
      urgency: 'medium',
      action: () => window.location.href = `/SpecialistDashboard`,
      actionLabel: t.addNote
    });
  });

  // Unread messages
  const unreadConversations = conversations.filter(conv => 
    (conv.unread_count_specialist || 0) > 0
  ).slice(0, 3);
  unreadConversations.forEach(conv => {
    tasks.push({
      id: `msg-${conv.id}`,
      type: 'message',
      title: t.unreadMessage,
      description: `${conv.patient_name} (${conv.unread_count_specialist})`,
      icon: MessageSquare,
      color: 'purple',
      urgency: 'medium',
      action: () => window.location.href = '/Messages',
      actionLabel: t.viewMessage
    });
  });

  // Sort by urgency
  const urgencyOrder = { high: 0, medium: 1, low: 2 };
  tasks.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]);

  const colorClasses = {
    red: { bg: 'bg-red-50', border: 'border-red-500', icon: 'from-red-400 to-red-500', badge: 'bg-red-500' },
    orange: { bg: 'bg-orange-50', border: 'border-orange-500', icon: 'from-orange-400 to-orange-500', badge: 'bg-orange-500' },
    blue: { bg: 'bg-blue-50', border: 'border-blue-500', icon: 'from-blue-400 to-blue-500', badge: 'bg-blue-500' },
    purple: { bg: 'bg-purple-50', border: 'border-purple-500', icon: 'from-purple-400 to-purple-500', badge: 'bg-purple-500' }
  };

  return (
    <Card className="border-none shadow-xl h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertCircle className="w-5 h-5 text-red-500" />
            {t.title}
          </CardTitle>
          {tasks.length > 0 && (
            <Badge className="bg-red-500 text-white animate-pulse">
              {tasks.length}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.slice(0, 5).map((task, idx) => {
              const colors = colorClasses[task.color];
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`p-3 rounded-lg border-l-4 ${colors.border} ${colors.bg} hover:shadow-md transition-all`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 bg-gradient-to-br ${colors.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <task.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {task.description}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={task.action}
                      className="flex-shrink-0 text-xs px-2 h-7"
                    >
                      {task.actionLabel}
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Bell className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-gray-400 font-medium">{t.noTasks}</p>
            <p className="text-sm text-gray-500">{t.wellDone}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}