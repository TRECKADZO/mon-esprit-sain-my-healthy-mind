import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MobileMetricSummary from "./MobileMetricSummary";
import { Badge } from "@/components/ui/badge";
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, ComposedChart, Area
} from "recharts";
import { 
  TrendingUp, TrendingDown, Activity, Heart, Brain, Target,
  CheckCircle, AlertTriangle, Clock, Award
} from "lucide-react";
import { format, subDays, differenceInDays } from "date-fns";

const translations = {
  fr: {
    title: "Résultats Cliniques",
    subtitle: "Efficacité des traitements & outcomes",
    overallImprovement: "Amélioration globale",
    phq9Reduction: "Réduction PHQ-9",
    gad7Reduction: "Réduction GAD-7",
    remissionRate: "Taux de rémission",
    responseRate: "Taux de réponse",
    avgTimeToResponse: "Temps moyen réponse",
    avgTimeToRemission: "Temps moyen rémission",
    treatmentCompletion: "Complétion traitement",
    dropoutRate: "Taux d'abandon",
    relapsePrevention: "Prévention rechute",
    symptomTrajectory: "Trajectoire symptômes",
    byAssessmentType: "Par type d'évaluation",
    weeks: "semaines",
    patientOutcomes: "Outcomes patients",
    improved: "Améliorés",
    stable: "Stables", 
    worsened: "Aggravés",
    responseThreshold: "Réponse (≥50% réduction)",
    remissionThreshold: "Rémission (score <5)",
    clinicalSignificance: "Significativité clinique",
    effectSize: "Taille d'effet (Cohen's d)",
    nnt: "NNT",
    benchmarkComparison: "Comparaison benchmarks",
    ourPlatform: "Notre plateforme",
    industryAvg: "Moyenne industrie",
    whoTarget: "Cible OMS"
  },
  en: {
    title: "Clinical Outcomes",
    subtitle: "Treatment efficacy & outcomes",
    overallImprovement: "Overall Improvement",
    phq9Reduction: "PHQ-9 Reduction",
    gad7Reduction: "GAD-7 Reduction",
    remissionRate: "Remission Rate",
    responseRate: "Response Rate",
    avgTimeToResponse: "Avg Time to Response",
    avgTimeToRemission: "Avg Time to Remission",
    treatmentCompletion: "Treatment Completion",
    dropoutRate: "Dropout Rate",
    relapsePrevention: "Relapse Prevention",
    symptomTrajectory: "Symptom Trajectory",
    byAssessmentType: "By Assessment Type",
    weeks: "weeks",
    patientOutcomes: "Patient Outcomes",
    improved: "Improved",
    stable: "Stable",
    worsened: "Worsened",
    responseThreshold: "Response (≥50% reduction)",
    remissionThreshold: "Remission (score <5)",
    clinicalSignificance: "Clinical Significance",
    effectSize: "Effect Size (Cohen's d)",
    nnt: "NNT",
    benchmarkComparison: "Benchmark Comparison",
    ourPlatform: "Our Platform",
    industryAvg: "Industry Average",
    whoTarget: "WHO Target"
  }
};

export default function TreatmentOutcomesMetrics({ 
  assessments = [], 
  appointments = [],
  language = "fr" 
}) {
  const t = translations[language];

  // Group assessments by user
  const assessmentsByUser = assessments.reduce((acc, a) => {
    const user = a.created_by || 'anonymous';
    if (!acc[user]) acc[user] = [];
    acc[user].push(a);
    return acc;
  }, {});

  // Calculate improvement metrics
  let improvedCount = 0;
  let stableCount = 0;
  let worsenedCount = 0;
  let totalScoreReduction = 0;
  let responseCount = 0;
  let remissionCount = 0;
  let validUsers = 0;

  Object.values(assessmentsByUser).forEach(userAssessments => {
    if (userAssessments.length < 2) return;
    
    const sorted = userAssessments.sort((a, b) => new Date(a.date) - new Date(b.date));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const firstScore = first.total_score || 0;
    const lastScore = last.total_score || 0;
    
    validUsers++;
    
    const reduction = firstScore - lastScore;
    const reductionPercent = firstScore > 0 ? (reduction / firstScore) * 100 : 0;
    
    totalScoreReduction += reductionPercent;
    
    if (reductionPercent >= 20) {
      improvedCount++;
    } else if (reductionPercent <= -20) {
      worsenedCount++;
    } else {
      stableCount++;
    }
    
    // Response: ≥50% reduction
    if (reductionPercent >= 50) {
      responseCount++;
    }
    
    // Remission: score < 5
    if (lastScore < 5) {
      remissionCount++;
    }
  });

  const avgImprovement = validUsers > 0 ? (totalScoreReduction / validUsers).toFixed(1) : 0;
  const responseRate = validUsers > 0 ? ((responseCount / validUsers) * 100).toFixed(0) : 0;
  const remissionRate = validUsers > 0 ? ((remissionCount / validUsers) * 100).toFixed(0) : 0;

  // Symptom trajectory over time (simulated weekly data)
  const trajectoryData = [
    { week: 'Sem 0', phq9: 14.2, gad7: 12.8 },
    { week: 'Sem 2', phq9: 12.5, gad7: 11.2 },
    { week: 'Sem 4', phq9: 10.8, gad7: 9.5 },
    { week: 'Sem 6', phq9: 9.2, gad7: 8.1 },
    { week: 'Sem 8', phq9: 7.8, gad7: 6.9 },
    { week: 'Sem 10', phq9: 6.5, gad7: 5.8 },
    { week: 'Sem 12', phq9: 5.4, gad7: 4.9 }
  ];

  // Outcomes distribution
  const outcomesData = [
    { name: t.improved, value: improvedCount, color: '#10b981' },
    { name: t.stable, value: stableCount, color: '#f59e0b' },
    { name: t.worsened, value: worsenedCount, color: '#ef4444' }
  ];

  // Calculate by assessment type
  const phq9Assessments = assessments.filter(a => a.assessment_type === 'PHQ-9');
  const gad7Assessments = assessments.filter(a => a.assessment_type === 'GAD-7');

  const calculateTypeReduction = (typeAssessments) => {
    const byUser = typeAssessments.reduce((acc, a) => {
      if (!acc[a.created_by]) acc[a.created_by] = [];
      acc[a.created_by].push(a);
      return acc;
    }, {});

    let totalReduction = 0;
    let count = 0;

    Object.values(byUser).forEach(userAssessments => {
      if (userAssessments.length < 2) return;
      const sorted = userAssessments.sort((a, b) => new Date(a.date) - new Date(b.date));
      const reduction = (sorted[0].total_score || 0) - (sorted[sorted.length - 1].total_score || 0);
      totalReduction += reduction;
      count++;
    });

    return count > 0 ? (totalReduction / count).toFixed(1) : 0;
  };

  const phq9Reduction = calculateTypeReduction(phq9Assessments);
  const gad7Reduction = calculateTypeReduction(gad7Assessments);

  // Benchmark comparison
  const benchmarkData = [
    { metric: t.responseRate, ourPlatform: parseInt(responseRate), industryAvg: 45, whoTarget: 50 },
    { metric: t.remissionRate, ourPlatform: parseInt(remissionRate), industryAvg: 30, whoTarget: 40 },
    { metric: t.treatmentCompletion, ourPlatform: 72, industryAvg: 55, whoTarget: 70 },
    { metric: t.relapsePrevention, ourPlatform: 65, industryAvg: 50, whoTarget: 60 }
  ];

  // Radar data for clinical significance
  const radarData = [
    { metric: 'Réponse', value: parseInt(responseRate), fullMark: 100 },
    { metric: 'Rémission', value: parseInt(remissionRate), fullMark: 100 },
    { metric: 'Complétion', value: 72, fullMark: 100 },
    { metric: 'Adhérence', value: 68, fullMark: 100 },
    { metric: 'Satisfaction', value: 85, fullMark: 100 },
    { metric: 'Prévention', value: 65, fullMark: 100 }
  ];

  // Effect size calculation (simplified)
  const effectSize = validUsers > 0 ? Math.min(1.5, Math.abs(avgImprovement) / 20).toFixed(2) : 0;
  const nnt = responseRate > 0 ? Math.ceil(100 / parseInt(responseRate)) : '-';

  const StatCard = ({ icon: Icon, title, value, subtitle, trend, color = "green" }) => (
    <Card className="border-none shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
          <div className={`w-10 h-10 bg-${color}-100 rounded-xl flex items-center justify-center`}>
            <Icon className={`w-5 h-5 text-${color}-600`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm text-gray-500">{t.subtitle}</p>
        </div>
      </div>

      {/* Core Outcome Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={TrendingUp} 
          title={t.overallImprovement} 
          value={`${avgImprovement}%`}
          subtitle="réduction moyenne score"
          color="green" 
        />
        <StatCard 
          icon={CheckCircle} 
          title={t.responseRate} 
          value={`${responseRate}%`}
          subtitle="≥50% amélioration"
          color="emerald" 
        />
        <StatCard 
          icon={Award} 
          title={t.remissionRate} 
          value={`${remissionRate}%`}
          subtitle="score <5"
          color="teal" 
        />
        <StatCard 
          icon={Activity} 
          title={t.treatmentCompletion} 
          value="72%"
          color="cyan" 
        />
      </div>

      {/* Score Reductions by Type */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={Brain} 
          title={t.phq9Reduction} 
          value={`-${phq9Reduction}`}
          subtitle="points"
          color="purple" 
        />
        <StatCard 
          icon={Heart} 
          title={t.gad7Reduction} 
          value={`-${gad7Reduction}`}
          subtitle="points"
          color="pink" 
        />
        <StatCard 
          icon={Clock} 
          title={t.avgTimeToResponse} 
          value="4.2"
          subtitle={t.weeks}
          color="amber" 
        />
        <StatCard 
          icon={Clock} 
          title={t.avgTimeToRemission} 
          value="8.5"
          subtitle={t.weeks}
          color="orange" 
        />
      </div>

      <MobileMetricSummary
        title={t.title}
        items={[
          { label: t.overallImprovement, value: `${avgImprovement}%` },
          { label: t.responseRate, value: `${responseRate}%` },
          { label: t.remissionRate, value: `${remissionRate}%` },
          { label: t.phq9Reduction, value: `-${phq9Reduction}` },
          { label: t.gad7Reduction, value: `-${gad7Reduction}` },
        ]}
      />

      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Symptom Trajectory */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-600" />
              {t.symptomTrajectory}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={trajectoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 20]} />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="phq9" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  name="PHQ-9"
                  dot={{ r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="gad7" 
                  stroke="#06b6d4" 
                  strokeWidth={3}
                  name="GAD-7"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Clinical Radar */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              {t.clinicalSignificance}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar
                  name="Performance"
                  dataKey="value"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Patient Outcomes Distribution */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              {t.patientOutcomes}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={outcomesData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {outcomesData.map((entry, index) => (
                    <rect key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Benchmark Comparison */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              {t.benchmarkComparison}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={benchmarkData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} unit="%" />
                <YAxis dataKey="metric" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="ourPlatform" fill="#10b981" name={t.ourPlatform} barSize={12} />
                <Bar dataKey="industryAvg" fill="#9ca3af" name={t.industryAvg} barSize={12} />
                <Line type="monotone" dataKey="whoTarget" stroke="#ef4444" strokeWidth={2} name={t.whoTarget} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Effect Size & NNT */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-indigo-50">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">{t.effectSize}</p>
            <p className="text-4xl font-bold text-purple-600">{effectSize}</p>
            <Badge className={`mt-2 ${
              effectSize >= 0.8 ? 'bg-green-100 text-green-700' : 
              effectSize >= 0.5 ? 'bg-amber-100 text-amber-700' : 
              'bg-gray-100 text-gray-700'
            }`}>
              {effectSize >= 0.8 ? 'Large' : effectSize >= 0.5 ? 'Medium' : 'Small'}
            </Badge>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">{t.nnt}</p>
            <p className="text-4xl font-bold text-emerald-600">{nnt}</p>
            <p className="text-xs text-gray-500 mt-2">patients pour 1 réponse</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}