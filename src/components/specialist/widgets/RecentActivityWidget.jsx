import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  Calendar, 
  MessageCircle, 
  UserPlus, 
  FileText,
  Video,
  CheckCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Activité Récente",
    noActivity: "Aucune activité récente",
    appointment: "RDV avec",
    newPatient: "Nouveau patient",
    message: "Message de",
    noteAdded: "Note ajoutée pour",
    sessionCompleted: "Consultation terminée"
  },
  en: {
    title: "Recent Activity",
    noActivity: "No recent activity",
    appointment: "Appointment with",
    newPatient: "New patient",
    message: "Message from",
    noteAdded: "Note added for",
    sessionCompleted: "Session completed"
  }
};

const activityIcons = {
  appointment: Calendar,
  message: MessageCircle,
  patient: UserPlus,
  note: FileText,
  session: Video
};

const activityColors = {
  appointment: { bg: 'bg-blue-50', icon: 'from-blue-400 to-blue-500', text: 'text-blue-900' },
  message: { bg: 'bg-purple-50', icon: 'from-purple-400 to-purple-500', text: 'text-purple-900' },
  patient: { bg: 'bg-green-50', icon: 'from-green-400 to-green-500', text: 'text-green-900' },
  note: { bg: 'bg-orange-50', icon: 'from-orange-400 to-orange-500', text: 'text-orange-900' },
  session: { bg: 'bg-pink-50', icon: 'from-pink-400 to-pink-500', text: 'text-pink-900' }
};

export default function RecentActivityWidget({ 
  appointments = [], 
  patientLinks = [],
  conversations = [],
  language = "fr" 
}) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Build activity feed
  const activities = [];

  // Recent appointments
  appointments
    .filter(apt => apt.status === 'completed' || apt.status === 'confirmed')
    .slice(0, 3)
    .forEach(apt => {
      activities.push({
        id: `apt-${apt.id}`,
        type: apt.status === 'completed' ? 'session' : 'appointment',
        title: apt.status === 'completed' ? t.sessionCompleted : t.appointment,
        description: apt.patient_name,
        timestamp: apt.status === 'completed' ? apt.updated_date : apt.created_date,
        icon: apt.status === 'completed' ? CheckCircle : Calendar
      });
    });

  // Recent patient links
  patientLinks
    .sort((a, b) => new Date(b.linked_date) - new Date(a.linked_date))
    .slice(0, 2)
    .forEach(link => {
      activities.push({
        id: `patient-${link.id}`,
        type: 'patient',
        title: t.newPatient,
        description: link.patient_name || link.patient_email,
        timestamp: link.linked_date,
        icon: UserPlus
      });
    });

  // Recent messages
  conversations
    .filter(conv => conv.last_message_date)
    .sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date))
    .slice(0, 2)
    .forEach(conv => {
      if ((conv.unread_count_specialist || 0) > 0) {
        activities.push({
          id: `msg-${conv.id}`,
          type: 'message',
          title: t.message,
          description: conv.patient_name,
          timestamp: conv.last_message_date,
          icon: MessageCircle
        });
      }
    });

  // Sort all activities by timestamp
  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <Card className="border-none shadow-xl h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="w-5 h-5 text-indigo-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length > 0 ? (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {activities.slice(0, 8).map((activity, idx) => {
              const colors = activityColors[activity.type];
              const Icon = activityIcons[activity.type];
              
              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className={`p-3 rounded-lg ${colors.bg} hover:shadow-sm transition-all`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 bg-gradient-to-br ${colors.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold ${colors.text}`}>
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDistanceToNow(new Date(activity.timestamp), { 
                          locale, 
                          addSuffix: true 
                        })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">{t.noActivity}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}