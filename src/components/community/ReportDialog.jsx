import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Flag, AlertTriangle } from "lucide-react";

const translations = {
  fr: {
    report: "Signaler",
    reportTitle: "Signaler ce contenu",
    reportDescription: "Aidez-nous à maintenir une communauté sûre en signalant les contenus inappropriés",
    selectReason: "Sélectionnez une raison",
    reasons: {
      spam: "Spam ou publicité",
      harassment: "Harcèlement",
      inappropriate_content: "Contenu inapproprié",
      misinformation: "Désinformation",
      hate_speech: "Discours haineux",
      violence: "Violence ou menaces",
      other: "Autre"
    },
    description: "Description (facultatif)",
    descriptionPlaceholder: "Veuillez fournir plus de détails...",
    cancel: "Annuler",
    submit: "Envoyer le signalement",
    submitting: "Envoi...",
    success: "Signalement envoyé avec succès"
  },
  en: {
    report: "Report",
    reportTitle: "Report this content",
    reportDescription: "Help us maintain a safe community by reporting inappropriate content",
    selectReason: "Select a reason",
    reasons: {
      spam: "Spam or advertising",
      harassment: "Harassment",
      inappropriate_content: "Inappropriate content",
      misinformation: "Misinformation",
      hate_speech: "Hate speech",
      violence: "Violence or threats",
      other: "Other"
    },
    description: "Description (optional)",
    descriptionPlaceholder: "Please provide more details...",
    cancel: "Cancel",
    submit: "Submit Report",
    submitting: "Submitting...",
    success: "Report submitted successfully"
  }
};

export default function ReportDialog({ postId, commentId, language }) {
  const [open, setOpen] = useState(false);
  const [reportType, setReportType] = useState("");
  const [description, setDescription] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];

  const reportMutation = useMutation({
    mutationFn: async (reportData) => {
      return base44.entities.ForumReport.create(reportData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setOpen(false);
      setReportType("");
      setDescription("");
    },
  });

  const handleSubmit = () => {
    if (!reportType) return;

    const reportData = {
      post_id: postId,
      comment_id: commentId,
      report_type: reportType,
      description: description,
      status: "pending"
    };

    reportMutation.mutate(reportData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-gray-500 hover:text-red-600">
          <Flag className="w-4 h-4 mr-1" />
          {t.report}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            {t.reportTitle}
          </DialogTitle>
          <DialogDescription>
            {t.reportDescription}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <Label className="text-base font-medium mb-3 block">{t.selectReason}</Label>
            <RadioGroup value={reportType} onValueChange={setReportType}>
              {Object.keys(t.reasons).map((reason) => (
                <div key={reason} className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer">
                  <RadioGroupItem value={reason} id={reason} />
                  <Label htmlFor={reason} className="flex-1 cursor-pointer">
                    {t.reasons[reason]}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div>
            <Label className="text-base font-medium mb-2 block">{t.description}</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.descriptionPlaceholder}
              className="min-h-[100px] resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t.cancel}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!reportType || reportMutation.isPending}
            className="bg-gradient-to-r from-orange-500 to-red-500 hover:opacity-90 text-white"
          >
            {reportMutation.isPending ? t.submitting : t.submit}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}