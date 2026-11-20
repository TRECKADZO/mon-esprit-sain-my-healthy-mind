import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const translations = {
  fr: {
    title: "Historique",
    noHistory: "Aucune évaluation",
    types: {
      "PHQ-9": "PHQ-9",
      "PHQ-2": "PHQ-2",
      "GAD-7": "GAD-7",
      "DASS": "DASS",
      "PCL-5": "PCL-5",
      "WHO-5": "WHO-5",
      "K10": "K10",
      "COPSOQ": "COPSOQ",
      "AUDIT": "AUDIT"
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
    title: "History",
    noHistory: "No assessments",
    types: {
      "PHQ-9": "PHQ-9",
      "PHQ-2": "PHQ-2",
      "GAD-7": "GAD-7",
      "DASS": "DASS",
      "PCL-5": "PCL-5",
      "WHO-5": "WHO-5",
      "K10": "K10",
      "COPSOQ": "COPSOQ",
      "AUDIT": "AUDIT"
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

export default function AssessmentHistory({ assessments, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const getTrend = (currentIndex) => {
    if (currentIndex >= assessments.length - 1) return null;
    
    const current = assessments[currentIndex];
    const previous = assessments[currentIndex + 1];
    
    if (current.assessment_type !== previous.assessment_type) return null;
    
    if (current.total_score < previous.total_score) return "down";
    if (current.total_score > previous.total_score) return "up";
    return "stable";
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900">{t.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {assessments.length > 0 ? (
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {assessments.map((assessment, index) => {
              const trend = getTrend(index);
              
              return (
                <div 
                  key={assessment.id}
                  className="p-4 rounded-xl border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {t.types[assessment.assessment_type] || assessment.assessment_type}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {format(new Date(assessment.date), "d MMM yyyy", { locale })}
                      </p>
                    </div>
                    {trend && (
                      <div className={`p-1 rounded ${
                        trend === "down" ? "bg-green-100" : 
                        trend === "up" ? "bg-red-100" : "bg-gray-100"
                      }`}>
                        {trend === "down" ? <TrendingDown className="w-4 h-4 text-green-600" /> :
                         trend === "up" ? <TrendingUp className="w-4 h-4 text-red-600" /> :
                         <Minus className="w-4 h-4 text-gray-600" />}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-2xl font-bold text-gray-900">
                      {assessment.total_score}
                    </span>
                    <Badge className={severityColors[assessment.severity_level] || "bg-gray-100 text-gray-700"}>
                      {t.severity[assessment.severity_level] || assessment.severity_level}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-400 py-8">{t.noHistory}</p>
        )}
      </CardContent>
    </Card>
  );
}