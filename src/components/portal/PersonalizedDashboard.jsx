import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  MessageCircle, 
  Target, 
  TrendingUp, 
  Clock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Heart,
  Award
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    nextAppointment: "Prochain RDV",
    with: "avec",
    in: "dans",
    unreadMessages: "Messages non lus",
    viewAll: "Tout voir",
    activeGoals: "Objectifs actifs",
    completed: "complété",
    onTrack: "En bonne voie",
    needsAttention: "Attention requise",
    yourProgress: "Votre Progression",
    level: "Niveau",
    points: "points",
    nextLevel: "Prochain niveau",
    todayTasks: "Tâches du jour",
    completedTasks: "Terminées",
    weekStreak: "Série hebdo",
    days: "jours",
    quickActions: "Actions rapides",
    trackMood: "Journal humeur",
    takeAssessment: "Évaluation",
    bookSession: "Réserver RDV",
    recentActivity: "Activité récente",
    noAppointments: "Aucun RDV prévu",
    noMessages: "Aucun message",
    noGoals: "Aucun objectif",
    scheduleNow: "Planifier"
  },
  en: {
    nextAppointment: "Next Appt",
    with: "with",
    in: "in",
    unreadMessages: "Unread messages",
    viewAll: "View all",
    activeGoals: "Active goals",
    completed: "completed",
    onTrack: "On track",
    needsAttention: "Needs attention",
    yourProgress: "Your Progress",
    level: "Level",
    points: "points",
    nextLevel: "Next level",
    todayTasks: "Today's tasks",
    completedTasks: "Completed",
    weekStreak: "Week streak",
    days: "days",
    quickActions: "Quick actions",
    trackMood: "Track mood",
    takeAssessment: "Assessment",
    bookSession: "Book appt",
    recentActivity: "Recent activity",
    noAppointments: "No appointments",
    noMessages: "No messages",
    noGoals: "No goals",
    scheduleNow: "Schedule"
  }
};

export default function PersonalizedDashboard({ 
  language, 
  user,
  appointments, 
  conversations, 
  goals,
  userProgress,
  moodEntries,
  assessments 
}) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const nextAppointment = appointments
    .filter(apt => new Date(apt.appointment_date) > new Date() && apt.status !== 'cancelled')
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date))[0];

  const totalUnread = conversations.reduce((sum, c) => 
    sum + (c.unread_count_patient || 0), 0);

  const activeGoals = goals.filter(g => g.status === 'active');
  const goalsOnTrack = activeGoals.filter(g => g.progress_percentage >= 50).length;

  const currentProgress = userProgress[0] || { 
    total_points: 0, 
    level: 1, 
    current_streak: 0,
    badges: []
  };

  const pointsToNextLevel = (currentProgress.level * 100) - currentProgress.total_points;

  const todayDate = new Date().toISOString().split('T')[0];
  const todayMood = moodEntries.find(e => e.date === todayDate);
  const recentAssessment = assessments[0];

  const activityLog = [
    todayMood && { type: 'mood', text: 'Journal d\'humeur complété', time: todayMood.created_date, icon: Heart },
    recentAssessment && { type: 'assessment', text: `Test ${recentAssessment.assessment_type} complété`, time: recentAssessment.date, icon: CheckCircle },
    nextAppointment && { type: 'appointment', text: `RDV avec ${nextAppointment.specialist_name}`, time: nextAppointment.appointment_date, icon: Calendar }
  ].filter(Boolean).slice(0, 3);

  return (
    <div className="space-y-4">
      {/* Hero Stats - Gamification */}
      <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white overflow-hidden">
        <CardContent className="p-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <Award className="w-6 h-6 mx-auto mb-1" />
              <p className="text-xl font-bold">{t.level} {currentProgress.level}</p>
              <p className="text-xs text-white/80">{currentProgress.total_points} {t.points}</p>
            </div>
            <div className="text-center">
              <Sparkles className="w-6 h-6 mx-auto mb-1" />
              <p className="text-xl font-bold">{currentProgress.badges?.length || 0}</p>
              <p className="text-xs text-white/80">Badges</p>
            </div>
            <div className="text-center">
              <TrendingUp className="w-6 h-6 mx-auto mb-1" />
              <p className="text-xl font-bold">{currentProgress.current_streak}</p>
              <p className="text-xs text-white/80">{t.days}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-white/80">{t.nextLevel}</p>
              <p className="text-xs text-white/80">{pointsToNextLevel} pts</p>
            </div>
            <Progress value={(currentProgress.total_points % 100)} className="h-2 bg-white/20" />
          </div>
        </CardContent>
      </Card>

      {/* Key Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Next Appointment */}
        <Card className="border-none shadow-lg hover:shadow-xl transition-all overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
              <span className="truncate">{t.nextAppointment}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {nextAppointment ? (
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">{nextAppointment.specialist_name}</p>
                    <p className="text-xs text-gray-600">{nextAppointment.session_type}</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 text-xs flex-shrink-0">
                    {format(new Date(nextAppointment.appointment_date), 'd MMM', { locale })}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Clock className="w-3 h-3 flex-shrink-0" />
                  <span>{format(new Date(nextAppointment.appointment_date), 'HH:mm', { locale })}</span>
                  <span className="text-blue-600">• {formatDistanceToNow(new Date(nextAppointment.appointment_date), { locale, addSuffix: true })}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-3">
                <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400 text-xs mb-2">{t.noAppointments}</p>
                <Button size="sm" onClick={() => window.location.href = '/Therapy'} className="h-8 text-xs">
                  {t.scheduleNow}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Messages */}
        <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer overflow-hidden" onClick={() => window.location.href = '/Messages'}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <MessageCircle className="w-4 h-4 text-purple-500 flex-shrink-0" />
              <span className="truncate">{t.unreadMessages}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {conversations.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-3xl font-bold text-gray-900">{totalUnread}</div>
                  <Button size="sm" variant="ghost" className="h-8 text-xs">
                    {t.viewAll}
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  {conversations.slice(0, 3).map((conv, i) => (
                    <div 
                      key={conv.id} 
                      className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xs"
                      style={{ marginLeft: i > 0 ? '-8px' : '0', zIndex: 3 - i }}
                    >
                      {conv.specialist_name?.[0]?.toUpperCase()}
                    </div>
                  ))}
                  {conversations.length > 3 && (
                    <span className="text-xs text-gray-600">+{conversations.length - 3}</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-3">
                <MessageCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400 text-xs">{t.noMessages}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Goals Progress */}
      {activeGoals.length > 0 && (
        <Card className="border-none shadow-lg overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Target className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <span className="truncate">{t.activeGoals}</span>
              </CardTitle>
              <Badge className="text-xs">{activeGoals.length}</Badge>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            {activeGoals.slice(0, 3).map((goal, index) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-gray-900 line-clamp-1">{goal.title}</p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {goal.progress_percentage >= 75 ? t.onTrack : 
                       goal.progress_percentage >= 50 ? t.onTrack :
                       t.needsAttention}
                    </p>
                  </div>
                  <Badge className="bg-orange-500 text-white text-xs flex-shrink-0">
                    {goal.progress_percentage}%
                  </Badge>
                </div>
                <Progress value={goal.progress_percentage} className="h-2" />
                {goal.target_date && (
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {format(new Date(goal.target_date), 'd MMM yyyy', { locale })}
                  </p>
                )}
              </motion.div>
            ))}
            {activeGoals.length > 3 && (
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full h-9 text-xs"
                onClick={() => window.location.href = '/Goals'}
              >
                {t.viewAll} ({activeGoals.length})
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Activity Timeline */}
      {activityLog.length > 0 && (
        <Card className="border-none shadow-lg overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Sparkles className="w-4 h-4 text-purple-500 flex-shrink-0" />
              <span className="truncate">{t.recentActivity}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-3">
              {activityLog.map((activity, index) => {
                const Icon = activity.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 line-clamp-1">{activity.text}</p>
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(activity.time), { locale, addSuffix: true })}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card className="border-none shadow-lg overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{t.quickActions}</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="grid grid-cols-3 gap-2">
            <Button 
              size="sm"
              className="h-auto py-3 flex flex-col items-center gap-1 bg-gradient-to-br from-pink-500 to-purple-500 text-white"
              onClick={() => window.location.href = '/MoodJournal'}
            >
              <Heart className="w-5 h-5" />
              <span className="text-[10px] text-center leading-tight">{t.trackMood}</span>
            </Button>
            <Button 
              size="sm"
              className="h-auto py-3 flex flex-col items-center gap-1 bg-gradient-to-br from-blue-500 to-cyan-500 text-white"
              onClick={() => window.location.href = '/Assessments'}
            >
              <CheckCircle className="w-5 h-5" />
              <span className="text-[10px] text-center leading-tight">{t.takeAssessment}</span>
            </Button>
            <Button 
              size="sm"
              className="h-auto py-3 flex flex-col items-center gap-1 bg-gradient-to-br from-green-500 to-emerald-500 text-white"
              onClick={() => window.location.href = '/Therapy'}
            >
              <Calendar className="w-5 h-5" />
              <span className="text-[10px] text-center leading-tight">{t.bookSession}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}