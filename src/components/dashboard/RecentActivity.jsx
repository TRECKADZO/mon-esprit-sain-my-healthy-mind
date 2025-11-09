import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { ClipboardCheck, Calendar } from "lucide-react";

const translations = {
  fr: { 
    title: "Activité récente",
    noActivity: "Aucune activité récente",
    assessmentType: {
      "PHQ-9": "Test de dépression",
      "GAD-7": "Test d'anxiété",
      "PSS": "Test de stress"
    },
    severity: {
      minimal: "Minimal",
      mild: "Léger",
      moderate: "Modéré",
      moderately_severe: "Assez sévère",
      severe: "Sévère"
    }
  },
  en: { 
    title: "Recent Activity",
    noActivity: "No recent activity",
    assessmentType: {
      "PHQ-9": "Depression Test",
      "GAD-7": "Anxiety Test",
      "PSS": "Stress Test"
    },
    severity: {
      minimal: "Minimal",
      mild: "Mild",
      moderate: "Moderate",
      moderately_severe: "Moderately Severe",
      severe: "Severe"
    }
  }
};

const severityColors = {
  minimal: "bg-green-100 text-green-800",
  mild: "bg-blue-100 text-blue-800",
  moderate: "bg-yellow-100 text-yellow-800",
  moderately_severe: "bg-orange-100 text-orange-800",
  severe: "bg-red-100 text-red-800"
};

export default function RecentActivity({ assessments, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900">{t.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {assessments.length > 0 ? (
          <div className="space-y-3">
            {assessments.slice(0, 3).map((assessment) => (
              <div 
                key={assessment.id}
                className="p-4 rounded-xl border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-blue-500" />
                    <span className="font-semibold text-gray-900">
                      {t.assessmentType[assessment.assessment_type]}
                    </span>
                  </div>
                  <Badge className={severityColors[assessment.severity_level]}>
                    {t.severity[assessment.severity_level]}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(assessment.date), "d MMMM yyyy", { locale })}
                </div>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-gray-900">{assessment.total_score}</span>
                  <span className="text-sm text-gray-500 ml-1">/ 27</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            {t.noActivity}
          </div>
        )}
      </CardContent>
    </Card>
  );
}