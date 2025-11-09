import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  MessageSquare,
  FileText,
  Clock,
  Eye
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "File de modération",
    pending: "En attente",
    underReview: "En révision",
    resolved: "Résolus",
    noReports: "Aucun signalement",
    reportedBy: "Signalé par",
    reportedOn: "Signalé le",
    reason: "Raison",
    description: "Description",
    viewContent: "Voir le contenu",
    moderatorNotes: "Notes du modérateur",
    actions: "Actions",
    resolve: "Résoudre",
    dismiss: "Rejeter",
    reviewing: "Réviser",
    reasons: {
      spam: "Spam",
      harassment: "Harcèlement",
      inappropriate_content: "Contenu inapproprié",
      misinformation: "Désinformation",
      hate_speech: "Discours haineux",
      violence: "Violence",
      other: "Autre"
    },
    actionTypes: {
      none: "Aucune action",
      warning_sent: "Avertissement envoyé",
      content_removed: "Contenu supprimé",
      content_edited: "Contenu modifié",
      user_suspended: "Utilisateur suspendu",
      dismissed: "Rejeté"
    }
  },
  en: {
    title: "Moderation Queue",
    pending: "Pending",
    underReview: "Under Review",
    resolved: "Resolved",
    noReports: "No reports",
    reportedBy: "Reported by",
    reportedOn: "Reported on",
    reason: "Reason",
    description: "Description",
    viewContent: "View content",
    moderatorNotes: "Moderator notes",
    actions: "Actions",
    resolve: "Resolve",
    dismiss: "Dismiss",
    reviewing: "Review",
    reasons: {
      spam: "Spam",
      harassment: "Harassment",
      inappropriate_content: "Inappropriate content",
      misinformation: "Misinformation",
      hate_speech: "Hate speech",
      violence: "Violence",
      other: "Other"
    },
    actionTypes: {
      none: "No action",
      warning_sent: "Warning sent",
      content_removed: "Content removed",
      content_edited: "Content edited",
      user_suspended: "User suspended",
      dismissed: "Dismissed"
    }
  }
};

export default function ModerationQueue({ language, userRole }) {
  const [selectedReport, setSelectedReport] = useState(null);
  const [moderatorNotes, setModeratorNotes] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: reports } = useQuery({
    queryKey: ['reports'],
    queryFn: () => base44.entities.ForumReport.list('-created_date'),
    initialData: [],
    enabled: userRole === "admin"
  });

  const updateReportMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return base44.entities.ForumReport.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setSelectedReport(null);
      setModeratorNotes("");
    },
  });

  if (userRole !== "admin") {
    return null;
  }

  const handleResolve = async (report, action) => {
    const user = await base44.auth.me();
    updateReportMutation.mutate({
      id: report.id,
      data: {
        status: "resolved",
        action_taken: action,
        moderator_notes: moderatorNotes,
        reviewed_by: user.email,
        reviewed_date: new Date().toISOString()
      }
    });
  };

  const handleDismiss = async (report) => {
    const user = await base44.auth.me();
    updateReportMutation.mutate({
      id: report.id,
      data: {
        status: "dismissed",
        action_taken: "dismissed",
        moderator_notes: moderatorNotes,
        reviewed_by: user.email,
        reviewed_date: new Date().toISOString()
      }
    });
  };

  const handleReview = async (report) => {
    const user = await base44.auth.me();
    updateReportMutation.mutate({
      id: report.id,
      data: {
        status: "under_review",
        reviewed_by: user.email
      }
    });
  };

  const pendingReports = reports.filter(r => r.status === "pending");
  const reviewingReports = reports.filter(r => r.status === "under_review");
  const resolvedReports = reports.filter(r => r.status === "resolved" || r.status === "dismissed");

  const ReportCard = ({ report }) => {
    const isExpanded = selectedReport?.id === report.id;

    return (
      <Card className="mb-4 border-l-4 border-orange-400">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-orange-100 text-orange-800">
                  {t.reasons[report.report_type]}
                </Badge>
                {report.comment_id ? (
                  <MessageSquare className="w-4 h-4 text-gray-400" />
                ) : (
                  <FileText className="w-4 h-4 text-gray-400" />
                )}
              </div>
              <p className="text-sm text-gray-600">
                <Clock className="w-3 h-3 inline mr-1" />
                {t.reportedOn} {format(new Date(report.created_date), "d MMM yyyy 'à' HH:mm", { locale })}
              </p>
              {report.description && (
                <p className="text-sm text-gray-700 mt-2">{report.description}</p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedReport(isExpanded ? null : report)}
            >
              <Eye className="w-4 h-4 mr-1" />
              {t.viewContent}
            </Button>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t.moderatorNotes}
                </label>
                <Textarea
                  value={moderatorNotes}
                  onChange={(e) => setModeratorNotes(e.target.value)}
                  placeholder="Ajouter des notes..."
                  className="min-h-[80px]"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                {report.status === "pending" && (
                  <Button
                    variant="outline"
                    onClick={() => handleReview(report)}
                    className="flex-1"
                  >
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    {t.reviewing}
                  </Button>
                )}
                
                <Button
                  onClick={() => handleResolve(report, "warning_sent")}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600"
                >
                  Avertissement
                </Button>
                
                <Button
                  onClick={() => handleResolve(report, "content_removed")}
                  className="flex-1 bg-red-500 hover:bg-red-600"
                >
                  Supprimer
                </Button>
                
                <Button
                  onClick={() => handleDismiss(report)}
                  variant="outline"
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  {t.dismiss}
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    );
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="pending">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending" className="relative">
              {t.pending}
              {pendingReports.length > 0 && (
                <Badge className="ml-2 bg-orange-500">{pendingReports.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="reviewing">
              {t.underReview}
              {reviewingReports.length > 0 && (
                <Badge className="ml-2 bg-blue-500">{reviewingReports.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="resolved">{t.resolved}</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4">
            {pendingReports.length > 0 ? (
              pendingReports.map(report => (
                <ReportCard key={report.id} report={report} />
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle className="w-12 h-12 mx-auto mb-2" />
                <p>{t.noReports}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviewing" className="mt-4">
            {reviewingReports.length > 0 ? (
              reviewingReports.map(report => (
                <ReportCard key={report.id} report={report} />
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p>{t.noReports}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="resolved" className="mt-4">
            {resolvedReports.length > 0 ? (
              resolvedReports.slice(0, 10).map(report => (
                <Card key={report.id} className="mb-4 border-l-4 border-green-400">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Badge className="bg-green-100 text-green-800 mb-1">
                          {t.reasons[report.report_type]}
                        </Badge>
                        <p className="text-sm text-gray-600">
                          {t.actionTypes[report.action_taken]}
                        </p>
                        {report.reviewed_by && (
                          <p className="text-xs text-gray-500 mt-1">
                            Par {report.reviewed_by}
                          </p>
                        )}
                      </div>
                      <Badge variant="outline">
                        {format(new Date(report.reviewed_date || report.created_date), "d MMM", { locale })}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p>{t.noReports}</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}