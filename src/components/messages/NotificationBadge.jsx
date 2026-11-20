import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Bell, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useVisibleInterval from "@/hooks/useVisibleInterval";

const translations = {
  fr: {
    newMessages: "nouveaux messages",
    unread: "non lu"
  },
  en: {
    newMessages: "new messages",
    unread: "unread"
  }
};

export default function NotificationBadge({ userEmail, language = "fr", showDetails = false }) {
  const [showPulse, setShowPulse] = useState(false);
  const t = translations[language];
  const pollInterval = useVisibleInterval(30000);

  const { data: conversations } = useQuery({
    queryKey: ['notificationConversations', userEmail],
    queryFn: async () => {
      if (!userEmail) return [];
      const convs = await base44.entities.Conversation.list();
      return convs.filter(c => 
        c.patient_email === userEmail || c.specialist_email === userEmail
      );
    },
    enabled: !!userEmail,
    initialData: [],
    refetchInterval: pollInterval, // Paused while the document is hidden
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    initialData: null,
  });

  const isPatient = user?.profile_type === 'patient';
  const totalUnread = conversations.reduce((sum, conv) => {
    return sum + (isPatient ? conv.unread_count_patient : conv.unread_count_specialist);
  }, 0);

  useEffect(() => {
    if (totalUnread > 0) {
      setShowPulse(true);
      const timer = setTimeout(() => setShowPulse(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [totalUnread]);

  if (totalUnread === 0 && !showDetails) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        className="relative inline-block"
      >
        {showPulse && (
          <motion.div
            className="absolute inset-0 bg-red-500 rounded-full"
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
        <Badge 
          className={`${
            totalUnread > 0 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-gray-300 text-gray-600'
          } relative z-10`}
        >
          <Bell className="w-3 h-3 mr-1" />
          {totalUnread > 99 ? '99+' : totalUnread}
          {showDetails && (
            <span className="ml-1 text-xs">
              {t.newMessages}
            </span>
          )}
        </Badge>
      </motion.div>
    </AnimatePresence>
  );
}