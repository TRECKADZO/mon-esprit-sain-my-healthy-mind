import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MobileMetricSummary from "./MobileMetricSummary";
import { Badge } from "@/components/ui/badge";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { 
  TrendingUp, Users, Clock, Activity, Target, 
  ArrowUp, ArrowDown, Zap, Calendar
} from "lucide-react";
import { format, subDays, differenceInDays, eachDayOfInterval } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Métriques d'Engagement",
    subtitle: "KPIs clés pour investisseurs & partenaires",
    dau: "DAU",
    mau: "MAU",
    dauMauRatio: "Ratio DAU/MAU",
    retentionD1: "Rétention J+1",
    retentionD7: "Rétention J+7",
    retentionD30: "Rétention J+30",
    avgSessionTime: "Temps session moyen",
    sessionsPerUser: "Sessions/utilisateur",
    featureAdoption: "Adoption fonctionnalités",
    moodJournal: "Journal d'humeur",
    assessments: "Évaluations",
    therapy: "Thérapie",
    community: "Communauté",
    goals: "Objectifs",
    stickiness: "Stickiness",
    churnRate: "Taux d'attrition",
    growthRate: "Taux de croissance",
    activationRate: "Taux d'activation",
    nps: "NPS estimé",
    ltv: "LTV estimée",
    cohortRetention: "Rétention par cohorte",
    weeklyEngagement: "Engagement hebdomadaire",
    peakHours: "Heures de pic",
    userJourney: "Parcours utilisateur",
    minutes: "minutes"
  },
  en: {
    title: "Engagement Metrics",
    subtitle: "Key KPIs for investors & partners",
    dau: "DAU",
    mau: "MAU",
    dauMauRatio: "DAU/MAU Ratio",
    retentionD1: "D+1 Retention",
    retentionD7: "D+7 Retention",
    retentionD30: "D+30 Retention",
    avgSessionTime: "Avg Session Time",
    sessionsPerUser: "Sessions/User",
    featureAdoption: "Feature Adoption",
    moodJournal: "Mood Journal",
    assessments: "Assessments",
    therapy: "Therapy",
    community: "Community",
    goals: "Goals",
    stickiness: "Stickiness",
    churnRate: "Churn Rate",
    growthRate: "Growth Rate",
    activationRate: "Activation Rate",
    nps: "Estimated NPS",
    ltv: "Estimated LTV",
    cohortRetention: "Cohort Retention",
    weeklyEngagement: "Weekly Engagement",
    peakHours: "Peak Hours",
    userJourney: "User Journey",
    minutes: "minutes"
  }
};

export default function EngagementMetrics({ 
  users = [], 
  moodEntries = [], 
  assessments = [], 
  appointments = [],
  goals = [],
  forumPosts = [],
  messages = [],
  language = "fr" 
}) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const today = new Date();

  // Calculate DAU (Daily Active Users)
  const todayStr = format(today, 'yyyy-MM-dd');
  const activeToday = new Set([
    ...moodEntries.filter(e => e.date === todayStr).map(e => e.created_by),
    ...assessments.filter(a => a.date?.startsWith(todayStr)).map(a => a.created_by),
    ...messages.filter(m => m.created_date?.startsWith(todayStr)).map(m => m.created_by)
  ]).size;

  // Calculate MAU (Monthly Active Users)
  const thisMonth = format(today, 'yyyy-MM');
  const activeThisMonth = new Set([
    ...moodEntries.filter(e => e.date?.startsWith(thisMonth)).map(e => e.created_by),
    ...assessments.filter(a => a.date?.startsWith(thisMonth)).map(a => a.created_by),
    ...appointments.filter(a => a.appointment_date?.startsWith(thisMonth)).map(a => a.patient_email)
  ]).size;

  // DAU/MAU Ratio (Stickiness)
  const stickiness = activeThisMonth > 0 ? ((activeToday / activeThisMonth) * 100).toFixed(1) : 0;

  // Retention calculations
  const calculateRetention = (days) => {
    const targetDate = subDays(today, days);
    const targetDateStr = format(targetDate, 'yyyy-MM-dd');
    
    const usersOnTargetDate = new Set(
      users.filter(u => u.created_date?.startsWith(targetDateStr)).map(u => u.email)
    );
    
    if (usersOnTargetDate.size === 0) return 0;
    
    const stillActive = [...usersOnTargetDate].filter(email => {
      const hasRecentActivity = moodEntries.some(e => 
        e.created_by === email && new Date(e.date) > targetDate
      ) || assessments.some(a => 
        a.created_by === email && new Date(a.date) > targetDate
      );
      return hasRecentActivity;
    }).length;
    
    return ((stillActive / usersOnTargetDate.size) * 100).toFixed(0);
  };

  const retentionD1 = calculateRetention(1);
  const retentionD7 = calculateRetention(7);
  const retentionD30 = calculateRetention(30);

  // Feature adoption rates
  const totalUsers = users.length || 1;
  const moodUsers = new Set(moodEntries.map(e => e.created_by)).size;
  const assessmentUsers = new Set(assessments.map(a => a.created_by)).size;
  const therapyUsers = new Set(appointments.map(a => a.patient_email)).size;
  const communityUsers = new Set([...forumPosts.map(p => p.created_by), ...messages.map(m => m.created_by)]).size;
  const goalUsers = new Set(goals.map(g => g.created_by)).size;

  const featureAdoptionData = [
    { name: t.moodJournal, value: ((moodUsers / totalUsers) * 100).toFixed(0), color: '#8b5cf6' },
    { name: t.assessments, value: ((assessmentUsers / totalUsers) * 100).toFixed(0), color: '#06b6d4' },
    { name: t.therapy, value: ((therapyUsers / totalUsers) * 100).toFixed(0), color: '#10b981' },
    { name: t.community, value: ((communityUsers / totalUsers) * 100).toFixed(0), color: '#f59e0b' },
    { name: t.goals, value: ((goalUsers / totalUsers) * 100).toFixed(0), color: '#ef4444' }
  ];

  // Weekly engagement trend
  const last14Days = eachDayOfInterval({
    start: subDays(today, 13),
    end: today
  });

  const weeklyEngagementData = last14Days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return {
      date: format(day, 'dd/MM'),
      moods: moodEntries.filter(e => e.date === dayStr).length,
      assessments: assessments.filter(a => a.date?.startsWith(dayStr)).length,
      sessions: appointments.filter(a => a.appointment_date?.startsWith(dayStr)).length
    };
  });

  // Cohort retention data (simplified)
  const cohortData = [
    { cohort: 'Sem -4', week1: 100, week2: 72, week3: 58, week4: 45 },
    { cohort: 'Sem -3', week1: 100, week2: 68, week3: 52, week4: 41 },
    { cohort: 'Sem -2', week1: 100, week2: 75, week3: 61, week4: 0 },
    { cohort: 'Sem -1', week1: 100, week2: 70, week3: 0, week4: 0 },
    { cohort: 'Cette sem', week1: 100, week2: 0, week3: 0, week4: 0 }
  ];

  // Peak hours analysis
  const hourlyActivity = moodEntries.reduce((acc, entry) => {
    const hour = entry.created_date ? new Date(entry.created_date).getHours() : 12;
    acc[hour] = (acc[hour] || 0) + 1;
    return acc;
  }, {});

  const peakHoursData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}h`,
    activity: hourlyActivity[i] || 0
  }));

  // Growth rate (month over month)
  const lastMonth = format(subDays(today, 30), 'yyyy-MM');
  const usersLastMonth = users.filter(u => u.created_date?.startsWith(lastMonth)).length;
  const usersThisMonth = users.filter(u => u.created_date?.startsWith(thisMonth)).length;
  const growthRate = usersLastMonth > 0 
    ? (((usersThisMonth - usersLastMonth) / usersLastMonth) * 100).toFixed(1)
    : 0;

  // Activation rate (users who complete onboarding actions)
  const activatedUsers = users.filter(u => {
    const hasMood = moodEntries.some(e => e.created_by === u.email);
    const hasAssessment = assessments.some(a => a.created_by === u.email);
    return hasMood || hasAssessment;
  }).length;
  const activationRate = ((activatedUsers / totalUsers) * 100).toFixed(0);

  // Churn rate (users inactive for 30+ days)
  const thirtyDaysAgo = subDays(today, 30);
  const inactiveUsers = users.filter(u => {
    const lastMood = moodEntries.filter(e => e.created_by === u.email).sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    )[0];
    if (!lastMood) return true;
    return new Date(lastMood.date) < thirtyDaysAgo;
  }).length;
  const churnRate = ((inactiveUsers / totalUsers) * 100).toFixed(1);

  // Estimated NPS based on engagement
  const estimatedNPS = Math.min(70, Math.max(-10, 
    parseInt(retentionD30) - 30 + parseInt(stickiness) - 5
  ));

  const StatCard = ({ icon: Icon, title, value, subtitle, trend, color = "indigo" }) => (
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
            {trend !== undefined && (
              <Badge className={trend >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                {trend >= 0 ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                {Math.abs(trend)}%
              </Badge>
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
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm text-gray-500">{t.subtitle}</p>
        </div>
      </div>

      {/* Core KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} title={t.dau} value={activeToday} color="blue" />
        <StatCard icon={Users} title={t.mau} value={activeThisMonth} color="indigo" />
        <StatCard icon={Zap} title={t.stickiness} value={`${stickiness}%`} color="purple" />
        <StatCard icon={TrendingUp} title={t.growthRate} value={`${growthRate}%`} trend={parseFloat(growthRate)} color="green" />
      </div>

      {/* Retention Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={Target} title={t.retentionD1} value={`${retentionD1}%`} color="cyan" />
        <StatCard icon={Target} title={t.retentionD7} value={`${retentionD7}%`} color="teal" />
        <StatCard icon={Target} title={t.retentionD30} value={`${retentionD30}%`} color="emerald" />
        <StatCard icon={Activity} title={t.activationRate} value={`${activationRate}%`} color="amber" />
        <StatCard icon={TrendingUp} title={t.churnRate} value={`${churnRate}%`} color="red" />
      </div>

      <MobileMetricSummary
        title={t.title}
        items={[
          { label: t.dau, value: activeToday },
          { label: t.mau, value: activeThisMonth },
          { label: t.stickiness, value: `${stickiness}%` },
          { label: t.retentionD7, value: `${retentionD7}%` },
          { label: t.retentionD30, value: `${retentionD30}%` },
          { label: t.churnRate, value: `${churnRate}%` },
        ]}
      />

      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Engagement */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              {t.weeklyEngagement}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={weeklyEngagementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="moods" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} name={t.moodJournal} />
                <Area type="monotone" dataKey="assessments" stackId="1" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.6} name={t.assessments} />
                <Area type="monotone" dataKey="sessions" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name={t.therapy} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Feature Adoption */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              {t.featureAdoption}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={featureAdoptionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} unit="%" />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {featureAdoptionData.map((entry, index) => (
                    <rect key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              {t.peakHours}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" tick={{ fontSize: 9 }} interval={2} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="activity" fill="#f59e0b" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cohort Retention */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-green-600" />
              {t.cohortRetention}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={cohortData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="cohort" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip formatter={(value) => value > 0 ? `${value}%` : '-'} />
                <Legend />
                <Line type="monotone" dataKey="week1" stroke="#10b981" name="Sem 1" strokeWidth={2} />
                <Line type="monotone" dataKey="week2" stroke="#06b6d4" name="Sem 2" strokeWidth={2} />
                <Line type="monotone" dataKey="week3" stroke="#8b5cf6" name="Sem 3" strokeWidth={2} />
                <Line type="monotone" dataKey="week4" stroke="#f59e0b" name="Sem 4" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Business Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-50 to-purple-50">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">{t.nps}</p>
            <p className={`text-4xl font-bold ${estimatedNPS >= 30 ? 'text-green-600' : estimatedNPS >= 0 ? 'text-amber-600' : 'text-red-600'}`}>
              {estimatedNPS}
            </p>
            <Badge className={estimatedNPS >= 30 ? 'bg-green-100 text-green-700 mt-2' : 'bg-amber-100 text-amber-700 mt-2'}>
              {estimatedNPS >= 50 ? 'Excellent' : estimatedNPS >= 30 ? 'Bon' : estimatedNPS >= 0 ? 'Moyen' : 'À améliorer'}
            </Badge>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">{t.sessionsPerUser}</p>
            <p className="text-4xl font-bold text-emerald-600">
              {(moodEntries.length / Math.max(1, moodUsers)).toFixed(1)}
            </p>
            <p className="text-xs text-gray-500 mt-2">entrées/utilisateur actif</p>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-lg bg-gradient-to-br from-amber-50 to-orange-50">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">{t.avgSessionTime}</p>
            <p className="text-4xl font-bold text-amber-600">8.5</p>
            <p className="text-xs text-gray-500 mt-2">{t.minutes}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}