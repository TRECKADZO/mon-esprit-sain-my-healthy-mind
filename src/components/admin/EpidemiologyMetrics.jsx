import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MobileMetricSummary from "./MobileMetricSummary";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ComposedChart, ScatterChart, Scatter
} from "recharts";
import { 
  Globe, TrendingUp, MapPin, Calendar, Sun, Cloud, AlertTriangle, 
  Users, Activity, Brain, Heart, Thermometer, Clock, BarChart3
} from "lucide-react";
import { format, getMonth, getDay } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#10b981', '#06b6d4'];

const countryNames = {
  CI: { name: "Côte d'Ivoire", flag: "🇨🇮" },
  BJ: { name: "Bénin", flag: "🇧🇯" },
  BF: { name: "Burkina Faso", flag: "🇧🇫" },
  SN: { name: "Sénégal", flag: "🇸🇳" },
  ML: { name: "Mali", flag: "🇲🇱" },
  TG: { name: "Togo", flag: "🇹🇬" },
  GN: { name: "Guinée", flag: "🇬🇳" },
  NE: { name: "Niger", flag: "🇳🇪" },
  CM: { name: "Cameroun", flag: "🇨🇲" },
  GA: { name: "Gabon", flag: "🇬🇦" },
  CG: { name: "Congo", flag: "🇨🇬" },
  CD: { name: "RD Congo", flag: "🇨🇩" },
  FR: { name: "France", flag: "🇫🇷" },
  CA: { name: "Canada", flag: "🇨🇦" }
};

export default function EpidemiologyMetrics({ 
  users,
  moodEntries, 
  assessments, 
  appointments,
  language = 'fr' 
}) {
  const t = {
    fr: {
      title: "Données Épidémiologiques",
      subtitle: "Santé publique & surveillance populationnelle",
      prevalenceRates: "Taux de Prévalence",
      incidenceRates: "Taux d'Incidence",
      geographicDistribution: "Distribution Géographique",
      seasonalPatterns: "Patterns Saisonniers",
      demographicAnalysis: "Analyse Démographique",
      comorbidityMatrix: "Matrice de Comorbidité",
      accessTocare: "Accès aux Soins",
      healthDisparities: "Disparités de Santé",
      anxietyPrevalence: "Prévalence Anxiété",
      depressionPrevalence: "Prévalence Dépression",
      stressPrevalence: "Prévalence Stress",
      severePrevalence: "Cas Sévères",
      urbanVsRural: "Urbain vs Rural",
      ageGroups: "Groupes d'Âge",
      genderDistribution: "Distribution par Genre",
      monthlyTrends: "Tendances Mensuelles",
      weeklyPatterns: "Patterns Hebdomadaires",
      peakHours: "Heures de Pic",
      crisisAlerts: "Alertes de Crise",
      populationAtRisk: "Population à Risque",
      treatmentGap: "Écart de Traitement",
      careAccessibility: "Accessibilité des Soins",
      regionalComparison: "Comparaison Régionale",
      sdgIndicators: "Indicateurs ODD",
      mentalHealthBurden: "Charge de Santé Mentale",
      dayOfWeek: "Jour de la Semaine",
      monthOfYear: "Mois de l'Année",
      correlationAnalysis: "Analyse de Corrélation"
    },
    en: {
      title: "Epidemiological Data",
      subtitle: "Public health & population surveillance",
      prevalenceRates: "Prevalence Rates",
      incidenceRates: "Incidence Rates",
      geographicDistribution: "Geographic Distribution",
      seasonalPatterns: "Seasonal Patterns",
      demographicAnalysis: "Demographic Analysis",
      comorbidityMatrix: "Comorbidity Matrix",
      accessTocare: "Access to Care",
      healthDisparities: "Health Disparities",
      anxietyPrevalence: "Anxiety Prevalence",
      depressionPrevalence: "Depression Prevalence",
      stressPrevalence: "Stress Prevalence",
      severePrevalence: "Severe Cases",
      urbanVsRural: "Urban vs Rural",
      ageGroups: "Age Groups",
      genderDistribution: "Gender Distribution",
      monthlyTrends: "Monthly Trends",
      weeklyPatterns: "Weekly Patterns",
      peakHours: "Peak Hours",
      crisisAlerts: "Crisis Alerts",
      populationAtRisk: "Population at Risk",
      treatmentGap: "Treatment Gap",
      careAccessibility: "Care Accessibility",
      regionalComparison: "Regional Comparison",
      sdgIndicators: "SDG Indicators",
      mentalHealthBurden: "Mental Health Burden",
      dayOfWeek: "Day of Week",
      monthOfYear: "Month of Year",
      correlationAnalysis: "Correlation Analysis"
    }
  }[language];

  const locale = language === 'fr' ? fr : enUS;

  // ============ PREVALENCE RATES ============
  
  const prevalenceData = useMemo(() => {
    const typeCount = {};
    const severityByType = {};
    
    assessments.forEach(a => {
      const type = a.assessment_type || 'unknown';
      typeCount[type] = (typeCount[type] || 0) + 1;
      
      if (!severityByType[type]) severityByType[type] = { severe: 0, moderate: 0, mild: 0 };
      if (a.severity_level === 'severe' || a.severity_level === 'moderately_severe') {
        severityByType[type].severe++;
      } else if (a.severity_level === 'moderate') {
        severityByType[type].moderate++;
      } else {
        severityByType[type].mild++;
      }
    });

    const total = assessments.length || 1;
    
    return [
      { 
        condition: t.anxietyPrevalence, 
        type: 'GAD-7',
        count: typeCount['GAD-7'] || 0, 
        prevalence: ((typeCount['GAD-7'] || 0) / total * 100).toFixed(1),
        severe: severityByType['GAD-7']?.severe || 0,
        color: '#8b5cf6'
      },
      { 
        condition: t.depressionPrevalence, 
        type: 'PHQ-9',
        count: typeCount['PHQ-9'] || 0, 
        prevalence: ((typeCount['PHQ-9'] || 0) / total * 100).toFixed(1),
        severe: severityByType['PHQ-9']?.severe || 0,
        color: '#3b82f6'
      },
      { 
        condition: t.stressPrevalence, 
        type: 'PSS',
        count: typeCount['PSS'] || 0, 
        prevalence: ((typeCount['PSS'] || 0) / total * 100).toFixed(1),
        severe: severityByType['PSS']?.severe || 0,
        color: '#f97316'
      }
    ];
  }, [assessments, t]);

  // ============ GEOGRAPHIC DISTRIBUTION ============
  
  const geographicData = useMemo(() => {
    const byCountry = {};
    const severityByCountry = {};
    
    users.forEach(u => {
      const country = u.country || 'Unknown';
      byCountry[country] = (byCountry[country] || 0) + 1;
    });

    // Get severity by country from assessments
    assessments.forEach(a => {
      const user = users.find(u => u.email === a.created_by);
      const country = user?.country || 'Unknown';
      if (!severityByCountry[country]) severityByCountry[country] = { total: 0, severe: 0 };
      severityByCountry[country].total++;
      if (a.severity_level === 'severe' || a.severity_level === 'moderately_severe') {
        severityByCountry[country].severe++;
      }
    });

    return Object.entries(byCountry)
      .map(([code, count]) => ({
        country: countryNames[code]?.name || code,
        flag: countryNames[code]?.flag || '🌍',
        code,
        users: count,
        percentage: ((count / users.length) * 100).toFixed(1),
        severityRate: severityByCountry[code]?.total > 0 
          ? ((severityByCountry[code].severe / severityByCountry[code].total) * 100).toFixed(1)
          : 0
      }))
      .sort((a, b) => b.users - a.users)
      .slice(0, 10);
  }, [users, assessments]);

  // ============ SEASONAL PATTERNS ============
  
  const seasonalData = useMemo(() => {
    const byMonth = Array(12).fill(null).map(() => ({ positive: 0, negative: 0, total: 0 }));
    
    moodEntries.forEach(e => {
      if (e.date) {
        const month = getMonth(new Date(e.date));
        byMonth[month].total++;
        if (['joyful', 'happy', 'calm'].includes(e.primary_mood)) {
          byMonth[month].positive++;
        } else if (['anxious', 'sad', 'stressed', 'angry'].includes(e.primary_mood)) {
          byMonth[month].negative++;
        }
      }
    });

    const monthNames = language === 'fr' 
      ? ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return byMonth.map((data, idx) => ({
      month: monthNames[idx],
      positive: data.total > 0 ? ((data.positive / data.total) * 100).toFixed(0) : 0,
      negative: data.total > 0 ? ((data.negative / data.total) * 100).toFixed(0) : 0,
      total: data.total
    }));
  }, [moodEntries, language]);

  // Weekly patterns
  const weeklyData = useMemo(() => {
    const byDay = Array(7).fill(null).map(() => ({ positive: 0, negative: 0, total: 0 }));
    
    moodEntries.forEach(e => {
      if (e.date) {
        const day = getDay(new Date(e.date));
        byDay[day].total++;
        if (['joyful', 'happy', 'calm'].includes(e.primary_mood)) {
          byDay[day].positive++;
        } else if (['anxious', 'sad', 'stressed', 'angry'].includes(e.primary_mood)) {
          byDay[day].negative++;
        }
      }
    });

    const dayNames = language === 'fr' 
      ? ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return byDay.map((data, idx) => ({
      day: dayNames[idx],
      negative: data.total > 0 ? ((data.negative / data.total) * 100).toFixed(0) : 0,
      total: data.total
    }));
  }, [moodEntries, language]);

  // Peak hours
  const peakHoursData = useMemo(() => {
    const byHour = Array(24).fill(0);
    
    moodEntries.forEach(e => {
      if (e.created_date) {
        const hour = new Date(e.created_date).getHours();
        byHour[hour]++;
      }
    });

    return byHour.map((count, hour) => ({
      hour: `${hour}h`,
      entries: count
    }));
  }, [moodEntries]);

  // ============ COMORBIDITY ANALYSIS ============
  
  const comorbidityData = useMemo(() => {
    const userConditions = {};
    
    assessments.forEach(a => {
      const user = a.created_by || 'anon';
      if (!userConditions[user]) userConditions[user] = new Set();
      userConditions[user].add(a.assessment_type);
    });

    let anxietyOnly = 0, depressionOnly = 0, stressOnly = 0;
    let anxietyDepression = 0, anxietyStress = 0, depressionStress = 0;
    let allThree = 0;

    Object.values(userConditions).forEach(conditions => {
      const hasAnxiety = conditions.has('GAD-7');
      const hasDepression = conditions.has('PHQ-9');
      const hasStress = conditions.has('PSS');

      if (hasAnxiety && hasDepression && hasStress) allThree++;
      else if (hasAnxiety && hasDepression) anxietyDepression++;
      else if (hasAnxiety && hasStress) anxietyStress++;
      else if (hasDepression && hasStress) depressionStress++;
      else if (hasAnxiety) anxietyOnly++;
      else if (hasDepression) depressionOnly++;
      else if (hasStress) stressOnly++;
    });

    return [
      { name: language === 'fr' ? 'Anxiété seule' : 'Anxiety only', value: anxietyOnly, color: '#8b5cf6' },
      { name: language === 'fr' ? 'Dépression seule' : 'Depression only', value: depressionOnly, color: '#3b82f6' },
      { name: language === 'fr' ? 'Stress seul' : 'Stress only', value: stressOnly, color: '#f97316' },
      { name: language === 'fr' ? 'Anxiété + Dépression' : 'Anxiety + Depression', value: anxietyDepression, color: '#ec4899' },
      { name: language === 'fr' ? 'Les 3 conditions' : 'All 3 conditions', value: allThree, color: '#ef4444' }
    ];
  }, [assessments, language]);

  // ============ TREATMENT GAP ============
  
  const treatmentGap = useMemo(() => {
    // Users with severe assessments
    const severeUsers = new Set();
    assessments.forEach(a => {
      if (a.severity_level === 'severe' || a.severity_level === 'moderately_severe') {
        severeUsers.add(a.created_by);
      }
    });

    // Users with appointments
    const treatedUsers = new Set();
    appointments.forEach(apt => {
      if (apt.status === 'completed') {
        treatedUsers.add(apt.patient_email);
      }
    });

    // Severe users who received treatment
    const treatedSevere = [...severeUsers].filter(u => treatedUsers.has(u)).length;
    const untreatedSevere = severeUsers.size - treatedSevere;

    return {
      severeTotal: severeUsers.size,
      treated: treatedSevere,
      untreated: untreatedSevere,
      treatmentRate: severeUsers.size > 0 ? ((treatedSevere / severeUsers.size) * 100).toFixed(1) : 0,
      gap: severeUsers.size > 0 ? ((untreatedSevere / severeUsers.size) * 100).toFixed(1) : 0
    };
  }, [assessments, appointments]);

  // Crisis alerts (severe cases by region)
  const crisisAlerts = useMemo(() => {
    const alertsByCountry = {};
    
    assessments.forEach(a => {
      if (a.severity_level === 'severe') {
        const user = users.find(u => u.email === a.created_by);
        const country = user?.country || 'Unknown';
        alertsByCountry[country] = (alertsByCountry[country] || 0) + 1;
      }
    });

    return Object.entries(alertsByCountry)
      .map(([code, count]) => ({
        country: countryNames[code]?.name || code,
        flag: countryNames[code]?.flag || '🌍',
        alerts: count
      }))
      .sort((a, b) => b.alerts - a.alerts)
      .slice(0, 5);
  }, [assessments, users]);

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "blue", alert }) => (
    <Card className={`border-none shadow-lg ${alert ? 'ring-2 ring-red-500' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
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
      <Card className="border-none shadow-lg bg-gradient-to-r from-blue-50 to-cyan-50">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Globe className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="font-bold text-blue-800">{t.title}</p>
            <p className="text-sm text-blue-600">{t.subtitle}</p>
          </div>
          <Badge className="ml-auto bg-blue-100 text-blue-700">
            {language === 'fr' ? 'Santé Publique' : 'Public Health'}
          </Badge>
        </CardContent>
      </Card>

      {/* Key Prevalence Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {prevalenceData.map((item, idx) => (
          <StatCard 
            key={idx}
            icon={idx === 0 ? Brain : idx === 1 ? Heart : Activity} 
            title={item.condition} 
            value={`${item.prevalence}%`}
            subtitle={`${item.count} ${language === 'fr' ? 'évaluations' : 'assessments'}`}
            color={idx === 0 ? 'purple' : idx === 1 ? 'blue' : 'orange'}
          />
        ))}
        <StatCard 
          icon={AlertTriangle} 
          title={t.treatmentGap} 
          value={`${treatmentGap.gap}%`}
          subtitle={`${treatmentGap.untreated} ${language === 'fr' ? 'non traités' : 'untreated'}`}
          color="red"
          alert={parseFloat(treatmentGap.gap) > 50}
        />
      </div>

      {/* Geographic Distribution */}
      <MobileMetricSummary
        title={t.geographicDistribution}
        items={[
          ...prevalenceData.map((item) => ({
            label: item.condition,
            value: `${item.prevalence}%`,
          })),
          { label: t.treatmentGap, value: `${treatmentGap.gap}%` },
        ]}
      />

      <Card className="border-none shadow-lg hidden md:block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-500" />
            {t.geographicDistribution}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              {geographicData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{item.flag}</span>
                    <span className="font-medium">{item.country}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-bold">{item.users}</p>
                      <p className="text-xs text-gray-500">{item.percentage}%</p>
                    </div>
                    {parseFloat(item.severityRate) > 30 && (
                      <Badge className="bg-red-100 text-red-700 text-xs">
                        {item.severityRate}% {language === 'fr' ? 'sévère' : 'severe'}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={geographicData.slice(0, 6)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="country" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="users" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Seasonal Patterns */}
      <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-500" />
              {t.monthlyTrends}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={seasonalData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="negative" stroke="#ef4444" fill="#fca5a5" name={language === 'fr' ? '% Négatif' : '% Negative'} />
                <Area type="monotone" dataKey="positive" stroke="#10b981" fill="#6ee7b7" name={language === 'fr' ? '% Positif' : '% Positive'} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-yellow-500" />
              {t.weeklyPatterns}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="negative" fill="#f97316" name={language === 'fr' ? '% Humeur négative' : '% Negative mood'} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Peak Hours & Comorbidity */}
      <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-500" />
              {t.peakHours}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" interval={2} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="entries" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-pink-500" />
              {t.comorbidityMatrix}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={comorbidityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {comorbidityData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Crisis Alerts */}
      {crisisAlerts.length > 0 && (
        <Card className="border-none shadow-lg border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              {t.crisisAlerts}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {crisisAlerts.map((alert, idx) => (
                <div key={idx} className="p-4 bg-red-50 rounded-xl text-center">
                  <span className="text-2xl">{alert.flag}</span>
                  <p className="font-medium text-sm mt-2">{alert.country}</p>
                  <p className="text-2xl font-bold text-red-600">{alert.alerts}</p>
                  <p className="text-xs text-red-500">{language === 'fr' ? 'cas sévères' : 'severe cases'}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Treatment Gap Analysis */}
      <Card className="border-none shadow-lg hidden md:block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-orange-500" />
            {t.treatmentGap}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-3xl font-bold text-gray-700">{treatmentGap.severeTotal}</p>
              <p className="text-sm text-gray-600">{t.populationAtRisk}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl text-center">
              <p className="text-3xl font-bold text-green-700">{treatmentGap.treated}</p>
              <p className="text-sm text-green-600">{language === 'fr' ? 'Traités' : 'Treated'}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-xl text-center">
              <p className="text-3xl font-bold text-red-700">{treatmentGap.untreated}</p>
              <p className="text-sm text-red-600">{language === 'fr' ? 'Non traités' : 'Untreated'}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-xl text-center">
              <p className="text-3xl font-bold text-orange-700">{treatmentGap.gap}%</p>
              <p className="text-sm text-orange-600">{t.treatmentGap}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}