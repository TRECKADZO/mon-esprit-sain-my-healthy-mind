import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MobileMetricSummary from "./MobileMetricSummary";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { 
  Shield, TrendingUp, TrendingDown, DollarSign, AlertTriangle, 
  CheckCircle, Users, Activity, Clock, Target, Heart, Zap
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function InsuranceMetrics({ 
  users,
  moodEntries, 
  assessments, 
  appointments,
  messages,
  language = 'fr' 
}) {
  const t = {
    fr: {
      title: "Métriques Assurances",
      subtitle: "Stratification des risques & analyse actuarielle",
      riskStratification: "Stratification des Risques",
      costAnalysis: "Analyse des Coûts",
      utilizationMetrics: "Métriques d'Utilisation",
      preventionROI: "ROI de la Prévention",
      claimsPrediction: "Prédiction des Réclamations",
      hospitalAvoidance: "Hospitalisations Évitées",
      earlyIntervention: "Intervention Précoce",
      chronicManagement: "Gestion Chronique",
      riskScore: "Score de Risque",
      highRisk: "Risque Élevé",
      moderateRisk: "Risque Modéré",
      lowRisk: "Risque Faible",
      costPerPatient: "Coût par Patient",
      avgSessions: "Sessions Moyennes",
      ltv: "Durée d'Engagement (LTV)",
      churnRisk: "Risque d'Abandon",
      engagementScore: "Score d'Engagement",
      adherenceRate: "Taux d'Adhérence",
      crisisEvents: "Événements de Crise",
      preventedCrises: "Crises Prévenues",
      savingsEstimate: "Économies Estimées",
      riskTrend: "Tendance du Risque",
      populationHealth: "Santé de Population",
      acuityDistribution: "Distribution d'Acuité",
      resourceUtilization: "Utilisation Ressources",
      careGaps: "Lacunes de Soins",
      qualityMetrics: "Métriques Qualité",
      patientOutcomes: "Résultats Patients",
      readmissionRisk: "Risque de Réadmission",
      medicationAdherence: "Adhérence Médicamenteuse"
    },
    en: {
      title: "Insurance Metrics",
      subtitle: "Risk stratification & actuarial analysis",
      riskStratification: "Risk Stratification",
      costAnalysis: "Cost Analysis",
      utilizationMetrics: "Utilization Metrics",
      preventionROI: "Prevention ROI",
      claimsPrediction: "Claims Prediction",
      hospitalAvoidance: "Hospital Avoidance",
      earlyIntervention: "Early Intervention",
      chronicManagement: "Chronic Management",
      riskScore: "Risk Score",
      highRisk: "High Risk",
      moderateRisk: "Moderate Risk",
      lowRisk: "Low Risk",
      costPerPatient: "Cost per Patient",
      avgSessions: "Avg Sessions",
      ltv: "Engagement Duration (LTV)",
      churnRisk: "Churn Risk",
      engagementScore: "Engagement Score",
      adherenceRate: "Adherence Rate",
      crisisEvents: "Crisis Events",
      preventedCrises: "Prevented Crises",
      savingsEstimate: "Estimated Savings",
      riskTrend: "Risk Trend",
      populationHealth: "Population Health",
      acuityDistribution: "Acuity Distribution",
      resourceUtilization: "Resource Utilization",
      careGaps: "Care Gaps",
      qualityMetrics: "Quality Metrics",
      patientOutcomes: "Patient Outcomes",
      readmissionRisk: "Readmission Risk",
      medicationAdherence: "Medication Adherence"
    }
  }[language];

  // ============ RISK STRATIFICATION ============
  
  const riskDistribution = useMemo(() => {
    const userRisks = {};
    
    assessments.forEach(a => {
      const user = a.created_by || 'anon';
      if (!userRisks[user]) userRisks[user] = { scores: [], severities: [] };
      userRisks[user].scores.push(a.total_score || 0);
      userRisks[user].severities.push(a.severity_level);
    });

    let high = 0, moderate = 0, low = 0;
    
    Object.values(userRisks).forEach(data => {
      const avgScore = data.scores.reduce((a, b) => a + b, 0) / data.scores.length;
      const hasSevere = data.severities.includes('severe') || data.severities.includes('moderately_severe');
      
      if (hasSevere || avgScore >= 15) high++;
      else if (avgScore >= 10) moderate++;
      else low++;
    });

    const total = high + moderate + low;
    return {
      data: [
        { name: t.highRisk, value: high, color: '#ef4444', percentage: total > 0 ? ((high/total)*100).toFixed(1) : 0 },
        { name: t.moderateRisk, value: moderate, color: '#f59e0b', percentage: total > 0 ? ((moderate/total)*100).toFixed(1) : 0 },
        { name: t.lowRisk, value: low, color: '#10b981', percentage: total > 0 ? ((low/total)*100).toFixed(1) : 0 }
      ],
      total,
      highRiskCount: high
    };
  }, [assessments, t]);

  // ============ UTILIZATION METRICS ============
  
  const utilizationMetrics = useMemo(() => {
    // Sessions per patient
    const patientSessions = {};
    appointments.forEach(apt => {
      const patient = apt.patient_email || 'anon';
      patientSessions[patient] = (patientSessions[patient] || 0) + 1;
    });
    
    const avgSessions = Object.keys(patientSessions).length > 0
      ? (Object.values(patientSessions).reduce((a, b) => a + b, 0) / Object.keys(patientSessions).length).toFixed(1)
      : 0;

    // Completion rate
    const completed = appointments.filter(a => a.status === 'completed').length;
    const completionRate = appointments.length > 0 ? ((completed / appointments.length) * 100).toFixed(1) : 0;

    // No-show rate
    const noShows = appointments.filter(a => a.status === 'no_show').length;
    const noShowRate = appointments.length > 0 ? ((noShows / appointments.length) * 100).toFixed(1) : 0;

    // Cancellation rate
    const cancelled = appointments.filter(a => a.status === 'cancelled').length;
    const cancellationRate = appointments.length > 0 ? ((cancelled / appointments.length) * 100).toFixed(1) : 0;

    return {
      avgSessions,
      completionRate,
      noShowRate,
      cancellationRate,
      totalPatients: Object.keys(patientSessions).length
    };
  }, [appointments]);

  // ============ ENGAGEMENT & LTV ============
  
  const engagementMetrics = useMemo(() => {
    const userEngagement = {};
    
    // Track first and last activity per user
    moodEntries.forEach(e => {
      const user = e.created_by || 'anon';
      if (!userEngagement[user]) userEngagement[user] = { first: e.date, last: e.date, entries: 0 };
      if (e.date < userEngagement[user].first) userEngagement[user].first = e.date;
      if (e.date > userEngagement[user].last) userEngagement[user].last = e.date;
      userEngagement[user].entries++;
    });

    // Calculate LTV (days of engagement)
    const ltvDays = Object.values(userEngagement)
      .map(u => differenceInDays(new Date(u.last), new Date(u.first)))
      .filter(d => d > 0);

    const avgLTV = ltvDays.length > 0
      ? Math.round(ltvDays.reduce((a, b) => a + b, 0) / ltvDays.length)
      : 0;

    // Churn risk (users inactive > 14 days)
    const today = new Date();
    const inactiveUsers = Object.values(userEngagement)
      .filter(u => differenceInDays(today, new Date(u.last)) > 14).length;
    
    const churnRisk = Object.keys(userEngagement).length > 0
      ? ((inactiveUsers / Object.keys(userEngagement).length) * 100).toFixed(1)
      : 0;

    // Engagement score (entries per month)
    const avgEntriesPerUser = Object.keys(userEngagement).length > 0
      ? (Object.values(userEngagement).reduce((sum, u) => sum + u.entries, 0) / Object.keys(userEngagement).length).toFixed(1)
      : 0;

    return {
      avgLTV,
      churnRisk,
      avgEntriesPerUser,
      activeUsers: Object.keys(userEngagement).length - inactiveUsers,
      inactiveUsers
    };
  }, [moodEntries]);

  // ============ CRISIS & PREVENTION ============
  
  const crisisMetrics = useMemo(() => {
    // Severe assessments = crisis events
    const severeAssessments = assessments.filter(a => a.severity_level === 'severe');
    
    // Users who improved from severe
    const userJourneys = {};
    assessments.forEach(a => {
      const user = a.created_by || 'anon';
      if (!userJourneys[user]) userJourneys[user] = [];
      userJourneys[user].push({ date: a.date, severity: a.severity_level, score: a.total_score });
    });

    let preventedCrises = 0;
    Object.values(userJourneys).forEach(journey => {
      const sorted = journey.sort((a, b) => new Date(a.date) - new Date(b.date));
      for (let i = 0; i < sorted.length - 1; i++) {
        if (sorted[i].severity === 'moderately_severe' && 
            ['mild', 'minimal', 'moderate'].includes(sorted[i + 1].severity)) {
          preventedCrises++;
        }
      }
    });

    // Estimated savings (hypothetical: $5000 per prevented crisis)
    const savingsPerCrisis = 5000;
    const estimatedSavings = preventedCrises * savingsPerCrisis;

    return {
      crisisEvents: severeAssessments.length,
      preventedCrises,
      estimatedSavings,
      crisisRate: assessments.length > 0 ? ((severeAssessments.length / assessments.length) * 100).toFixed(1) : 0
    };
  }, [assessments]);

  // ============ COST ANALYSIS ============
  
  const costAnalysis = useMemo(() => {
    // Hypothetical cost per session type
    const sessionCosts = {
      video: 80,
      phone: 60,
      chat: 40,
      in_person: 100
    };

    let totalCost = 0;
    const costByType = {};
    
    appointments.filter(a => a.status === 'completed').forEach(apt => {
      const cost = sessionCosts[apt.session_type] || 70;
      totalCost += cost;
      costByType[apt.session_type] = (costByType[apt.session_type] || 0) + cost;
    });

    const costData = Object.entries(costByType).map(([type, cost]) => ({
      type: type === 'video' ? 'Vidéo' : type === 'phone' ? 'Téléphone' : type === 'chat' ? 'Chat' : 'Présentiel',
      cost,
      sessions: appointments.filter(a => a.session_type === type && a.status === 'completed').length
    }));

    const avgCostPerPatient = utilizationMetrics.totalPatients > 0
      ? (totalCost / utilizationMetrics.totalPatients).toFixed(0)
      : 0;

    return {
      totalCost,
      avgCostPerPatient,
      costByType: costData
    };
  }, [appointments, utilizationMetrics]);

  // Risk trend over time
  const riskTrend = useMemo(() => {
    const byMonth = {};
    
    assessments.forEach(a => {
      const month = a.date?.slice(0, 7) || 'Unknown';
      if (!byMonth[month]) byMonth[month] = { high: 0, moderate: 0, low: 0, total: 0 };
      
      if (a.severity_level === 'severe' || a.severity_level === 'moderately_severe') byMonth[month].high++;
      else if (a.severity_level === 'moderate') byMonth[month].moderate++;
      else byMonth[month].low++;
      byMonth[month].total++;
    });

    return Object.entries(byMonth)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, data]) => ({
        month: format(new Date(month + '-01'), 'MMM', { locale: language === 'fr' ? undefined : undefined }),
        highRisk: data.total > 0 ? ((data.high / data.total) * 100).toFixed(0) : 0,
        lowRisk: data.total > 0 ? ((data.low / data.total) * 100).toFixed(0) : 0
      }));
  }, [assessments, language]);

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "green", trend }) => (
    <Card className="border-none shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">{title}</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              {trend && (
                <span className={`text-xs ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                </span>
              )}
            </div>
            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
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
      <Card className="border-none shadow-lg bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <Shield className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="font-bold text-green-800">{t.title}</p>
            <p className="text-sm text-green-600">{t.subtitle}</p>
          </div>
          <Badge className="ml-auto bg-green-100 text-green-700">
            {language === 'fr' ? 'Assurances & Mutuelles' : 'Insurance & Health Plans'}
          </Badge>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={AlertTriangle} 
          title={t.highRisk} 
          value={riskDistribution.highRiskCount}
          subtitle={`${riskDistribution.data[0]?.percentage}% ${language === 'fr' ? 'du total' : 'of total'}`}
          color="red"
        />
        <StatCard 
          icon={DollarSign} 
          title={t.costPerPatient} 
          value={`$${costAnalysis.avgCostPerPatient}`}
          color="blue"
        />
        <StatCard 
          icon={Clock} 
          title={t.ltv} 
          value={`${engagementMetrics.avgLTV}j`}
          subtitle={language === 'fr' ? 'durée moyenne' : 'average duration'}
          color="purple"
        />
        <StatCard 
          icon={Heart} 
          title={t.preventedCrises} 
          value={crisisMetrics.preventedCrises}
          subtitle={`$${crisisMetrics.estimatedSavings.toLocaleString()} ${language === 'fr' ? 'économisés' : 'saved'}`}
          color="green"
        />
      </div>

      {/* Risk Stratification */}
      <MobileMetricSummary
        title={t.title}
        items={[
          { label: t.highRisk, value: riskDistribution.highRiskCount },
          { label: t.costPerPatient, value: `$${costAnalysis.avgCostPerPatient}` },
          { label: t.ltv, value: `${engagementMetrics.avgLTV}j` },
          { label: t.preventedCrises, value: crisisMetrics.preventedCrises },
        ]}
      />

      <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-500" />
              {t.riskStratification}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={riskDistribution.data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskDistribution.data.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-2 mt-4">
              {riskDistribution.data.map((item, idx) => (
                <div key={idx} className="text-center p-2 rounded-lg" style={{ backgroundColor: `${item.color}15` }}>
                  <p className="text-lg font-bold" style={{ color: item.color }}>{item.value}</p>
                  <p className="text-xs text-gray-600">{item.percentage}%</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              {t.riskTrend}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={riskTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="highRisk" stackId="1" stroke="#ef4444" fill="#fca5a5" name={t.highRisk} />
                <Area type="monotone" dataKey="lowRisk" stackId="2" stroke="#10b981" fill="#6ee7b7" name={t.lowRisk} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Utilization & Engagement */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={Activity} 
          title={t.avgSessions} 
          value={utilizationMetrics.avgSessions}
          color="blue"
        />
        <StatCard 
          icon={CheckCircle} 
          title={t.adherenceRate} 
          value={`${utilizationMetrics.completionRate}%`}
          color="green"
        />
        <StatCard 
          icon={TrendingDown} 
          title={t.churnRisk} 
          value={`${engagementMetrics.churnRisk}%`}
          color="orange"
        />
        <StatCard 
          icon={Target} 
          title={t.engagementScore} 
          value={engagementMetrics.avgEntriesPerUser}
          subtitle={language === 'fr' ? 'entrées/utilisateur' : 'entries/user'}
          color="purple"
        />
      </div>

      {/* Cost Analysis */}
      <Card className="border-none shadow-lg hidden md:block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            {t.costAnalysis}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={costAnalysis.costByType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="cost" fill="#10b981" radius={[4, 4, 0, 0]} name={language === 'fr' ? 'Coût ($)' : 'Cost ($)'} />
              </BarChart>
            </ResponsiveContainer>
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-green-600">{language === 'fr' ? 'Coût Total' : 'Total Cost'}</p>
                <p className="text-3xl font-bold text-green-700">${costAnalysis.totalCost.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-600">{t.costPerPatient}</p>
                <p className="text-3xl font-bold text-blue-700">${costAnalysis.avgCostPerPatient}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prevention ROI */}
      <Card className="border-none shadow-lg bg-gradient-to-br from-emerald-50 to-teal-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-500" />
            {t.preventionROI}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-white rounded-xl shadow-sm text-center">
              <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-red-600">{crisisMetrics.crisisEvents}</p>
              <p className="text-xs text-gray-600">{t.crisisEvents}</p>
            </div>
            <div className="p-4 bg-white rounded-xl shadow-sm text-center">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-600">{crisisMetrics.preventedCrises}</p>
              <p className="text-xs text-gray-600">{t.preventedCrises}</p>
            </div>
            <div className="p-4 bg-white rounded-xl shadow-sm text-center">
              <DollarSign className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-emerald-600">${crisisMetrics.estimatedSavings.toLocaleString()}</p>
              <p className="text-xs text-gray-600">{t.savingsEstimate}</p>
            </div>
            <div className="p-4 bg-white rounded-xl shadow-sm text-center">
              <Target className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-blue-600">{crisisMetrics.crisisRate}%</p>
              <p className="text-xs text-gray-600">{language === 'fr' ? 'Taux de crise' : 'Crisis Rate'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}