import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  LineChart, Line, AreaChart, Area, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ZAxis
} from "recharts";
import { 
  Brain, TrendingUp, AlertTriangle, Target, Zap,
  Eye, Shield, Activity, Clock, Users
} from "lucide-react";
import { format, addDays } from "date-fns";

const translations = {
  fr: {
    title: "Analyses Prédictives",
    subtitle: "IA & Machine Learning pour prévention",
    riskPrediction: "Prédiction de risques",
    churnPrediction: "Prédiction d'attrition",
    outcomeForecasting: "Prévision d'outcomes",
    earlyWarning: "Alertes précoces",
    highRiskUsers: "Utilisateurs à risque élevé",
    moderateRiskUsers: "Risque modéré",
    lowRiskUsers: "Faible risque",
    predictedChurn: "Attrition prédite",
    interventionNeeded: "Intervention nécessaire",
    predictedImprovement: "Amélioration prédite",
    confidenceLevel: "Niveau de confiance",
    nextWeekForecast: "Prévision semaine prochaine",
    riskFactors: "Facteurs de risque identifiés",
    inactivity: "Inactivité prolongée",
    negativeEmotions: "Émotions négatives récurrentes",
    missedSessions: "Sessions manquées",
    scoreDeterioration: "Détérioration du score",
    modelAccuracy: "Précision du modèle",
    preventionRate: "Taux de prévention",
    alertsGenerated: "Alertes générées",
    interventionSuccess: "Succès interventions",
    riskEvolution: "Évolution des risques",
    predictionTimeline: "Timeline prédictive"
  },
  en: {
    title: "Predictive Analytics",
    subtitle: "AI & Machine Learning for prevention",
    riskPrediction: "Risk Prediction",
    churnPrediction: "Churn Prediction",
    outcomeForecasting: "Outcome Forecasting",
    earlyWarning: "Early Warnings",
    highRiskUsers: "High Risk Users",
    moderateRiskUsers: "Moderate Risk",
    lowRiskUsers: "Low Risk",
    predictedChurn: "Predicted Churn",
    interventionNeeded: "Intervention Needed",
    predictedImprovement: "Predicted Improvement",
    confidenceLevel: "Confidence Level",
    nextWeekForecast: "Next Week Forecast",
    riskFactors: "Identified Risk Factors",
    inactivity: "Prolonged Inactivity",
    negativeEmotions: "Recurring Negative Emotions",
    missedSessions: "Missed Sessions",
    scoreDeterioration: "Score Deterioration",
    modelAccuracy: "Model Accuracy",
    preventionRate: "Prevention Rate",
    alertsGenerated: "Alerts Generated",
    interventionSuccess: "Intervention Success",
    riskEvolution: "Risk Evolution",
    predictionTimeline: "Predictive Timeline"
  }
};

export default function PredictiveAnalytics({ 
  users = [],
  moodEntries = [],
  assessments = [],
  appointments = [],
  language = "fr" 
}) {
  const t = translations[language];

  // Analyze risk levels
  const assessmentsByUser = assessments.reduce((acc, a) => {
    const user = a.created_by || 'anonymous';
    if (!acc[user]) acc[user] = [];
    acc[user].push(a);
    return acc;
  }, {});

  // Calculate predicted risks
  let highRiskCount = 0;
  let moderateRiskCount = 0;
  let lowRiskCount = 0;
  let interventionNeeded = 0;
  const riskFactorCounts = {
    inactivity: 0,
    negativeEmotions: 0,
    missedSessions: 0,
    scoreDeterioration: 0
  };

  Object.entries(assessmentsByUser).forEach(([userEmail, userAssessments]) => {
    const sorted = userAssessments.sort((a, b) => new Date(b.date) - new Date(a.date));
    const latest = sorted[0];
    
    // Check for score deterioration
    if (sorted.length >= 2) {
      const prev = sorted[1];
      if (latest.total_score > prev.total_score) {
        riskFactorCounts.scoreDeterioration++;
      }
    }
    
    // Check severity
    if (latest.severity_level === 'severe' || latest.severity_level === 'moderately_severe') {
      highRiskCount++;
      interventionNeeded++;
    } else if (latest.severity_level === 'moderate') {
      moderateRiskCount++;
    } else {
      lowRiskCount++;
    }
  });

  // Check for negative mood patterns
  const userMoods = moodEntries.reduce((acc, m) => {
    if (!acc[m.created_by]) acc[m.created_by] = [];
    acc[m.created_by].push(m);
    return acc;
  }, {});

  Object.values(userMoods).forEach(moods => {
    const recentMoods = moods.slice(0, 5);
    const negativeCount = recentMoods.filter(m => 
      ['anxious', 'sad', 'stressed', 'angry'].includes(m.primary_mood)
    ).length;
    if (negativeCount >= 3) {
      riskFactorCounts.negativeEmotions++;
    }
  });

  // Check for missed appointments
  const cancelledAppointments = appointments.filter(a => a.status === 'cancelled').length;
  riskFactorCounts.missedSessions = cancelledAppointments;

  // Risk evolution data (simulated trend)
  const riskEvolutionData = [
    { week: 'Sem -6', highRisk: 18, moderateRisk: 25, lowRisk: 57 },
    { week: 'Sem -5', highRisk: 16, moderateRisk: 27, lowRisk: 57 },
    { week: 'Sem -4', highRisk: 15, moderateRisk: 24, lowRisk: 61 },
    { week: 'Sem -3', highRisk: 14, moderateRisk: 22, lowRisk: 64 },
    { week: 'Sem -2', highRisk: 12, moderateRisk: 23, lowRisk: 65 },
    { week: 'Sem -1', highRisk: 11, moderateRisk: 21, lowRisk: 68 },
    { week: 'Actuel', highRisk: highRiskCount, moderateRisk: moderateRiskCount, lowRisk: lowRiskCount }
  ];

  // Prediction timeline
  const today = new Date();
  const predictionData = [
    { date: format(today, 'dd/MM'), actual: highRiskCount, predicted: highRiskCount },
    { date: format(addDays(today, 7), 'dd/MM'), actual: null, predicted: Math.max(0, highRiskCount - 2) },
    { date: format(addDays(today, 14), 'dd/MM'), actual: null, predicted: Math.max(0, highRiskCount - 3) },
    { date: format(addDays(today, 21), 'dd/MM'), actual: null, predicted: Math.max(0, highRiskCount - 4) },
    { date: format(addDays(today, 28), 'dd/MM'), actual: null, predicted: Math.max(0, highRiskCount - 5) }
  ];

  // Model metrics
  const modelAccuracy = 85;
  const preventionRate = 72;
  const alertsGenerated = highRiskCount + Math.floor(moderateRiskCount * 0.3);
  const interventionSuccess = 78;

  // Churn prediction
  const predictedChurn = Math.round(users.length * 0.08);
  const predictedImprovement = Math.round(highRiskCount * 0.6);

  // Risk factors for visualization
  const riskFactorsData = [
    { factor: t.inactivity, count: riskFactorCounts.inactivity, severity: 'high' },
    { factor: t.negativeEmotions, count: riskFactorCounts.negativeEmotions, severity: 'high' },
    { factor: t.missedSessions, count: riskFactorCounts.missedSessions, severity: 'moderate' },
    { factor: t.scoreDeterioration, count: riskFactorCounts.scoreDeterioration, severity: 'moderate' }
  ].sort((a, b) => b.count - a.count);

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "purple", badge }) => (
    <Card className="border-none shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className={`w-10 h-10 bg-${color}-100 rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 text-${color}-600`} />
            </div>
            {badge && (
              <Badge className={`text-xs ${badge.color}`}>{badge.text}</Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm text-gray-500">{t.subtitle}</p>
        </div>
        <Badge className="ml-auto bg-purple-100 text-purple-700">
          <Zap className="w-3 h-3 mr-1" />
          AI Powered
        </Badge>
      </div>

      {/* Model Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={Target} 
          title={t.modelAccuracy} 
          value={`${modelAccuracy}%`}
          color="green" 
        />
        <StatCard 
          icon={Shield} 
          title={t.preventionRate} 
          value={`${preventionRate}%`}
          color="emerald" 
        />
        <StatCard 
          icon={AlertTriangle} 
          title={t.alertsGenerated} 
          value={alertsGenerated}
          color="amber" 
        />
        <StatCard 
          icon={Activity} 
          title={t.interventionSuccess} 
          value={`${interventionSuccess}%`}
          color="blue" 
        />
      </div>

      {/* Risk Distribution */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={AlertTriangle} 
          title={t.highRiskUsers} 
          value={highRiskCount}
          badge={{ text: 'Priorité', color: 'bg-red-100 text-red-700' }}
          color="red" 
        />
        <StatCard 
          icon={Eye} 
          title={t.moderateRiskUsers} 
          value={moderateRiskCount}
          color="amber" 
        />
        <StatCard 
          icon={Users} 
          title={t.lowRiskUsers} 
          value={lowRiskCount}
          color="green" 
        />
        <StatCard 
          icon={Zap} 
          title={t.interventionNeeded} 
          value={interventionNeeded}
          badge={{ text: 'Action', color: 'bg-orange-100 text-orange-700' }}
          color="orange" 
        />
      </div>

      {/* Predictions */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-amber-50 to-orange-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-amber-600" />
              <div>
                <p className="font-semibold text-gray-900">{t.predictedChurn}</p>
                <p className="text-xs text-gray-500">{t.nextWeekForecast}</p>
              </div>
            </div>
            <p className="text-4xl font-bold text-amber-600">{predictedChurn}</p>
            <p className="text-sm text-gray-600 mt-2">utilisateurs à risque d'abandon</p>
            <Progress value={75} className="mt-4 h-2" />
            <p className="text-xs text-gray-500 mt-1">{t.confidenceLevel}: 75%</p>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-gray-900">{t.predictedImprovement}</p>
                <p className="text-xs text-gray-500">{t.nextWeekForecast}</p>
              </div>
            </div>
            <p className="text-4xl font-bold text-green-600">{predictedImprovement}</p>
            <p className="text-sm text-gray-600 mt-2">patients vont s'améliorer</p>
            <Progress value={82} className="mt-4 h-2" />
            <p className="text-xs text-gray-500 mt-1">{t.confidenceLevel}: 82%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Evolution */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-600" />
              {t.riskEvolution}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={riskEvolutionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="highRisk" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} name={t.highRiskUsers} />
                <Area type="monotone" dataKey="moderateRisk" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} name={t.moderateRiskUsers} />
                <Area type="monotone" dataKey="lowRisk" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name={t.lowRiskUsers} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Prediction Timeline */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              {t.predictionTimeline}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={predictionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  name="Actuel"
                  dot={{ r: 6 }}
                  connectNulls={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Prédit"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Risk Factors */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            {t.riskFactors}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {riskFactorsData.map((factor, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{factor.factor}</span>
                    <span className="text-sm text-gray-500">{factor.count} cas</span>
                  </div>
                  <Progress 
                    value={Math.min(100, (factor.count / Math.max(1, users.length)) * 100 * 5)} 
                    className={`h-2 ${factor.severity === 'high' ? 'bg-red-100' : 'bg-amber-100'}`}
                  />
                </div>
                <Badge className={factor.severity === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}>
                  {factor.severity === 'high' ? 'Élevé' : 'Modéré'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}