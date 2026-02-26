import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  Users, 
  Clock, 
  Star, 
  Calendar,
  Video,
  Phone,
  MessageCircle,
  MapPin
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Analyses Avancées",
    dateRange: "Période",
    last7Days: "7 derniers jours",
    last30Days: "30 derniers jours",
    last3Months: "3 derniers mois",
    last6Months: "6 derniers mois",
    thisYear: "Cette année",
    retentionRate: "Taux de rétention",
    avgSessionDuration: "Durée moyenne",
    patientSatisfaction: "Satisfaction",
    newPatients: "Nouveaux patients",
    sessionTypeDistribution: "Répartition des types de session",
    patientRetentionTrend: "Tendance de rétention",
    satisfactionTrend: "Évolution satisfaction",
    sessionDurationTrend: "Durée des sessions",
    weeklyActivity: "Activité hebdomadaire",
    topMetrics: "Métriques clés",
    minutes: "min",
    patients: "patients",
    sessions: "séances",
    sessionTypes: {
      video: "Visioconférence",
      phone: "Téléphone",
      chat: "Chat/Messages",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "Advanced Analytics",
    dateRange: "Period",
    last7Days: "Last 7 days",
    last30Days: "Last 30 days",
    last3Months: "Last 3 months",
    last6Months: "Last 6 months",
    thisYear: "This year",
    retentionRate: "Retention rate",
    avgSessionDuration: "Avg duration",
    patientSatisfaction: "Satisfaction",
    newPatients: "New patients",
    sessionTypeDistribution: "Session type distribution",
    patientRetentionTrend: "Retention trend",
    satisfactionTrend: "Satisfaction trend",
    sessionDurationTrend: "Session duration",
    weeklyActivity: "Weekly activity",
    topMetrics: "Key metrics",
    minutes: "min",
    patients: "patients",
    sessions: "sessions",
    sessionTypes: {
      video: "Video call",
      phone: "Phone",
      chat: "Chat/Messages",
      in_person: "In-person"
    }
  }
};

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export default function AdvancedAnalytics({ appointments, patients, language }) {
  const [dateRange, setDateRange] = useState("30");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Filter appointments by date range
  const getFilteredAppointments = () => {
    const now = new Date();
    let startDate;

    switch(dateRange) {
      case "7":
        startDate = subDays(now, 7);
        break;
      case "30":
        startDate = subDays(now, 30);
        break;
      case "90":
        startDate = subMonths(now, 3);
        break;
      case "180":
        startDate = subMonths(now, 6);
        break;
      case "365":
        startDate = subMonths(now, 12);
        break;
      default:
        startDate = subDays(now, 30);
    }

    return appointments.filter(apt => new Date(apt.appointment_date) >= startDate);
  };

  const filteredAppointments = getFilteredAppointments();

  // Calculate retention rate
  const calculateRetentionRate = () => {
    const patientAppointmentCounts = {};
    filteredAppointments.forEach(apt => {
      if (apt.status === 'completed') {
        patientAppointmentCounts[apt.patient_email] = (patientAppointmentCounts[apt.patient_email] || 0) + 1;
      }
    });

    const patientsWithMultipleSessions = Object.values(patientAppointmentCounts).filter(count => count > 1).length;
    const totalPatients = Object.keys(patientAppointmentCounts).length;

    return totalPatients > 0 ? ((patientsWithMultipleSessions / totalPatients) * 100).toFixed(1) : 0;
  };

  // Calculate average session duration
  const calculateAvgDuration = () => {
    const completedSessions = filteredAppointments.filter(apt => apt.status === 'completed');
    if (completedSessions.length === 0) return 0;
    
    const totalDuration = completedSessions.reduce((sum, apt) => sum + (apt.duration_minutes || 60), 0);
    return Math.round(totalDuration / completedSessions.length);
  };

  // Calculate patient satisfaction (mock data based on completion rate)
  const calculateSatisfaction = () => {
    const completedSessions = filteredAppointments.filter(apt => apt.status === 'completed').length;
    const totalSessions = filteredAppointments.filter(apt => 
      apt.status !== 'cancelled' && new Date(apt.appointment_date) < new Date()
    ).length;
    
    if (totalSessions === 0) return 0;
    const completionRate = (completedSessions / totalSessions) * 100;
    return (4.2 + (completionRate / 100) * 0.8).toFixed(1); // Mock calculation
  };

  // Count new patients
  const countNewPatients = () => {
    const uniquePatients = new Set();
    filteredAppointments.forEach(apt => {
      uniquePatients.add(apt.patient_email);
    });
    return uniquePatients.size;
  };

  // Session type distribution
  const sessionTypeData = [
    { 
      name: t.sessionTypes.video, 
      value: filteredAppointments.filter(apt => apt.session_type === 'video').length,
      icon: Video
    },
    { 
      name: t.sessionTypes.phone, 
      value: filteredAppointments.filter(apt => apt.session_type === 'phone').length,
      icon: Phone
    },
    { 
      name: t.sessionTypes.chat, 
      value: filteredAppointments.filter(apt => apt.session_type === 'chat').length,
      icon: MessageCircle
    },
    { 
      name: t.sessionTypes.in_person, 
      value: filteredAppointments.filter(apt => apt.session_type === 'in_person').length,
      icon: MapPin
    }
  ].filter(item => item.value > 0);

  // Weekly activity data
  const getWeeklyActivityData = () => {
    const weeks = parseInt(dateRange) / 7;
    const data = [];

    for (let i = Math.min(weeks, 12) - 1; i >= 0; i--) {
      const weekStart = subDays(new Date(), i * 7 + 7);
      const weekEnd = subDays(new Date(), i * 7);
      
      const weekAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate >= weekStart && aptDate <= weekEnd;
      });

      data.push({
        week: format(weekStart, 'dd MMM', { locale }),
        sessions: weekAppointments.length,
        completed: weekAppointments.filter(apt => apt.status === 'completed').length
      });
    }

    return data;
  };

  // Retention trend data
  const getRetentionTrendData = () => {
    const months = Math.min(parseInt(dateRange) / 30, 6);
    const data = [];

    for (let i = months - 1; i >= 0; i--) {
      const monthDate = subMonths(new Date(), i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);

      const monthAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate >= monthStart && aptDate <= monthEnd;
      });

      const patientCounts = {};
      monthAppointments.forEach(apt => {
        if (apt.status === 'completed') {
          patientCounts[apt.patient_email] = (patientCounts[apt.patient_email] || 0) + 1;
        }
      });

      const retained = Object.values(patientCounts).filter(count => count > 1).length;
      const total = Object.keys(patientCounts).length;
      const rate = total > 0 ? (retained / total) * 100 : 0;

      data.push({
        month: format(monthDate, 'MMM', { locale }),
        rate: Math.round(rate)
      });
    }

    return data;
  };

  // Satisfaction trend (mock data)
  const getSatisfactionTrendData = () => {
    return getRetentionTrendData().map(item => ({
      month: item.month,
      rating: (4.0 + Math.random() * 1.0).toFixed(1)
    }));
  };

  const retentionRate = calculateRetentionRate();
  const avgDuration = calculateAvgDuration();
  const satisfaction = calculateSatisfaction();
  const newPatients = countNewPatients();
  const weeklyData = getWeeklyActivityData();
  const retentionTrend = getRetentionTrendData();
  const satisfactionTrend = getSatisfactionTrendData();

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-500" />
              {t.title}
            </CardTitle>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="flex h-10 w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="7">{t.last7Days}</option>
              <option value="30">{t.last30Days}</option>
              <option value="90">{t.last3Months}</option>
              <option value="180">{t.last6Months}</option>
              <option value="365">{t.thisYear}</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {/* Top Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-8 h-8 text-blue-600" />
                  <Badge className="bg-blue-500">{retentionRate}%</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.retentionRate}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-8 h-8 text-green-600" />
                  <Badge className="bg-green-500">{avgDuration} {t.minutes}</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.avgSessionDuration}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Star className="w-8 h-8 text-yellow-600" />
                  <Badge className="bg-yellow-500">{satisfaction}/5</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.patientSatisfaction}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Calendar className="w-8 h-8 text-purple-600" />
                  <Badge className="bg-purple-500">{newPatients}</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.newPatients}</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.weeklyActivity}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="sessions" fill="#3B82F6" name={t.sessions} />
                    <Bar dataKey="completed" fill="#10B981" name="Complétés" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Session Type Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.sessionTypeDistribution}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={sessionTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {sessionTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {sessionTypeData.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                        <Icon className="w-4 h-4" style={{ color: COLORS[index] }} />
                        <span className="text-sm">{item.value}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Retention Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.patientRetentionTrend}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={retentionTrend}>
                    <defs>
                      <linearGradient id="retentionGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="rate" 
                      stroke="#3B82F6" 
                      fillOpacity={1} 
                      fill="url(#retentionGradient)"
                      name="Taux (%)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Satisfaction Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.satisfactionTrend}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={satisfactionTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[0, 5]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="rating" 
                      stroke="#F59E0B" 
                      strokeWidth={3}
                      dot={{ r: 6 }}
                      name="Note"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}