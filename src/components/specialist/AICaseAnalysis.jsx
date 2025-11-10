import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Brain, Lightbulb, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Analyse de Cas IA",
    subtitle: "Obtenez des insights cross-spécialités",
    inputLabel: "Notes de cas complexes",
    inputPlaceholder: "Collez ici les notes de cas, observations, ou questions spécifiques...",
    analyze: "Analyser",
    analyzing: "Analyse en cours...",
    summary: "Résumé",
    keyInsights: "Insights clés",
    crossSpecialty: "Insights cross-spécialités",
    recommendations: "Recommandations",
    riskFactors: "Facteurs de risque"
  },
  en: {
    title: "AI Case Analysis",
    subtitle: "Get cross-specialty insights",
    inputLabel: "Complex case notes",
    inputPlaceholder: "Paste case notes, observations, or specific questions here...",
    analyze: "Analyze",
    analyzing: "Analyzing...",
    summary: "Summary",
    keyInsights: "Key insights",
    crossSpecialty: "Cross-specialty insights",
    recommendations: "Recommendations",
    riskFactors: "Risk factors"
  }
};

export default function AICaseAnalysis({ specialistEmail, language }) {
  const [caseNotes, setCaseNotes] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const t = translations[language];

  const analyzeMutation = useMutation({
    mutationFn: async (notes) => {
      const prompt = `Tu es un assistant d'analyse de cas cliniques avec expertise multi-spécialités (psychologie, psychiatrie, thérapie).

NOTES DE CAS:
${notes}

GÉNÈRE une analyse complète en JSON avec:
1. summary: Résumé du cas (3-4 phrases)
2. key_insights: Insights cliniques principaux (array de 3-4 points)
3. cross_specialty_insights: Perspectives de différentes spécialités (array d'objets avec specialty et insight)
4. recommendations: Recommandations thérapeutiques (array de 3-4 points)
5. risk_factors: Facteurs de risque identifiés (array de strings)

Sois professionnel, basé sur les meilleures pratiques, et considère différentes approches thérapeutiques.

Format JSON exact:
{
  "summary": "...",
  "key_insights": ["insight1", "insight2", ...],
  "cross_specialty_insights": [
    {"specialty": "Psychiatrie", "insight": "..."},
    {"specialty": "TCC", "insight": "..."}
  ],
  "recommendations": ["rec1", "rec2", ...],
  "risk_factors": ["risk1", "risk2", ...]
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            key_insights: { type: "array", items: { type: "string" } },
            cross_specialty_insights: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  specialty: { type: "string" },
                  insight: { type: "string" }
                }
              }
            },
            recommendations: { type: "array", items: { type: "string" } },
            risk_factors: { type: "array", items: { type: "string" } }
          }
        }
      });

      return response;
    },
    onSuccess: (data) => {
      setAnalysis(data);
    },
  });

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-xl">{t.title}</CardTitle>
            <p className="text-sm text-gray-600">{t.subtitle}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {!analysis && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.inputLabel}</label>
              <Textarea
                value={caseNotes}
                onChange={(e) => setCaseNotes(e.target.value)}
                placeholder={t.inputPlaceholder}
                className="min-h-[200px]"
              />
            </div>
            <Button
              onClick={() => analyzeMutation.mutate(caseNotes)}
              disabled={!caseNotes.trim() || analyzeMutation.isPending}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white"
            >
              {analyzeMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.analyzing}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t.analyze}
                </>
              )}
            </Button>
          </>
        )}

        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => { setAnalysis(null); setCaseNotes(""); }}>
                  Nouvelle analyse
                </Button>
              </div>

              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-blue-600" />
                  {t.summary}
                </h4>
                <p className="text-gray-700">{analysis.summary}</p>
              </div>

              <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-purple-600" />
                  {t.keyInsights}
                </h4>
                <ul className="space-y-2">
                  {analysis.key_insights.map((insight, index) => (
                    <li key={index} className="text-gray-700 flex items-start gap-2">
                      <span className="text-purple-600 mt-1">•</span>
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-green-600" />
                  {t.crossSpecialty}
                </h4>
                <div className="space-y-3">
                  {analysis.cross_specialty_insights.map((item, index) => (
                    <div key={index} className="bg-white p-3 rounded-lg">
                      <Badge className="bg-green-500 text-white mb-2">{item.specialty}</Badge>
                      <p className="text-sm text-gray-700">{item.insight}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-cyan-50 rounded-xl border border-cyan-200">
                <h4 className="font-bold text-gray-900 mb-2">{t.recommendations}</h4>
                <ul className="space-y-2">
                  {analysis.recommendations.map((rec, index) => (
                    <li key={index} className="text-gray-700 flex items-start gap-2">
                      <span className="text-cyan-600 mt-1">→</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {analysis.risk_factors.length > 0 && (
                <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                  <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    {t.riskFactors}
                  </h4>
                  <ul className="space-y-2">
                    {analysis.risk_factors.map((risk, index) => (
                      <li key={index} className="text-gray-700 flex items-start gap-2">
                        <span className="text-red-600 mt-1">⚠</span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}