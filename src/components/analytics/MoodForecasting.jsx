import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Minus, Brain, RefreshCw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from "recharts";
import { format, addDays } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Prédictions d'humeur",
    subtitle: "Prévisions basées sur vos données historiques",
    forecast: "Prévision sur 7 jours",
    confidence: "Niveau de confiance",
    trend: "Tendance",
    improving: "En amélioration",
    declining: "En déclin",
    stable: "Stable",
    generateForecast: "Générer les prédictions",
    generating: "Génération en cours...",
    aiInsights: "Insights IA",
    historical: "Historique",
    predicted: "Prévu",
    moodScore: "Score d'humeur"
  },
  en: {
    title: "Mood Forecasting",
    subtitle: "Predictions based on your historical data",
    forecast: "7-day Forecast",
    confidence: "Confidence Level",
    trend: "Trend",
    improving: "Improving",
    declining: "Declining",
    stable: "Stable",
    generateForecast: "Generate Forecast",
    generating: "Generating...",
    aiInsights: "AI Insights",
    historical: "Historical",
    predicted: "Predicted",
    moodScore: "Mood Score"
  }
};

const moodToScore = {
  joyful: 10,
  happy: 8,
  calm: 7,
  neutral: 5,
  anxious: 4,
  sad: 3,
  stressed: 2,
  angry: 1
};

export default function MoodForecasting({ moodEntries, assessments, language }) {
  const [forecast, setForecast] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const generateForecast = async () => {
    setIsGenerating(true);
    
    // Prepare historical data
    const historicalData = moodEntries.slice(0, 30).map(entry => ({
      date: entry.date,
      mood: entry.mood,
      intensity: entry.intensity,
      energy_level: entry.energy_level,
      sleep_hours: entry.sleep_hours,
      score: moodToScore[entry.mood] || 5
    }));

    const recentAssessments = assessments.slice(0, 5).map(a => ({
      date: a.date,
      type: a.assessment_type,
      score: a.total_score,
      severity: a.severity_level
    }));

    const prompt = `Based on the following mood and assessment data, predict the mood trend for the next 7 days and provide insights:

Historical Mood Data (last 30 days):
${JSON.stringify(historicalData, null, 2)}

Recent Assessment Scores:
${JSON.stringify(recentAssessments, null, 2)}

Provide a JSON response with:
1. daily_predictions: Array of 7 objects with {date, predicted_score (1-10), confidence (0-100)}
2. overall_trend: "improving" | "declining" | "stable"
3. key_insights: Array of 3-4 insights about mood patterns
4. risk_factors: Array of potential risk factors to watch for
5. recommendations: Array of 3 recommendations

Language: ${language === "fr" ? "French" : "English"}`;

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            daily_predictions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  date: { type: "string" },
                  predicted_score: { type: "number" },
                  confidence: { type: "number" }
                }
              }
            },
            overall_trend: { type: "string" },
            key_insights: {
              type: "array",
              items: { type: "string" }
            },
            risk_factors: {
              type: "array",
              items: { type: "string" }
            },
            recommendations: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setForecast(response);
    } catch (error) {
      console.error("Error generating forecast:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Prepare chart data
  const chartData = [];
  
  if (moodEntries.length > 0) {
    // Historical data (last 14 days)
    const last14Days = moodEntries.slice(0, 14).reverse();
    last14Days.forEach(entry => {
      chartData.push({
        date: format(new Date(entry.date), "dd MMM", { locale }),
        historical: moodToScore[entry.mood] || 5,
        predicted: null
      });
    });
  }

  // Add predictions if available
  if (forecast?.daily_predictions) {
    forecast.daily_predictions.forEach(pred => {
      chartData.push({
        date: format(new Date(pred.date), "dd MMM", { locale }),
        historical: null,
        predicted: pred.predicted_score
      });
    });
  }

  const getTrendIcon = (trend) => {
    switch(trend) {
      case 'improving': return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'declining': return <TrendingDown className="w-5 h-5 text-red-500" />;
      default: return <Minus className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTrendColor = (trend) => {
    switch(trend) {
      case 'improving': return 'from-green-400 to-emerald-500';
      case 'declining': return 'from-red-400 to-orange-500';
      default: return 'from-gray-400 to-gray-500';
    }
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
              onClick={generateForecast}
              disabled={isGenerating}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  {t.generating}
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  {t.generateForecast}
                </>
              )}
            </Button>
          </div>
        </CardHeader>

        {forecast && (
          <CardContent className="space-y-6">
            {/* Trend Overview */}
            <div className={`p-6 rounded-xl bg-gradient-to-r ${getTrendColor(forecast.overall_trend)} bg-opacity-10`}>
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-14 h-14 bg-gradient-to-br ${getTrendColor(forecast.overall_trend)} rounded-2xl flex items-center justify-center shadow-lg`}>
                  {getTrendIcon(forecast.overall_trend)}
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t.trend}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {t[forecast.overall_trend]}
                  </p>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-bold text-gray-900 mb-4">{t.forecast}</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="historical" 
                    stroke="#3B82F6" 
                    fill="#3B82F6" 
                    fillOpacity={0.3}
                    name={t.historical}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="predicted" 
                    stroke="#10B981" 
                    fill="#10B981" 
                    fillOpacity={0.3}
                    strokeDasharray="5 5"
                    name={t.predicted}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t.aiInsights}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {forecast.key_insights?.map((insight, idx) => (
                      <motion.li 
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-start gap-2"
                      >
                        <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-gray-700">{insight}</span>
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recommandations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {forecast.recommendations?.map((rec, idx) => (
                      <motion.li 
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-start gap-2"
                      >
                        <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-gray-700">{rec}</span>
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}