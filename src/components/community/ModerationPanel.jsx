import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Flag, AlertTriangle, Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";

const translations = {
  fr: {
    title: "Modération",
    reports: "Signalements",
    flaggedContent: "Contenu signalé",
    actions: "Actions",
    approve: "Approuver",
    hide: "Masquer",
    delete: "Supprimer",
    dismiss: "Ignorer",
    noReports: "Aucun signalement",
    pending: "En attente",
    reviewed: "Traité",
    spam: "Spam",
    harassment: "Harcèlement",
    inappropriate: "Contenu inapproprié",
    misinformation: "Désinformation"
  },
  en: {
    title: "Moderation",
    reports: "Reports",
    flaggedContent: "Flagged content",
    actions: "Actions",
    approve: "Approve",
    hide: "Hide",
    delete: "Delete",
    dismiss: "Dismiss",
    noReports: "No reports",
    pending: "Pending",
    reviewed: "Reviewed",
    spam: "Spam",
    harassment: "Harassment",
    inappropriate: "Inappropriate content",
    misinformation: "Misinformation"
  }
};

export default function ModerationPanel({ user, language = "fr" }) {
  const queryClient = useQueryClient();
  const t = translations[language];

  const isAdmin = user?.role === 'admin';

  const { data: reports } = useQuery({
    queryKey: ['forumReports'],
    queryFn: () => base44.entities.ForumReport.list('-created_date'),
    initialData: [],
    enabled: isAdmin
  });

  const { data: posts } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date'),
    initialData: []
  });

  const updateReportMutation = useMutation({
    mutationFn: ({ reportId, status, action }) => 
      base44.entities.ForumReport.update(reportId, {
        status: status,
        action_taken: action,
        reviewed_by: user.email,
        reviewed_date: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumReports'] });
      toast.success(language === 'fr' ? 'Action effectuée' : 'Action completed');
    }
  });

  const updatePostMutation = useMutation({
    mutationFn: ({ postId, status }) => 
      base44.entities.ForumPost.update(postId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
    }
  });

  const handleAction = async (report, action) => {
    if (report.post_id) {
      const newStatus = action === 'content_removed' ? 'hidden' : 'published';
      await updatePostMutation.mutateAsync({ postId: report.post_id, status: newStatus });
    }
    await updateReportMutation.mutateAsync({
      reportId: report.id,
      status: 'resolved',
      action
    });
  };

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-gray-500">
          {language === 'fr' ? 'Accès réservé aux modérateurs' : 'Moderators only'}
        </CardContent>
      </Card>
    );
  }

  const pendingReports = reports.filter(r => r.status === 'pending');
  const reviewedReports = reports.filter(r => r.status !== 'pending');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm text-gray-600">
            {pendingReports.length} {t.pending.toLowerCase()}
          </p>
        </div>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pending">
            <Flag className="w-4 h-4 mr-2" />
            {t.pending} ({pendingReports.length})
          </TabsTrigger>
          <TabsTrigger value="reviewed">
            {t.reviewed} ({reviewedReports.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingReports.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <p className="text-gray-500">{t.noReports}</p>
              </CardContent>
            </Card>
          ) : (
            pendingReports.map(report => {
              const post = posts.find(p => p.id === report.post_id);
              return (
                <Card key={report.id} className="border-l-4 border-l-orange-500">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <Badge className="bg-orange-100 text-orange-800 mb-2">
                          {t[report.report_type] || report.report_type}
                        </Badge>
                        <p className="text-sm text-gray-700">{report.description}</p>
                      </div>
                    </div>
                    {post && (
                      <div className="bg-gray-50 p-3 rounded-lg mb-3">
                        <p className="font-semibold text-sm mb-1">{post.title}</p>
                        <p className="text-xs text-gray-600 line-clamp-2">{post.content}</p>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAction(report, 'dismissed')}
                        variant="outline"
                        size="sm"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        {t.dismiss}
                      </Button>
                      <Button
                        onClick={() => handleAction(report, 'warning_sent')}
                        variant="outline"
                        size="sm"
                        className="text-yellow-600"
                      >
                        <AlertTriangle className="w-4 h-4 mr-1" />
                        {language === 'fr' ? 'Avertir' : 'Warn'}
                      </Button>
                      <Button
                        onClick={() => handleAction(report, 'content_removed')}
                        size="sm"
                        className="bg-red-500 hover:bg-red-600"
                      >
                        <EyeOff className="w-4 h-4 mr-1" />
                        {t.hide}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="space-y-4">
          {reviewedReports.map(report => (
            <Card key={report.id} className="opacity-60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Badge variant="secondary">{t[report.report_type]}</Badge>
                    <p className="text-sm text-gray-600 mt-2">{report.description}</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">
                    {report.action_taken === 'dismissed' ? '✓' : '🚫'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}