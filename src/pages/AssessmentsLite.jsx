import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LiteCard, LiteButton, LiteBadge, LiteListItem, LiteSkeleton, LiteEmpty, LiteSection } from "../components/lite/LiteComponents";
import { useCachedData } from "../components/lite/LiteCache";
import { format } from "date-fns";

const translations = {
  fr: {
    title: "Évaluations",
    quick: "Tests rapides",
    complete: "Tests complets",
    history: "Historique",
    start: "Commencer",
    back: "Retour",
    noHistory: "Aucune évaluation",
    tests: {
      "PHQ-2": { name: "Dépression (rapide)", time: "30s" },
      "GAD-7": { name: "Anxiété", time: "2min" },
      "WHO-5": { name: "Bien-être", time: "1min" },
      "PHQ-9": { name: "Dépression", time: "4min" },
      "K10": { name: "Détresse", time: "3min" },
      "PSS-10": { name: "Stress", time: "3min" }
    }
  },
  en: {
    title: "Assessments",
    quick: "Quick tests",
    complete: "Complete tests",
    history: "History",
    start: "Start",
    back: "Back",
    noHistory: "No assessments",
    tests: {
      "PHQ-2": { name: "Depression (quick)", time: "30s" },
      "GAD-7": { name: "Anxiety", time: "2min" },
      "WHO-5": { name: "Well-being", time: "1min" },
      "PHQ-9": { name: "Depression", time: "4min" },
      "K10": { name: "Distress", time: "3min" },
      "PSS-10": { name: "Stress", time: "3min" }
    }
  }
};

const quickTests = ["PHQ-2", "WHO-5", "GAD-7"];
const completeTests = ["PHQ-9", "K10", "PSS-10"];

export default function AssessmentsLite() {
  const [language, setLanguage] = useState("fr");
  const t = translations[language];

  useEffect(() => {
    base44.entities.UserSettings.list().then(s => {
      if (s?.[0]?.language) setLanguage(s[0].language);
    }).catch(() => {});
  }, []);

  const { data: assessments, loading } = useCachedData(
    'assessments_history',
    () => base44.entities.WellnessAssessment.list('-date', 10),
    []
  );

  const severityColor = (level) => {
    if (level === 'minimal') return 'green';
    if (level === 'mild') return 'yellow';
    if (level === 'moderate') return 'yellow';
    return 'red';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24 safe-bottom">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link to={createPageUrl("DashboardLite")} className="text-gray-500">←</Link>
        <h1 className="text-lg font-bold text-gray-900">{t.title}</h1>
      </div>

      {/* Quick Tests */}
      <LiteSection title={t.quick}>
        <div className="space-y-2">
          {quickTests.map(testId => (
            <Link key={testId} to={`${createPageUrl("Assessments")}?test=${testId}`}>
              <LiteCard className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{t.tests[testId]?.name || testId}</div>
                  <div className="text-xs text-gray-500">{t.tests[testId]?.time}</div>
                </div>
                <LiteButton variant="primary" className="text-xs px-3 py-1">
                  {t.start}
                </LiteButton>
              </LiteCard>
            </Link>
          ))}
        </div>
      </LiteSection>

      {/* Complete Tests */}
      <LiteSection title={t.complete}>
        <div className="space-y-2">
          {completeTests.map(testId => (
            <Link key={testId} to={`${createPageUrl("Assessments")}?test=${testId}`}>
              <LiteCard className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{t.tests[testId]?.name || testId}</div>
                  <div className="text-xs text-gray-500">{t.tests[testId]?.time}</div>
                </div>
                <LiteButton variant="secondary" className="text-xs px-3 py-1">
                  {t.start}
                </LiteButton>
              </LiteCard>
            </Link>
          ))}
        </div>
      </LiteSection>

      {/* History */}
      <LiteSection title={t.history}>
        <LiteCard>
          {loading ? (
            <LiteSkeleton lines={4} />
          ) : assessments?.length ? (
            <div>
              {assessments.slice(0, 5).map(a => (
                <LiteListItem
                  key={a.id}
                  title={a.assessment_type}
                  subtitle={format(new Date(a.date), 'dd/MM/yy')}
                  value={
                    <div className="text-right">
                      <div className="font-bold">{a.total_score}</div>
                      <LiteBadge color={severityColor(a.severity_level)}>
                        {a.severity_level}
                      </LiteBadge>
                    </div>
                  }
                />
              ))}
            </div>
          ) : (
            <LiteEmpty message={t.noHistory} />
          )}
        </LiteCard>
      </LiteSection>
    </div>
  );
}