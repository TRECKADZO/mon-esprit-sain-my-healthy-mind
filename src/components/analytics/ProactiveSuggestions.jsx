import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, Lightbulb, Brain, RefreshCw, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Suggestions proactives",
    subtitle: "Stratégies personnalisées basées sur vos données",
    generateSuggestions: "Générer des suggestions",
    generating: "Génération...",
    copingStrategies: "Stratégies d'adaptation",
    preventiveMeasures: "Mesures préventives",
    whenToSeek: "Quand consulter",
    priority: "Priorité",
    high: "Haute",
    medium: "Moyenne",
    low: "Basse"
  },
  en: {
    title: "Proactive Suggestions",
    subtitle: "Personalized strategies based on your data",
    generateSuggestions: "Generate Suggestions",
    generating: "Generating...",
    copingStrategies: "Coping Strategies",
    preventiveMeasures: "Preventive Measures",
    whenToSeek: "When to Seek Help",
    priority: "Priority",
    high: "High",
    medium: "Medium",
    low: "Low"
  }
};

export default function ProactiveSuggestions({ moodEntries, treatmentPlan, language }) {
  const [suggestions, setSuggestions] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const t = translations[language];

  const generateSuggestions = async () => {
    setIsGenerating(true);

    const recentMoods = moodEntries.slice(0, 14).map(entry => ({
      date: entry.date,
      mood: entry.mood,
      intensity: entry.intensity,
      triggers: entry.triggers,
      activities: entry.activities
    }));

    const planContext = treatmentPlan ? {
      focus: treatmentPlan.primary_focus,
      completion: treatmentPlan.completion_percentage,
      baseline: treatmentPlan.wellness_baseline,
      current: treatmentPlan.current_wellness
    } : null;

    const prompt = `Based on the following mood data${planContext ? ' and treatment plan' : ''}, provide proactive coping strategies and suggestions:

Recent Mood Data:
${JSON.stringify(recentMoods, null, 2)}

${planContext ? `Treatment Plan Context:\n${JSON.stringify(planContext, null, 2)}` : ''}

Provide a JSON response with:
1. coping_strategies: Array of {strategy, description, priority ("high"|"medium"|"low"), when_to_use}
2. preventive_measures: Array of {measure, description, frequency}
3. warning_signs: Array of signs that indicate need for professional help
4. quick_wins: Array of 3 easy actions to improve mood today
5. integration_with_plan: If treatment plan exists, how to integrate these suggestions

Language: ${language === "fr" ? "French" : "English"}`;

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            coping_strategies: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  strategy: { type: "string" },
                  description: { type: "string" },
                  priority: { type: "string" },
                  when_to_use: { type: "string" }
                }
              }
            },
            preventive_measures: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  measure: { type: "string" },
                  description: { type: "string" },
                  frequency: { type: "string" }
                }
              }
            },
            warning_signs: {
              type: "array",
              items: { type: "string" }
            },
            quick_wins: {
              type: "array",
              items: { type: "string" }
            },
            integration_with_plan: { type: "string" }
          }
        }
      });

      setSuggestions(response);
    } catch (error) {
      console.error("Error generating suggestions:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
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
              onClick={generateSuggestions}
              disabled={isGenerating}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  {t.generating}
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  {t.generateSuggestions}
                </>
              )}
            </Button>
          </div>
        </CardHeader>

        {suggestions && (
          <CardContent className="space-y-6">
            {/* Quick Wins */}
            <Card className="bg-gradient-to-r from-green-50 to-emerald-50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-green-600" />
                  Actions rapides du jour
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {suggestions.quick_wins?.map((win, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-white rounded-lg shadow-sm flex items-start gap-3"
                    >
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">{win}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Coping Strategies */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  {t.copingStrategies}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {suggestions.coping_strategies?.map((strategy, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-bold text-gray-900">{strategy.strategy}</h4>
                        <Badge className={getPriorityColor(strategy.priority)}>
                          {t[strategy.priority]}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{strategy.description}</p>
                      <p className="text-xs text-gray-500 italic">
                        <strong>Quand l'utiliser:</strong> {strategy.when_to_use}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Preventive Measures */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  {t.preventiveMeasures}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {suggestions.preventive_measures?.map((measure, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-purple-50 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-bold text-gray-900">{measure.measure}</h4>
                        <Badge variant="outline">{measure.frequency}</Badge>
                      </div>
                      <p className="text-sm text-gray-600">{measure.description}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Warning Signs */}
            <Card className="border-2 border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-lg text-red-900">
                  {t.whenToSeek}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {suggestions.warning_signs?.map((sign, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-red-800">
                      <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                      {sign}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Integration with Plan */}
            {treatmentPlan && suggestions.integration_with_plan && (
              <Card className="bg-gradient-to-r from-blue-50 to-cyan-50">
                <CardHeader>
                  <CardTitle className="text-lg">Intégration avec votre plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{suggestions.integration_with_plan}</p>
                </CardContent>
              </Card>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}