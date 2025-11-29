import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Flag, 
  AlertTriangle,
  X,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Signaler",
    reportMessage: "Signaler ce message",
    reportMember: "Signaler ce membre",
    selectReason: "Sélectionnez une raison",
    reasons: {
      inappropriate: "Contenu inapproprié",
      harassment: "Harcèlement",
      spam: "Spam",
      violence: "Contenu violent",
      other: "Autre"
    },
    details: "Détails supplémentaires (optionnel)",
    submit: "Envoyer le signalement",
    cancel: "Annuler",
    success: "Signalement envoyé",
    sending: "Envoi..."
  },
  en: {
    title: "Report",
    reportMessage: "Report this message",
    reportMember: "Report this member",
    selectReason: "Select a reason",
    reasons: {
      inappropriate: "Inappropriate content",
      harassment: "Harassment",
      spam: "Spam",
      violence: "Violent content",
      other: "Other"
    },
    details: "Additional details (optional)",
    submit: "Submit report",
    cancel: "Cancel",
    success: "Report sent",
    sending: "Sending..."
  }
};

export default function ReportMemberDialog({ 
  isOpen, 
  onClose, 
  group, 
  user, 
  language = "fr",
  reportType = "member", // "member" or "message"
  targetEmail = null,
  targetMessageId = null
}) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const submitReportMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.PrivateGroupReport.create({
        group_id: group.id,
        reporter_email: user.email,
        reported_type: reportType,
        reported_message_id: targetMessageId,
        reported_user_email: targetEmail,
        reason,
        details
      });

      // Notify moderators
      const moderators = [...(group.moderator_emails || []), group.creator_email];
      for (const modEmail of moderators) {
        if (modEmail !== user.email) {
          await base44.entities.PrivateGroupNotification.create({
            recipient_email: modEmail,
            group_id: group.id,
            group_name: group.name,
            type: 'report_filed',
            message: language === 'fr'
              ? `Nouveau signalement dans le groupe "${group.name}"`
              : `New report in the group "${group.name}"`,
            related_user_email: targetEmail
          });
        }
      }
    },
    onSuccess: () => {
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['groupReports', group.id] });
      setTimeout(() => {
        onClose();
        setSubmitted(false);
        setReason("");
        setDetails("");
      }, 1500);
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-md w-full"
      >
        <Card className="border-none shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-t-xl">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Flag className="w-5 h-5" />
                {reportType === 'message' ? t.reportMessage : t.reportMember}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {submitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Flag className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-lg font-medium text-green-700">{t.success}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">{t.selectReason}</p>
                  <div className="space-y-2">
                    {Object.entries(t.reasons).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setReason(key)}
                        className={`w-full p-3 text-left rounded-lg border transition-all ${
                          reason === key 
                            ? 'border-orange-500 bg-orange-50 text-orange-700' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <AlertTriangle className={`w-4 h-4 ${reason === key ? 'text-orange-500' : 'text-gray-400'}`} />
                          {label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {t.details}
                  </label>
                  <Textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="..."
                    className="min-h-[80px]"
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={onClose} className="flex-1">
                    {t.cancel}
                  </Button>
                  <Button
                    onClick={() => submitReportMutation.mutate()}
                    disabled={!reason || submitReportMutation.isPending}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white"
                  >
                    {submitReportMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t.sending}
                      </>
                    ) : (
                      t.submit
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}