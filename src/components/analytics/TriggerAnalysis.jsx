import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, AlertTriangle, Activity, Brain, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Analyse des déclencheurs",
    subtitle: "Identifiez ce qui influence votre humeur",
    analyzeTriggers: "Analyser les déclencheurs",
    analyzing: "Analyse en cours...",
    commonTriggers: "Déclencheurs fréquents",
    protectiveFactors: "Facteurs protecteurs",
    correlations: "Corrélations détectées",
    activityImpact: "Impact des activités",
    positive: "Positif",
    negative: "Négatif",
    neutral: "Neutre"
  },
  en: {
    title: "Trigger Analysis",
    subtitle: "Identify what influences your mood",
    analyzeTriggers: "Analyze Triggers",
    analyzing: "Analyzing...",
    commonTriggers: "Common Triggers",
    protectiveFactors: "Protective Factors",
    correlations: "Detected Correlations",
    activityImpact: "Activity Impact",
    positive: "Positive",
    negative: "Negative",
    neutral: "Neutral"
  }
};

export default function TriggerAnalysis({ moodEntries, language }) {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const t = translations[language];

  const analyzeTriggers = async () => {
    setIsAnalyzing(true);

    // Prepare data
    const moodData = moodEntries.map(entry => ({
      date: entry.date,
      mood: entry.mood,
      intensity: entry.intensity,
      activities: entry.activities || [],
      triggers: entry.triggers || [],
      sleep_hours: entry.sleep_hours,
      energy_level: entry.energy_level
    }));

    const prompt = `Analyze the following mood journal data to identify triggers and protective factors:

${JSON.stringify(moodData, null, 2)}

Provide a JSON response with:
1. common_triggers: Array of {trigger, frequency, impact_score (-10 to 0)}
2. protective_factors: Array of {factor, frequency, impact_score (0 to 10)}
3. activity_correlations: Array of {activity, mood_impact, description}
4. sleep_correlation: {average_hours_good_mood, average_hours_bad_mood, insight}
5. key_insights: Array of 3-4 insights about triggers and patterns

Language: ${language === "fr" ? "French" : "English"}`;

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            common_triggers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  trigger: { type: "string" },
                  frequency: { type: "number" },
                  impact_score: { type: "number" }
                }
              }
            },
            protective_factors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  factor: { type: "string" },
                  frequency: { type: "number" },
                  impact_score: { type: "number" }
                }
              }
            },
            activity_correlations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  activity: { type: "string" },
                  mood_impact: { type: "string" },
                  description: { type: "string" }
                }
              }
            },
            sleep_correlation: {
              type: "object",
              properties: {
                average_hours_good_mood: { type: "number" },
                average_hours_bad_mood: { type: "number" },
                insight: { type: "string" }
              }
            },
            key_insights: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setAnalysis(response);
    } catch (error) {
      console.error("Error analyzing triggers:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getImpactColor = (impact) => {
    if (impact === 'positive') return 'bg-green-100 text-green-800';
    if (impact === 'negative') return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                {t.title}
              </CardTitle>
              <p className="text-gray-600">{t.subtitle}</p>
            </div>
            <Button
              onClick={analyzeTriggers}
              disabled={isAnalyzing}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:opacity-90 text-white"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  {t.analyzing}
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  {t.analyzeTriggers}
                </>
              )}
            </Button>
          </div>
        </CardHeader>

        {analysis && (
          <CardContent className="space-y-6">
            {/* Triggers and Protective Factors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-2 border-red-100">
                <CardHeader className="bg-red-50">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    {t.commonTriggers}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {analysis.common_triggers?.map((trigger, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center justify-between p-3 bg-red-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{trigger.trigger}</p>
                          <p className="text-xs text-gray-600">Fréquence: {trigger.frequency}x</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-red-600">{trigger.impact_score}</p>
                          <p className="text-xs text-gray-500">impact</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-green-100">
                <CardHeader className="bg-green-50">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="w-5 h-5 text-green-600" />
                    {t.protectiveFactors}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {analysis.protective_factors?.map((factor, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center justify-between p-3 bg-green-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{factor.factor}</p>
                          <p className="text-xs text-gray-600">Fréquence: {factor.frequency}x</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-green-600">+{factor.impact_score}</p>
                          <p className="text-xs text-gray-500">bénéfice</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Activity Correlations */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-600" />
                  {t.activityImpact}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.activity_correlations?.map((activity, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-gray-900">{activity.activity}</p>
                        <Badge className={getImpactColor(activity.mood_impact)}>
                          {t[activity.mood_impact]}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{activity.description}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Insights */}
            <Card className="bg-gradient-to-r from-purple-50 to-pink-50">
              <CardHeader>
                <CardTitle className="text-lg">Insights clés</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {analysis.key_insights?.map((insight, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <Brain className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{insight}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </CardContent>
        )}
      </Card>
    </div>
  );
}