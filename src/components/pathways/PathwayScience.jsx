import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, Calendar, FlaskConical, ShieldAlert, BookOpen, ExternalLink } from "lucide-react";

const copy = {
  fr: {
    audience: "Pour qui",
    objectives: "Objectifs",
    cadence: "Rythme",
    evidence: "Données probantes",
    safety: "Sécurité",
    references: "Références scientifiques",
  },
  en: {
    audience: "Who it is for",
    objectives: "Objectives",
    cadence: "Pace",
    evidence: "Evidence",
    safety: "Safety",
    references: "Scientific references",
  },
};

export default function PathwayScience({ pathway, language = "fr" }) {
  const isFr = language !== "en";
  const t = copy[isFr ? "fr" : "en"];

  const audience = (isFr ? pathway.audience_fr : pathway.audience_en) || [];
  const objectives = (isFr ? pathway.objectives_fr : pathway.objectives_en) || [];
  const evidence = (isFr ? pathway.evidence_fr : pathway.evidence_en) || [];
  const cadence = isFr ? pathway.cadence_fr : pathway.cadence_en;
  const safety = isFr ? pathway.safety_fr : pathway.safety_en;
  const references = pathway.references || [];

  return (
    <div className="space-y-4 mb-6">
      {audience.length > 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              {t.audience}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-700">
              {audience.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-blue-500 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {objectives.length > 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-500" />
              {t.objectives}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-700">
              {objectives.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-purple-500 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {cadence && (
        <Card className="border-none shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-500" />
              {t.cadence}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700">{cadence}</p>
          </CardContent>
        </Card>
      )}

      {evidence.length > 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-indigo-500" />
              {t.evidence}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-gray-700">
              {evidence.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-indigo-500 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {safety && (
        <Card className="border-none shadow-lg bg-amber-50">
          <CardContent className="p-5 flex gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-900 mb-1">{t.safety}</p>
              <p className="text-sm text-amber-800">{safety}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {references.length > 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-gray-600" />
              {t.references}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-gray-700">
              {references.map((ref, idx) => {
                const link = ref.doi ? `https://doi.org/${ref.doi}` : ref.url;
                return (
                  <li key={idx} className="border-l-2 border-gray-200 pl-3">
                    <p className="font-medium text-gray-900">
                      {ref.authors} ({ref.year})
                    </p>
                    <p className="text-gray-700">{ref.title}</p>
                    <p className="text-xs text-gray-500">{ref.source}</p>
                    {link && (
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-purple-600 hover:underline inline-flex items-center gap-1 mt-1 break-all"
                      >
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        {ref.doi ? `doi:${ref.doi}` : link}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}