import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Shield, 
  UserPlus, 
  UserMinus,
  AlertTriangle,
  Check,
  X,
  Crown,
  Users,
  Flag,
  MessageCircle,
  Ban
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Gestion du groupe",
    moderators: "Modérateurs",
    addModerator: "Ajouter modérateur",
    removeModerator: "Retirer",
    members: "Membres",
    reports: "Signalements",
    pendingReports: "En attente",
    noReports: "Aucun signalement",
    reviewReport: "Examiner",
    resolveReport: "Résoudre",
    dismissReport: "Rejeter",
    warnMember: "Avertir",
    removeMember: "Exclure",
    actionTaken: "Action prise",
    reportReasons: {
      inappropriate: "Contenu inapproprié",
      harassment: "Harcèlement",
      spam: "Spam",
      violence: "Violence",
      other: "Autre"
    },
    confirmRemove: "Confirmer l'exclusion",
    cancel: "Annuler"
  },
  en: {
    title: "Group Management",
    moderators: "Moderators",
    addModerator: "Add moderator",
    removeModerator: "Remove",
    members: "Members",
    reports: "Reports",
    pendingReports: "Pending",
    noReports: "No reports",
    reviewReport: "Review",
    resolveReport: "Resolve",
    dismissReport: "Dismiss",
    warnMember: "Warn",
    removeMember: "Remove",
    actionTaken: "Action taken",
    reportReasons: {
      inappropriate: "Inappropriate content",
      harassment: "Harassment",
      spam: "Spam",
      violence: "Violence",
      other: "Other"
    },
    confirmRemove: "Confirm removal",
    cancel: "Cancel"
  }
};

export default function GroupModeration({ group, user, language = "fr", onUpdate }) {
  const [activeTab, setActiveTab] = useState("moderators");
  const [selectedMember, setSelectedMember] = useState(null);
  const [actionNote, setActionNote] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const isCreator = group.creator_email === user?.email;
  const isModerator = group.moderator_emails?.includes(user?.email) || isCreator;

  const { data: reports } = useQuery({
    queryKey: ['groupReports', group.id],
    queryFn: () => base44.entities.PrivateGroupReport.filter({ group_id: group.id }),
    initialData: [],
  });

  const pendingReports = reports.filter(r => r.status === 'pending');

  const addModeratorMutation = useMutation({
    mutationFn: async (email) => {
      const mods = [...(group.moderator_emails || []), email];
      await base44.entities.PrivateGroup.update(group.id, { moderator_emails: mods });
      
      // Create notification
      await base44.entities.PrivateGroupNotification.create({
        recipient_email: email,
        group_id: group.id,
        group_name: group.name,
        type: 'new_moderator',
        message: language === 'fr' 
          ? `Vous êtes maintenant modérateur du groupe "${group.name}"`
          : `You are now a moderator of the group "${group.name}"`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroups'] });
      onUpdate?.();
    },
  });

  const removeModeratorMutation = useMutation({
    mutationFn: async (email) => {
      const mods = (group.moderator_emails || []).filter(e => e !== email);
      return base44.entities.PrivateGroup.update(group.id, { moderator_emails: mods });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroups'] });
      onUpdate?.();
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: async ({ email, reason }) => {
      const members = (group.member_emails || []).filter(e => e !== email);
      const mods = (group.moderator_emails || []).filter(e => e !== email);
      
      await base44.entities.PrivateGroup.update(group.id, { 
        member_emails: members,
        moderator_emails: mods
      });
      
      // Notify the removed member
      await base44.entities.PrivateGroupNotification.create({
        recipient_email: email,
        group_id: group.id,
        group_name: group.name,
        type: 'member_removed',
        message: language === 'fr'
          ? `Vous avez été exclu du groupe "${group.name}". Raison: ${reason}`
          : `You have been removed from the group "${group.name}". Reason: ${reason}`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroups'] });
      setSelectedMember(null);
      setActionNote("");
      onUpdate?.();
    },
  });

  const handleReportMutation = useMutation({
    mutationFn: async ({ reportId, action, note }) => {
      await base44.entities.PrivateGroupReport.update(reportId, {
        status: action === 'resolve' ? 'resolved' : 'dismissed',
        reviewed_by: user.email,
        action_taken: note
      });

      const report = reports.find(r => r.id === reportId);
      if (report) {
        // Notify the reporter
        await base44.entities.PrivateGroupNotification.create({
          recipient_email: report.reporter_email,
          group_id: group.id,
          group_name: group.name,
          type: 'report_resolved',
          message: language === 'fr'
            ? `Votre signalement a été traité par un modérateur`
            : `Your report has been reviewed by a moderator`
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupReports', group.id] });
    },
  });

  const nonModeratorMembers = (group.member_emails || []).filter(
    email => email !== group.creator_email && !group.moderator_emails?.includes(email)
  );

  if (!isModerator) return null;

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-t-xl">
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        {/* Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto">
          <Button
            variant={activeTab === "moderators" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("moderators")}
          >
            <Crown className="w-4 h-4 mr-1" />
            {t.moderators}
          </Button>
          <Button
            variant={activeTab === "members" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("members")}
          >
            <Users className="w-4 h-4 mr-1" />
            {t.members}
          </Button>
          <Button
            variant={activeTab === "reports" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("reports")}
            className="relative"
          >
            <Flag className="w-4 h-4 mr-1" />
            {t.reports}
            {pendingReports.length > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white h-5 w-5 p-0 flex items-center justify-center text-xs">
                {pendingReports.length}
              </Badge>
            )}
          </Button>
        </div>

        {/* Moderators Tab */}
        {activeTab === "moderators" && (
          <div className="space-y-3">
            {/* Creator */}
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-yellow-600" />
                <span className="font-medium">{group.creator_email}</span>
                <Badge className="bg-yellow-100 text-yellow-800 text-xs">Créateur</Badge>
              </div>
            </div>

            {/* Moderators */}
            {(group.moderator_emails || []).map((email) => (
              <div key={email} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-purple-600" />
                  <span className="font-medium">{email}</span>
                </div>
                {isCreator && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeModeratorMutation.mutate(email)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <UserMinus className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}

            {/* Add Moderator */}
            {isCreator && nonModeratorMembers.length > 0 && (
              <div className="border-t pt-3 mt-3">
                <p className="text-sm text-gray-600 mb-2">{t.addModerator}</p>
                <div className="space-y-2">
                  {nonModeratorMembers.map((email) => (
                    <div key={email} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <span className="text-sm">{email}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addModeratorMutation.mutate(email)}
                        className="text-purple-600"
                      >
                        <UserPlus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Members Tab */}
        {activeTab === "members" && (
          <div className="space-y-2">
            {(group.member_emails || []).map((email) => {
              const isOwner = email === group.creator_email;
              const isMod = group.moderator_emails?.includes(email);
              
              return (
                <div key={email} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{email}</span>
                    {isOwner && <Badge className="bg-yellow-100 text-yellow-800 text-xs">Créateur</Badge>}
                    {isMod && !isOwner && <Badge className="bg-purple-100 text-purple-800 text-xs">Mod</Badge>}
                  </div>
                  {!isOwner && (isModerator || isCreator) && selectedMember !== email && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedMember(email)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Ban className="w-4 h-4" />
                    </Button>
                  )}
                  {selectedMember === email && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedMember(null)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeMemberMutation.mutate({ email, reason: actionNote || 'Non spécifié' })}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
            
            {selectedMember && (
              <div className="p-3 bg-red-50 rounded-lg">
                <Textarea
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder={language === 'fr' ? "Raison de l'exclusion..." : "Reason for removal..."}
                  className="mb-2"
                />
              </div>
            )}
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="space-y-3">
            {pendingReports.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Flag className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>{t.noReports}</p>
              </div>
            ) : (
              pendingReports.map((report) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-orange-50 rounded-lg border border-orange-200"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <Badge className="bg-orange-100 text-orange-800 mb-2">
                        {t.reportReasons[report.reason]}
                      </Badge>
                      <p className="text-sm text-gray-700">
                        {report.reported_type === 'message' ? (
                          <><MessageCircle className="w-3 h-3 inline mr-1" /> Message signalé</>
                        ) : (
                          <><Users className="w-3 h-3 inline mr-1" /> {report.reported_user_email}</>
                        )}
                      </p>
                    </div>
                    <span className="text-xs text-gray-500">
                      {format(new Date(report.created_date), "d MMM", { locale })}
                    </span>
                  </div>
                  
                  {report.details && (
                    <p className="text-sm text-gray-600 mb-3 italic">"{report.details}"</p>
                  )}
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReportMutation.mutate({ reportId: report.id, action: 'dismiss' })}
                    >
                      {t.dismissReport}
                    </Button>
                    <Button
                      size="sm"
                      className="bg-green-500 text-white"
                      onClick={() => handleReportMutation.mutate({ reportId: report.id, action: 'resolve', note: 'Résolu' })}
                    >
                      {t.resolveReport}
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}