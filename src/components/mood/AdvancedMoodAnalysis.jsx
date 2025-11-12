import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain,
  TrendingUp,
  TrendingDown,
  Activity,
  Calendar,
  Sparkles,
  Target,
  AlertCircle,
  Sun,
  Moon,
  Zap,
  Heart,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { format, subDays, subMonths, differenceInDays } from "date-fns";

const translations = {
  fr: {
    title: "Analyse Avancée",
    subtitle: "Insights personnalisés sur votre bien-être",
    analyzing: "Analyse en cours...",
    period3m: "3 mois",
    period6m: "6 mois",
    period12m: "12 mois",
    patterns: "Patterns Détectés",
    trends: "Tendances",
    correlations: "Corrélations",
    recommendations: "Recommandations",
    noData: "Données insuffisantes",
    needMore: "Ajoutez plus d'entrées d'humeur pour des analyses détaillées",
    improving: "En amélioration",
    stable: "Stable",
    declining: "En déclin",
    variable: "Variable",
    confidence: "Confiance",
    impact: "Impact",
    frequency: "Fréquence",
    positiveActivities: "Activités Bénéfiques",
    triggers: "Déclencheurs Identifiés",
    timeOfDay: "Meilleur moment de la journée",
    seasonal: "Tendances saisonnières",
    weekly: "Patterns hebdomadaires"
  },
  en: {
    title: "Advanced Analysis",
    subtitle: "Personalized insights on your wellbeing",
    analyzing: "Analyzing...",
    period3m: "3 months",
    period6m: "6 months",
    period12m: "12 months",
    patterns: "Detected Patterns",
    trends: "Trends",
    correlations: "Correlations",
    recommendations: "Recommendations",
    noData: "Insufficient data",
    needMore: "Add more mood entries for detailed analysis",
    improving: "Improving",
    stable: "Stable",
    declining: "Declining",
    variable: "Variable",
    confidence: "Confidence",
    impact: "Impact",
    frequency: "Frequency",
    positiveActivities: "Beneficial Activities",
    triggers: "Identified Triggers",
    timeOfDay: "Best time of day",
    seasonal: "Seasonal trends",
    weekly: "Weekly patterns"
  }
};

const trendIcons = {
  improving: TrendingUp,
  stable: Activity,
  declining: TrendingDown,
  variable: Zap
};

const trendColors = {
  improving: "text-green-500 bg-green-100",
  stable: "text-blue-500 bg-blue-100",
  declining: "text-red-500 bg-red-100",
  variable: "text-orange-500 bg-orange-100"
};

export default function AdvancedMoodAnalysis({ language = "fr", userEmail }) {
  const [selectedPeriod, setSelectedPeriod] = useState(90); // days
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const t = translations[language];

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries', userEmail],
    queryFn: () => base44.entities.MoodEntry.list('-date', 365),
    enabled: !!userEmail,
    initialData: [],
  });

  const { data: patterns } = useQuery({
    queryKey: ['moodPatterns', userEmail, selectedPeriod],
    queryFn: () => base44.entities.MoodPattern.filter({ user_email: userEmail }),
    enabled: !!userEmail,
    initialData: [],
  });

  const analyzePatternsMutation = useMutation({
    mutationFn: async () => {
      setIsAnalyzing(true);
      
      const startDate = subDays(new Date(), selectedPeriod);
      const relevantEntries = moodEntries.filter(
        entry => new Date(entry.date) >= startDate
      );

      if (relevantEntries.length < 10) {
        throw new Error("Insufficient data");
      }

      // Prepare data for AI analysis
      const analysisPrompt = `Analyse approfondie des données d'humeur sur ${selectedPeriod} jours:

DONNÉES D'HUMEUR (${relevantEntries.length} entrées):
${JSON.stringify(relevantEntries.map(e => ({
  date: e.date,
  mood: e.mood,
  intensity: e.intensity,
  activities: e.activities,
  triggers: e.triggers,
  sleep_hours: e.sleep_hours,
  energy_level: e.energy_level
})), null, 2)}

ANALYSE DEMANDÉE:
1. Identifier les patterns temporels (quotidiens, hebdomadaires, mensuels)
2. Détecter les corrélations activités/humeur
3. Identifier les déclencheurs récurrents et leur impact
4. Analyser les tendances d'amélioration ou de déclin
5. Détecter les facteurs protecteurs
6. Fournir des recommandations personnalisées

Format de réponse JSON STRICT:
{
  "trend": "improving|stable|declining|variable",
  "confidence_score": 0.0-1.0,
  "key_insights": ["insight1", "insight2", ...],
  "triggers": [
    {
      "name": "stress travail",
      "frequency": 15,
      "impact_score": 0.8
    }
  ],
  "positive_correlations": [
    {
      "activity": "méditation",
      "correlation_score": 0.75,
      "improvement_percentage": 30
    }
  ],
  "recommendations": ["recommendation1", ...],
  "patterns": {
    "daily_cycle": "Description du cycle quotidien",
    "weekly_pattern": "Pattern hebdomadaire identifié",
    "best_time": "Meilleur moment de la journée"
  }
}`;

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: analysisPrompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            trend: { type: "string" },
            confidence_score: { type: "number" },
            key_insights: { type: "array", items: { type: "string" } },
            triggers: { type: "array" },
            positive_correlations: { type: "array" },
            recommendations: { type: "array", items: { type: "string" } },
            patterns: { type: "object" }
          }
        }
      });

      // Save pattern analysis
      const pattern = await base44.entities.MoodPattern.create({
        user_email: userEmail,
        pattern_type: "comprehensive",
        period_analyzed: {
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(new Date(), 'yyyy-MM-dd'),
          duration_days: selectedPeriod
        },
        pattern_data: aiResponse.patterns || {},
        confidence_score: aiResponse.confidence_score || 0,
        key_insights: aiResponse.key_insights || [],
        triggers: aiResponse.triggers || [],
        positive_correlations: aiResponse.positive_correlations || [],
        recommendations: aiResponse.recommendations || [],
        trend: aiResponse.trend || "stable",
        next_analysis_date: format(subDays(new Date(), -30), 'yyyy-MM-dd')
      });

      return pattern;
    },
    onSuccess: () => {
      setIsAnalyzing(false);
    },
    onError: (error) => {
      console.error("Analysis error:", error);
      setIsAnalyzing(false);
    }
  });

  const latestPattern = patterns.length > 0 
    ? patterns.sort((a, b) => new Date(b.created_date) - new Date(a.created_date))[0]
    : null;

  const TrendIcon = latestPattern ? trendIcons[latestPattern.trend] : Activity;

  if (moodEntries.length < 10) {
    return (
      <Card className="border-none shadow-xl">
        <CardContent className="p-12 text-center">
          <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">{t.noData}</h3>
          <p className="text-gray-600">{t.needMore}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={selectedPeriod === 90 ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedPeriod(90)}
          >
            {t.period3m}
          </Button>
          <Button
            variant={selectedPeriod === 180 ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedPeriod(180)}
          >
            {t.period6m}
          </Button>
          <Button
            variant={selectedPeriod === 365 ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedPeriod(365)}
          >
            {t.period12m}
          </Button>
        </div>
      </div>

      {/* Analysis Trigger */}
      <Card className="border-none shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Analyse IA Approfondie</h3>
                <p className="text-sm text-gray-600">
                  {moodEntries.filter(e => new Date(e.date) >= subDays(new Date(), selectedPeriod)).length} entrées analysées
                </p>
              </div>
            </div>
            <Button
              onClick={() => analyzePatternsMutation.mutate()}
              disabled={isAnalyzing || analyzePatternsMutation.isPending}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            >
              {isAnalyzing || analyzePatternsMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.analyzing}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyser
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {latestPattern && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="patterns">{t.patterns}</TabsTrigger>
            <TabsTrigger value="correlations">{t.correlations}</TabsTrigger>
            <TabsTrigger value="recommendations">{t.recommendations}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Trend Card */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendIcon className="w-5 h-5" />
                  {t.trends}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${trendColors[latestPattern.trend]}`}>
                    <TrendIcon className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 capitalize">
                      {t[latestPattern.trend]}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-gray-600">{t.confidence}:</span>
                      <Badge variant="outline">
                        {Math.round(latestPattern.confidence_score * 100)}%
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {latestPattern.key_insights?.map((insight, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg"
                    >
                      <Sparkles className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">{insight}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <Sun className="w-8 h-8 text-orange-500" />
                    <div>
                      <p className="text-sm text-gray-600">Meilleur moment</p>
                      <p className="font-bold text-gray-900">
                        {latestPattern.pattern_data?.best_time || "Matin"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-8 h-8 text-purple-500" />
                    <div>
                      <p className="text-sm text-gray-600">Période analysée</p>
                      <p className="font-bold text-gray-900">
                        {latestPattern.period_analyzed?.duration_days} jours
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <Target className="w-8 h-8 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-600">Facteurs positifs</p>
                      <p className="font-bold text-gray-900">
                        {latestPattern.positive_correlations?.length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="patterns">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>{t.patterns}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {latestPattern.pattern_data && Object.entries(latestPattern.pattern_data).map(([key, value]) => (
                  <div key={key} className="p-4 bg-gray-50 rounded-xl">
                    <h4 className="font-bold text-gray-900 mb-2 capitalize">
                      {key.replace('_', ' ')}
                    </h4>
                    <p className="text-gray-700">{value}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="correlations" className="space-y-6">
            {/* Positive Activities */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-green-500" />
                  {t.positiveActivities}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {latestPattern.positive_correlations?.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-center justify-between p-4 bg-green-50 rounded-xl"
                    >
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{item.activity}</h4>
                        <p className="text-sm text-gray-600">
                          Amélioration: +{item.improvement_percentage}%
                        </p>
                      </div>
                      <Badge className="bg-green-500 text-white">
                        Score: {Math.round(item.correlation_score * 100)}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Triggers */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  {t.triggers}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {latestPattern.triggers?.map((trigger, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-center justify-between p-4 bg-red-50 rounded-xl"
                    >
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{trigger.name}</h4>
                        <p className="text-sm text-gray-600">
                          {t.frequency}: {trigger.frequency}x
                        </p>
                      </div>
                      <Badge variant="destructive">
                        {t.impact}: {Math.round(trigger.impact_score * 100)}%
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-500" />
                  {t.recommendations}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {latestPattern.recommendations?.map((rec, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-l-4 border-purple-500"
                    >
                      <div className="flex items-start gap-3">
                        <Sparkles className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-800">{rec}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}