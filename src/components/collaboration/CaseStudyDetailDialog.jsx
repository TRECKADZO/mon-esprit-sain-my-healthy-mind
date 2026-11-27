import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Lock } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const labels = {
  fr: {
    summary: "Résumé anonymisé",
    symptoms: "Symptômes",
    treatment: "Approche thérapeutique",
    challenges: "Défis rencontrés",
    questions: "Questions pour les pairs",
    duration: "Durée (semaines)",
    consentRecorded: "Consentement consigné le",
    accessNote: "Cette consultation est enregistrée dans le journal d'accès."
  },
  en: {
    summary: "Anonymized summary",
    symptoms: "Symptoms",
    treatment: "Therapeutic approach",
    challenges: "Challenges",
    questions: "Questions for peers",
    duration: "Duration (weeks)",
    consentRecorded: "Consent recorded on",
    accessNote: "This access is recorded in the access log."
  }
};

const consentLabels = {
  fr: { explicit: "Consentement explicite", implicit: "Consentement implicite", anonymized: "Anonymisé" },
  en: { explicit: "Explicit consent", implicit: "Implicit consent", anonymized: "Anonymized" }
};

const outcomeLabels = {
  fr: { ongoing: "En cours", improved: "Amélioré", resolved: "Résolu", referred: "Référé", terminated: "Terminé" },
  en: { ongoing: "Ongoing", improved: "Improved", resolved: "Resolved", referred: "Referred", terminated: "Terminated" }
};

export default function CaseStudyDetailDialog({ caseStudy, open, onOpenChange, language = "fr" }) {
  const L = labels[language] || labels.fr;
  const locale = language === "fr" ? fr : enUS;

  // Traçabilité : chaque ouverture d'un cas partagé est journalisée
  useEffect(() => {
    if (!open || !caseStudy?.id) return;
    base44.functions.invoke("logSecurityEvent", {
      event_type: "DATA_ACCESS",
      severity: "info",
      action: "Consultation d'un cas clinique partagé",
      resource_type: "CaseStudy",
      resource_id: caseStudy.id
    }).catch(() => {});
  }, [open, caseStudy?.id]);

  if (!caseStudy) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-8 text-left">{caseStudy.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap gap-2">
            {caseStudy.outcome && (
              <Badge className="bg-green-100 text-green-800">
                {outcomeLabels[language]?.[caseStudy.outcome] || caseStudy.outcome}
              </Badge>
            )}
            <Badge variant="outline">
              <Lock className="w-3 h-3 mr-1" />
              {consentLabels[language]?.[caseStudy.consent_type] || caseStudy.consent_type}
            </Badge>
            {caseStudy.duration_weeks ? (
              <Badge variant="outline">{L.duration} : {caseStudy.duration_weeks}</Badge>
            ) : null}
          </div>

          {caseStudy.case_summary && (
            <div>
              <p className="font-semibold text-gray-900 mb-1">{L.summary}</p>
              <p className="text-gray-700 whitespace-pre-line">{caseStudy.case_summary}</p>
            </div>
          )}

          {caseStudy.symptoms?.length > 0 && (
            <div>
              <p className="font-semibold text-gray-900 mb-1">{L.symptoms}</p>
              <div className="flex flex-wrap gap-1">
                {caseStudy.symptoms.map((symptom, i) => (
                  <span key={i} className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          )}

          {caseStudy.treatment_approach && (
            <div>
              <p className="font-semibold text-gray-900 mb-1">{L.treatment}</p>
              <p className="text-gray-700 whitespace-pre-line">{caseStudy.treatment_approach}</p>
            </div>
          )}

          {caseStudy.challenges && (
            <div>
              <p className="font-semibold text-gray-900 mb-1">{L.challenges}</p>
              <p className="text-gray-700 whitespace-pre-line">{caseStudy.challenges}</p>
            </div>
          )}

          {caseStudy.questions_for_peers?.length > 0 && (
            <div>
              <p className="font-semibold text-gray-900 mb-1">{L.questions}</p>
              <ol className="list-decimal list-inside space-y-1 text-gray-700">
                {caseStudy.questions_for_peers.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </div>
          )}

          <div className="pt-3 border-t border-gray-200 space-y-1">
            {caseStudy.consent_recorded_at && (
              <p className="text-xs text-gray-600">
                {L.consentRecorded} {format(new Date(caseStudy.consent_recorded_at), "d MMM yyyy", { locale })}
                {caseStudy.consent_declared_by ? ` — ${caseStudy.consent_declared_by}` : ""}
              </p>
            )}
            <p className="text-xs text-gray-500">{L.accessNote}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}