import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, X, MessageCircle, Calendar, CheckCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import useVisibleInterval from "@/hooks/useVisibleInterval";

const translations = {
  fr: {
    notifications: "Notifications",
    newMessage: "Nouveau message",
    appointmentReminder: "Rappel RDV",
    viewMessage: "Voir",
    dismiss: "Ignorer",
    noNotifications: "Aucune notification",
    markAllRead: "Tout marquer comme lu"
  },
  en: {
    notifications: "Notifications",
    newMessage: "New message",
    appointmentReminder: "Appointment reminder",
    viewMessage: "View",
    dismiss: "Dismiss",
    noNotifications: "No notifications",
    markAllRead: "Mark all as read"
  }
};

export default function MessageNotifications({ userEmail, language = "fr", position = "bottom-right" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dismissedIds, setDismissedIds] = useState([]);
  const t = translations[language];
  const messagePoll = useVisibleInterval(30000);
  const appointmentPoll = useVisibleInterval(60000);
  const locale = language === "fr" ? fr : enUS;

  const { data: conversations } = useQuery({
    queryKey: ['notifConversations', userEmail],
    queryFn: async () => {
      if (!userEmail) return [];
      const convs = await base44.entities.Conversation.list('-last_message_date');
      return convs.filter(c => 
        c.patient_email === userEmail || c.specialist_email === userEmail
      );
    },
    enabled: !!userEmail,
    initialData: [],
    refetchInterval: messagePoll,
  });

  const { data: upcomingAppointments } = useQuery({
    queryKey: ['upcomingNotifAppointments', userEmail],
    queryFn: async () => {
      if (!userEmail) return [];
      const apts = await base44.entities.Appointment.list();
      const userApts = apts.filter(a => 
        (a.patient_email === userEmail || a.specialist_email === userEmail) &&
        a.status === 'confirmed'
      );
      
      // Filter appointments in next 24 hours
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      
      return userApts.filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate > now && aptDate < tomorrow;
      });
    },
    enabled: !!userEmail,
    initialData: [],
    refetchInterval: appointmentPoll, // Check every minute, paused while hidden
  });

  const { data: user } = useQuery({
    queryKey: ['notifUser'],
    queryFn: () => base44.auth.me(),
    initialData: null,
  });

  const isPatient = user?.profile_type === 'patient';
  
  const unreadConversations = conversations.filter(conv => {
    const unreadCount = isPatient ? conv.unread_count_patient : conv.unread_count_specialist;
    return unreadCount > 0 && !dismissedIds.includes(`msg-${conv.id}`);
  });

  const notifications = [
    ...unreadConversations.map(conv => ({
      id: `msg-${conv.id}`,
      type: 'message',
      title: t.newMessage,
      description: isPatient ? conv.specialist_name : conv.patient_name,
      preview: conv.last_message,
      timestamp: conv.last_message_date,
      action: () => window.location.href = '/Messages'
    })),
    ...upcomingAppointments.map(apt => ({
      id: `apt-${apt.id}`,
      type: 'appointment',
      title: t.appointmentReminder,
      description: isPatient ? apt.specialist_name : apt.patient_name,
      preview: formatDistanceToNow(new Date(apt.appointment_date), { locale, addSuffix: true }),
      timestamp: apt.appointment_date,
      action: () => window.location.href = '/Appointments'
    }))
  ].filter(n => !dismissedIds.includes(n.id));

  const totalCount = notifications.length;

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4'
  };

  const handleDismiss = (id) => {
    setDismissedIds(prev => [...prev, id]);
  };

  const handleDismissAll = () => {
    setDismissedIds(notifications.map(n => n.id));
    setIsOpen(false);
  };

  return (
    <>
      {/* Notification Bell */}
      <motion.div
        className={`fixed ${positionClasses[position]} z-50`}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="relative w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 shadow-2xl hover:opacity-90"
        >
          <Bell className="w-6 h-6 text-white" />
          {totalCount > 0 && (
            <Badge className="absolute -top-2 -right-2 bg-red-500 text-white min-w-[24px] h-6 flex items-center justify-center px-2 animate-pulse">
              {totalCount > 99 ? '99+' : totalCount}
            </Badge>
          )}
        </Button>
      </motion.div>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: position.includes('right') ? 100 : -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: position.includes('right') ? 100 : -100 }}
            className={`fixed ${position.includes('bottom') ? 'bottom-24' : 'top-24'} ${position.includes('right') ? 'right-4' : 'left-4'} w-96 max-h-[600px] overflow-hidden z-50`}
          >
            <Card className="border-none shadow-2xl">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5" />
                      <h3 className="font-bold">{t.notifications}</h3>
                      <Badge className="bg-white/20 text-white">{totalCount}</Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Fermer les notifications"
                      onClick={() => setIsOpen(false)}
                      className="text-white hover:bg-white/20"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                <div className="max-h-[500px] overflow-y-auto">
                  {notifications.length > 0 ? (
                    <div className="divide-y">
                      {notifications.map((notif, idx) => (
                        <motion.div
                          key={notif.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 bg-gradient-to-br ${
                              notif.type === 'message' 
                                ? 'from-purple-400 to-pink-500' 
                                : 'from-blue-400 to-cyan-500'
                            } rounded-lg flex items-center justify-center flex-shrink-0`}>
                              {notif.type === 'message' ? (
                                <MessageCircle className="w-5 h-5 text-white" />
                              ) : (
                                <Calendar className="w-5 h-5 text-white" />
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-900 text-sm">
                                {notif.title}
                              </p>
                              <p className="text-sm text-gray-600 truncate">
                                {notif.description}
                              </p>
                              <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                                {notif.preview}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {notif.timestamp && formatDistanceToNow(new Date(notif.timestamp), { locale, addSuffix: true })}
                              </p>
                            </div>

                            <div className="flex flex-col gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={notif.action}
                                className="h-7 px-2 text-xs"
                              >
                                {t.viewMessage}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDismiss(notif.id)}
                                className="h-7 px-2 text-xs text-gray-400 hover:text-red-600"
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-12 text-center">
                      <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-400">{t.noNotifications}</p>
                    </div>
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="p-3 border-t bg-gray-50">
                    <Button
                      onClick={handleDismissAll}
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {t.markAllRead}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}