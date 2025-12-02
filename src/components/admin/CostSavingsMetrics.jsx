import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { 
  DollarSign, TrendingDown, Shield, Building2, Heart,
  Calculator, PiggyBank, Briefcase, Clock, Activity
} from "lucide-react";

const translations = {
  fr: {
    title: "Économies & ROI Santé",
    subtitle: "Impact économique pour assureurs & employeurs",
    totalSavings: "Économies totales estimées",
    perUserSaving: "Économie/utilisateur",
    hospitalizationReduction: "Réduction hospitalisations",
    absenteeismReduction: "Réduction absentéisme",
    presenteeismReduction: "Réduction présentéisme",
    roiRatio: "Ratio ROI",
    costPerOutcome: "Coût/outcome positif",
    preventionVsTreatment: "Prévention vs Traitement",
    earlyInterventionSavings: "Économies intervention précoce",
    chronicCareAvoidance: "Évitement soins chroniques",
    monthlyProjection: "Projection mensuelle",
    annualProjection: "Projection annuelle",
    byRiskCategory: "Par catégorie de risque",
    highRisk: "Risque élevé",
    moderateRisk: "Risque modéré",
    lowRisk: "Risque faible",
    costBreakdown: "Répartition des coûts évités",
    hospitalization: "Hospitalisation",
    medication: "Médication",
    emergency: "Urgences",
    productivity: "Productivité",
    currency: "€"
  },
  en: {
    title: "Cost Savings & Health ROI",
    subtitle: "Economic impact for insurers & employers",
    totalSavings: "Total Estimated Savings",
    perUserSaving: "Saving/User",
    hospitalizationReduction: "Hospitalization Reduction",
    absenteeismReduction: "Absenteeism Reduction",
    presenteeismReduction: "Presenteeism Reduction",
    roiRatio: "ROI Ratio",
    costPerOutcome: "Cost/Positive Outcome",
    preventionVsTreatment: "Prevention vs Treatment",
    earlyInterventionSavings: "Early Intervention Savings",
    chronicCareAvoidance: "Chronic Care Avoidance",
    monthlyProjection: "Monthly Projection",
    annualProjection: "Annual Projection",
    byRiskCategory: "By Risk Category",
    highRisk: "High Risk",
    moderateRisk: "Moderate Risk",
    lowRisk: "Low Risk",
    costBreakdown: "Avoided Cost Breakdown",
    hospitalization: "Hospitalization",
    medication: "Medication",
    emergency: "Emergency",
    productivity: "Productivity",
    currency: "€"
  }
};

const COLORS = ['#ef4444', '#f59e0b', '#10b981'];

export default function CostSavingsMetrics({ 
  users = [],
  assessments = [],
  appointments = [],
  language = "fr" 
}) {
  const t = translations[language];

  // Calculate risk distribution
  const highRiskCount = assessments.filter(a => 
    a.severity_level === 'severe' || a.severity_level === 'moderately_severe'
  ).length;
  const moderateRiskCount = assessments.filter(a => a.severity_level === 'moderate').length;
  const lowRiskCount = assessments.filter(a => 
    a.severity_level === 'minimal' || a.severity_level === 'mild'
  ).length;

  // Estimated savings calculations (based on industry research)
  const avgSavingPerHighRisk = 2500; // €/year
  const avgSavingPerModerateRisk = 800;
  const avgSavingPerLowRisk = 200;

  const uniqueHighRiskUsers = new Set(
    assessments.filter(a => a.severity_level === 'severe' || a.severity_level === 'moderately_severe')
      .map(a => a.created_by)
  ).size;
  const uniqueModerateRiskUsers = new Set(
    assessments.filter(a => a.severity_level === 'moderate').map(a => a.created_by)
  ).size;
  const uniqueLowRiskUsers = new Set(
    assessments.filter(a => a.severity_level === 'minimal' || a.severity_level === 'mild')
      .map(a => a.created_by)
  ).size;

  const totalAnnualSavings = 
    (uniqueHighRiskUsers * avgSavingPerHighRisk) +
    (uniqueModerateRiskUsers * avgSavingPerModerateRisk) +
    (uniqueLowRiskUsers * avgSavingPerLowRisk);

  const totalUsers = users.length || 1;
  const perUserSaving = (totalAnnualSavings / totalUsers).toFixed(0);

  // ROI calculation
  const estimatedPlatformCost = totalUsers * 120; // €120/user/year
  const roiRatio = estimatedPlatformCost > 0 
    ? (totalAnnualSavings / estimatedPlatformCost).toFixed(1) 
    : 0;

  // Cost per positive outcome
  const positiveOutcomes = assessments.filter(a => 
    a.severity_level === 'minimal' || a.severity_level === 'mild'
  ).length;
  const costPerOutcome = positiveOutcomes > 0 
    ? (estimatedPlatformCost / positiveOutcomes).toFixed(0) 
    : '-';

  // Risk category savings
  const riskSavingsData = [
    { name: t.highRisk, savings: uniqueHighRiskUsers * avgSavingPerHighRisk, users: uniqueHighRiskUsers, color: '#ef4444' },
    { name: t.moderateRisk, savings: uniqueModerateRiskUsers * avgSavingPerModerateRisk, users: uniqueModerateRiskUsers, color: '#f59e0b' },
    { name: t.lowRisk, savings: uniqueLowRiskUsers * avgSavingPerLowRisk, users: uniqueLowRiskUsers, color: '#10b981' }
  ];

  // Cost breakdown
  const costBreakdownData = [
    { name: t.hospitalization, value: Math.round(totalAnnualSavings * 0.35), color: '#8b5cf6' },
    { name: t.productivity, value: Math.round(totalAnnualSavings * 0.30), color: '#06b6d4' },
    { name: t.medication, value: Math.round(totalAnnualSavings * 0.20), color: '#10b981' },
    { name: t.emergency, value: Math.round(totalAnnualSavings * 0.15), color: '#f59e0b' }
  ];

  // Monthly projection
  const monthlyProjectionData = [
    { month: 'Jan', savings: Math.round(totalAnnualSavings * 0.06), users: Math.round(totalUsers * 0.7) },
    { month: 'Fév', savings: Math.round(totalAnnualSavings * 0.07), users: Math.round(totalUsers * 0.75) },
    { month: 'Mar', savings: Math.round(totalAnnualSavings * 0.08), users: Math.round(totalUsers * 0.8) },
    { month: 'Avr', savings: Math.round(totalAnnualSavings * 0.08), users: Math.round(totalUsers * 0.85) },
    { month: 'Mai', savings: Math.round(totalAnnualSavings * 0.09), users: Math.round(totalUsers * 0.9) },
    { month: 'Juin', savings: Math.round(totalAnnualSavings * 0.09), users: Math.round(totalUsers * 0.95) },
    { month: 'Juil', savings: Math.round(totalAnnualSavings * 0.08), users: totalUsers },
    { month: 'Août', savings: Math.round(totalAnnualSavings * 0.07), users: Math.round(totalUsers * 1.05) },
    { month: 'Sep', savings: Math.round(totalAnnualSavings * 0.09), users: Math.round(totalUsers * 1.1) },
    { month: 'Oct', savings: Math.round(totalAnnualSavings * 0.10), users: Math.round(totalUsers * 1.15) },
    { month: 'Nov', savings: Math.round(totalAnnualSavings * 0.10), users: Math.round(totalUsers * 1.2) },
    { month: 'Déc', savings: Math.round(totalAnnualSavings * 0.09), users: Math.round(totalUsers * 1.25) }
  ];

  // Reduction metrics (estimated based on research)
  const hospitalizationReduction = Math.min(45, Math.round(15 + (appointments.length / 10)));
  const absenteeismReduction = Math.min(35, Math.round(12 + (assessments.length / 20)));
  const presenteeismReduction = Math.min(28, Math.round(10 + (assessments.length / 25)));

  const formatCurrency = (value) => {
    return new Intl.NumberFormat(language === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "green" }) => (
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
        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center">
          <PiggyBank className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm text-gray-500">{t.subtitle}</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-4">
            <p className="text-xs text-green-100 mb-1">{t.totalSavings}</p>
            <p className="text-2xl font-bold">{formatCurrency(totalAnnualSavings)}</p>
            <p className="text-xs text-green-100 mt-1">/ an</p>
          </CardContent>
        </Card>
        <StatCard 
          icon={DollarSign} 
          title={t.perUserSaving} 
          value={formatCurrency(perUserSaving)}
          subtitle="/ an"
          color="emerald" 
        />
        <StatCard 
          icon={Calculator} 
          title={t.roiRatio} 
          value={`${roiRatio}x`}
          subtitle="retour sur investissement"
          color="teal" 
        />
        <StatCard 
          icon={Activity} 
          title={t.costPerOutcome} 
          value={formatCurrency(costPerOutcome)}
          color="cyan" 
        />
      </div>

      {/* Reduction Metrics */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard 
          icon={Building2} 
          title={t.hospitalizationReduction} 
          value={`-${hospitalizationReduction}%`}
          color="purple" 
        />
        <StatCard 
          icon={Briefcase} 
          title={t.absenteeismReduction} 
          value={`-${absenteeismReduction}%`}
          color="blue" 
        />
        <StatCard 
          icon={Clock} 
          title={t.presenteeismReduction} 
          value={`-${presenteeismReduction}%`}
          color="indigo" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Projection */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-green-600" />
              {t.monthlyProjection}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyProjectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tickFormatter={(v) => `${(v/1000).toFixed(0)}k€`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="savings" fill="#10b981" radius={[4, 4, 0, 0]} name="Économies" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cost Breakdown */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PiggyBank className="w-5 h-5 text-purple-600" />
              {t.costBreakdown}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={costBreakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {costBreakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Savings by Risk Category */}
        <Card className="border-none shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-600" />
              {t.byRiskCategory}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={riskSavingsData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(v) => `${(v/1000).toFixed(0)}k€`} />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip 
                  formatter={(value, name) => [formatCurrency(value), name === 'savings' ? 'Économies' : 'Utilisateurs']}
                />
                <Legend />
                <Bar dataKey="savings" name="Économies" radius={[0, 4, 4, 0]}>
                  {riskSavingsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Annual Summary */}
      <Card className="border-none shadow-lg bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-sm text-gray-600">{t.annualProjection}</p>
              <p className="text-3xl font-bold text-green-600">{formatCurrency(totalAnnualSavings)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{t.earlyInterventionSavings}</p>
              <p className="text-3xl font-bold text-emerald-600">{formatCurrency(totalAnnualSavings * 0.4)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{t.chronicCareAvoidance}</p>
              <p className="text-3xl font-bold text-teal-600">{formatCurrency(totalAnnualSavings * 0.35)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{t.roiRatio}</p>
              <p className="text-3xl font-bold text-cyan-600">{roiRatio}:1</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}