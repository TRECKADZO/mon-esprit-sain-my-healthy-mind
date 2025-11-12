import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye, 
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  User,
  MessageCircle,
  Ban,
  Flag
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Tableau de Modération",
    subtitle: "Gérez la sécurité de la communauté",
    reports: "Signalements",
    actions: "Actions récentes",
    stats: "Statistiques",
    pending: "En attente",
    resolved: "Résolus",
    dismissed: "Rejetés",
    review: "Examiner",
    approve: "Approuver",
    hide: "Masquer",
    delete: "Supprimer",
    warn: "Avertir",
    suspend: "Suspendre",
    ban: "Bannir",
    dismiss: "Rejeter",
    noReports: "Aucun signalement",
    reason: "Raison",
    details: "Détails",
    takeAction: "Prendre une action",
    reportedBy: "Signalé par",
    reportedContent: "Contenu signalé",
    moderationNotes: "Notes de modération",
    save: "Enregistrer",
    cancel: "Annuler",
    reportTypes: {
      spam: "Spam",
      harassment: "Harcèlement",
      inappropriate_content: "Contenu inapproprié",
      misinformation: "Désinformation",
      hate_speech: "Discours haineux",
      violence: "Violence",
      other: "Autre"
    }
  },
  en: {
    title: "Moderation Dashboard",
    subtitle: "Manage community safety",
    reports: "Reports",
    actions: "Recent actions",
    stats: "Statistics",
    pending: "Pending",
    resolved: "Resolved",
    dismissed: "Dismissed",
    review: "Review",
    approve: "Approve",
    hide: "Hide",
    delete: "Delete",
    warn: "Warn",
    suspend: "Suspend",
    ban: "Ban",
    dismiss: "Dismiss",
    noReports: "No reports",
    reason: "Reason",
    details: "Details",
    takeAction: "Take action",
    reportedBy: "Reported by",
    reportedContent: "Reported content",
    moderationNotes: "Moderation notes",
    save: "Save",
    cancel: "Cancel",
    reportTypes: {
      spam: "Spam",
      harassment: "Harassment",
      inappropriate_content: "Inappropriate content",
      misinformation: "Misinformation",
      hate_speech: "Hate speech",
      violence: "Violence",
      other: "Other"
    }
  }
};

export default function ModerationDashboard({ language = "fr", userRole }) {
  const [selectedReport, setSelectedReport] = useState(null);
  const [actionNotes, setActionNotes] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  if (userRole !== 'admin') {
    return null;
  }

  const { data: reports } = useQuery({
    queryKey: ['forumReports'],
    queryFn: () => base44.entities.ForumReport.list('-created_date'),
    initialData: [],
  });

  const { data: moderationActions } = useQuery({
    queryKey: ['moderationActions'],
    queryFn: () => base44.entities.ModerationAction.list('-created_date', 20),
    initialData: [],
  });

  const takeModerationActionMutation = useMutation({
    mutationFn: async ({ reportId, actionType, targetType, targetId }) => {
      // Create moderation action
      await base44.entities.ModerationAction.create({
        target_type: targetType,
        target_id: targetId,
        action_type: actionType,
        moderator_email: userRole,
        reason: actionNotes || "Action de modération",
        details: `Action prise suite au rapport ${reportId}`
      });

      // Update report status
      await base44.entities.ForumReport.update(reportId, {
        status: actionType === 'report_dismissed' ? 'dismissed' : 'resolved',
        action_taken: actionType,
        moderator_notes: actionNotes,
        reviewed_date: new Date().toISOString()
      });

      // Apply action to content
      if (targetType === 'post' && actionType !== 'report_dismissed') {
        const newStatus = actionType === 'content_deleted' ? 'deleted' : 'hidden';
        await base44.entities.ForumPost.update(targetId, { status: newStatus });
      }
      if (targetType === 'comment' && actionType !== 'report_dismissed') {
        const newStatus = actionType === 'content_deleted' ? 'deleted' : 'hidden';
        await base44.entities.ForumComment.update(targetId, { status: newStatus });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumReports'] });
      queryClient.invalidateQueries({ queryKey: ['moderationActions'] });
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      queryClient.invalidateQueries({ queryKey: ['forumComments'] });
      setSelectedReport(null);
      setActionNotes("");
    },
  });

  const pendingReports = reports.filter(r => r.status === 'pending');
  const resolvedReports = reports.filter(r => r.status === 'resolved');
  const dismissedReports = reports.filter(r => r.status === 'dismissed');

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Stats Cards - Mobile Optimized */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
        <Card className="border-none shadow-lg bg-gradient-to-br from-red-50 to-orange-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <AlertTriangle className="w-6 h-6 md:w-8 md:h-8 text-red-600" />
              <div className="md:text-right">
                <p className="text-xl md:text-3xl font-bold text-gray-900">{pendingReports.length}</p>
                <p className="text-xs md:text-sm text-gray-600">{t.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-green-600" />
              <div className="md:text-right">
                <p className="text-xl md:text-3xl font-bold text-gray-900">{resolvedReports.length}</p>
                <p className="text-xs md:text-sm text-gray-600">{t.resolved}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-gray-50 to-slate-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <XCircle className="w-6 h-6 md:w-8 md:h-8 text-gray-600" />
              <div className="md:text-right">
                <p className="text-xl md:text-3xl font-bold text-gray-900">{dismissedReports.length}</p>
                <p className="text-xs md:text-sm text-gray-600">{t.dismissed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <Shield className="w-6 h-6 md:w-8 md:h-8 text-purple-600" />
              <div className="md:text-right">
                <p className="text-xl md:text-3xl font-bold text-gray-900">{moderationActions.length}</p>
                <p className="text-xs md:text-sm text-gray-600">{t.actions}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports List */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">{t.reports}</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="pending" className="text-xs md:text-sm">
                {t.pending} ({pendingReports.length})
              </TabsTrigger>
              <TabsTrigger value="resolved" className="text-xs md:text-sm">
                {t.resolved}
              </TabsTrigger>
              <TabsTrigger value="dismissed" className="text-xs md:text-sm">
                {t.dismissed}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending">
              {pendingReports.length === 0 ? (
                <div className="text-center py-8 md:py-12">
                  <Shield className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                  <p className="text-sm md:text-base text-gray-400">{t.noReports}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingReports.map((report, idx) => (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="p-4 border-l-4 border-red-500 bg-red-50 rounded-xl"
                    >
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
                        <div className="flex-1">
                          <Badge className="bg-red-500 text-white mb-2 text-xs">
                            {t.reportTypes[report.report_type]}
                          </Badge>
                          <p className="text-sm md:text-base font-semibold text-gray-900 mb-1">
                            {t.reportedContent}
                          </p>
                          <p className="text-xs md:text-sm text-gray-700">{report.description}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {format(new Date(report.created_date), "d MMM yyyy 'à' HH:mm", { locale })}
                          </p>
                        </div>
                        <div className="flex md:flex-col gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedReport(report)}
                            className="flex-1 md:flex-initial text-xs md:text-sm"
                          >
                            <Eye className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                            {t.review}
                          </Button>
                        </div>
                      </div>

                      {selectedReport?.id === report.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-4 p-4 bg-white rounded-xl border"
                        >
                          <h4 className="font-bold text-sm md:text-base text-gray-900 mb-3">{t.takeAction}</h4>
                          <Textarea
                            value={actionNotes}
                            onChange={(e) => setActionNotes(e.target.value)}
                            placeholder={t.moderationNotes}
                            className="mb-3 text-sm"
                          />
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              onClick={() => takeModerationActionMutation.mutate({
                                reportId: report.id,
                                actionType: 'report_dismissed',
                                targetType: report.post_id ? 'post' : 'comment',
                                targetId: report.post_id || report.comment_id
                              })}
                              variant="outline"
                              className="text-xs"
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              {t.dismiss}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => takeModerationActionMutation.mutate({
                                reportId: report.id,
                                actionType: 'content_hidden',
                                targetType: report.post_id ? 'post' : 'comment',
                                targetId: report.post_id || report.comment_id
                              })}
                              className="bg-yellow-500 text-white text-xs"
                            >
                              <EyeOff className="w-3 h-3 mr-1" />
                              {t.hide}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => takeModerationActionMutation.mutate({
                                reportId: report.id,
                                actionType: 'content_deleted',
                                targetType: report.post_id ? 'post' : 'comment',
                                targetId: report.post_id || report.comment_id
                              })}
                              variant="destructive"
                              className="text-xs"
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              {t.delete}
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="resolved">
              <div className="space-y-3">
                {resolvedReports.slice(0, 10).map((report, idx) => (
                  <div
                    key={report.id}
                    className="p-3 md:p-4 bg-green-50 rounded-xl border-l-4 border-green-500"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge className="bg-green-500 text-white mb-2 text-xs">
                          {t.reportTypes[report.report_type]}
                        </Badge>
                        <p className="text-xs md:text-sm text-gray-700">{report.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {format(new Date(report.reviewed_date), "d MMM yyyy", { locale })}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">{report.action_taken}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="dismissed">
              <div className="space-y-3">
                {dismissedReports.slice(0, 10).map((report, idx) => (
                  <div
                    key={report.id}
                    className="p-3 md:p-4 bg-gray-50 rounded-xl border-l-4 border-gray-300"
                  >
                    <Badge variant="outline" className="mb-2 text-xs">
                      {t.reportTypes[report.report_type]}
                    </Badge>
                    <p className="text-xs md:text-sm text-gray-700">{report.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(report.reviewed_date), "d MMM yyyy", { locale })}
                    </p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Recent Actions */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">{t.actions}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {moderationActions.slice(0, 10).map((action, idx) => (
              <motion.div
                key={action.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="p-3 md:p-4 bg-gray-50 rounded-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-purple-500 text-white text-xs">
                        {action.action_type}
                      </Badge>
                      <Badge variant="outline" className="text-xs">{action.target_type}</Badge>
                    </div>
                    <p className="text-xs md:text-sm text-gray-700">{action.reason}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(action.created_date), "d MMM yyyy 'à' HH:mm", { locale })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}