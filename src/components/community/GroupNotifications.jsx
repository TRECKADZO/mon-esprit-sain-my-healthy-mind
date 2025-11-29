import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  Check,
  UserPlus,
  UserMinus,
  Shield,
  Flag,
  AlertTriangle,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Notifications",
    markAllRead: "Tout marquer comme lu",
    noNotifications: "Aucune notification",
    types: {
      join_request: "Demande d'adhésion",
      join_approved: "Adhésion approuvée",
      join_rejected: "Adhésion refusée",
      report_filed: "Nouveau signalement",
      report_resolved: "Signalement traité",
      new_moderator: "Nouveau modérateur",
      member_warned: "Avertissement",
      member_removed: "Exclusion"
    }
  },
  en: {
    title: "Notifications",
    markAllRead: "Mark all as read",
    noNotifications: "No notifications",
    types: {
      join_request: "Join request",
      join_approved: "Join approved",
      join_rejected: "Join rejected",
      report_filed: "New report",
      report_resolved: "Report resolved",
      new_moderator: "New moderator",
      member_warned: "Warning",
      member_removed: "Removal"
    }
  }
};

const notificationIcons = {
  join_request: UserPlus,
  join_approved: Check,
  join_rejected: X,
  report_filed: Flag,
  report_resolved: Check,
  new_moderator: Shield,
  member_warned: AlertTriangle,
  member_removed: UserMinus
};

const notificationColors = {
  join_request: "bg-blue-100 text-blue-600",
  join_approved: "bg-green-100 text-green-600",
  join_rejected: "bg-red-100 text-red-600",
  report_filed: "bg-orange-100 text-orange-600",
  report_resolved: "bg-green-100 text-green-600",
  new_moderator: "bg-purple-100 text-purple-600",
  member_warned: "bg-yellow-100 text-yellow-600",
  member_removed: "bg-red-100 text-red-600"
};

export default function GroupNotifications({ user, language = "fr" }) {
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: notifications } = useQuery({
    queryKey: ['groupNotifications', user?.email],
    queryFn: () => base44.entities.PrivateGroupNotification.list('-created_date', 50),
    enabled: !!user?.email,
    initialData: [],
    refetchInterval: 10000
  });

  const unreadNotifications = notifications.filter(n => !n.is_read);

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId) => {
      return base44.entities.PrivateGroupNotification.update(notificationId, { is_read: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupNotifications'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const promises = unreadNotifications.map(n => 
        base44.entities.PrivateGroupNotification.update(n.id, { is_read: true })
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupNotifications'] });
    },
  });

  if (!user) return null;

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-500" />
          {t.title}
          {unreadNotifications.length > 0 && (
            <Badge className="bg-red-500 text-white">
              {unreadNotifications.length}
            </Badge>
          )}
        </CardTitle>
        {unreadNotifications.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isPending}
          >
            {t.markAllRead}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Bell className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p>{t.noNotifications}</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            <AnimatePresence>
              {notifications.map((notification, idx) => {
                const Icon = notificationIcons[notification.type] || Bell;
                const colorClass = notificationColors[notification.type] || "bg-gray-100 text-gray-600";
                
                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`p-3 rounded-lg border ${
                      notification.is_read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-100'
                    }`}
                    onClick={() => !notification.is_read && markAsReadMutation.mutate(notification.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-medium text-gray-500">
                              {notification.group_name}
                            </p>
                            <p className={`text-sm ${notification.is_read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                              {notification.message}
                            </p>
                          </div>
                          {!notification.is_read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          {format(new Date(notification.created_date), "d MMM, HH:mm", { locale })}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  );
}