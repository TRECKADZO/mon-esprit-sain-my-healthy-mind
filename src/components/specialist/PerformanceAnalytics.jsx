import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Calendar, CheckCircle, Users, Clock, Star, BarChart3 } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format, subDays, startOfMonth, endOfMonth } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Analyses de Performance",
    completionRate: "Taux de complétion",
    avgRating: "Note moyenne",
    responseTime: "Temps de réponse",
    activePatients: "Patients actifs",
    monthlyTrend: "Tendance mensuelle",
    appointmentsByType: "Rendez-vous par type",
    revenueAnalysis: "Analyse des revenus",
    hours: "heures",
    patients: "patients",
    appointments: "RDV",
    thisMonth: "Ce mois",
    lastMonth: "Mois dernier",
    growth: "Croissance",
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "Performance Analytics",
    completionRate: "Completion rate",
    avgRating: "Average rating",
    responseTime: "Response time",
    activePatients: "Active patients",
    monthlyTrend: "Monthly trend",
    appointmentsByType: "Appointments by type",
    revenueAnalysis: "Revenue analysis",
    hours: "hours",
    patients: "patients",
    appointments: "appointments",
    thisMonth: "This month",
    lastMonth: "Last month",
    growth: "Growth",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In-person"
    }
  }
};

const COLORS = ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981'];

export default function PerformanceAnalytics({ appointments, patients, therapistProfile, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Calculate completion rate
  const totalAppointments = appointments.length;
  const completedAppointments = appointments.filter(apt => apt.status === 'completed').length;
  const completionRate = totalAppointments > 0 ? ((completedAppointments / totalAppointments) * 100).toFixed(1) : 0;

  // Calculate average rating
  const avgRating = therapistProfile?.rating || 4.8;

  // Calculate average response time (mock data)
  const avgResponseTime = 2.5;

  // Active patients
  const activePatients = patients.filter(p => p.status === 'active').length;

  // Monthly trend data (last 6 months)
  const monthlyData = [];
  for (let i = 5; i >= 0; i--) {
    const date = subDays(new Date(), i * 30);
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    const monthAppointments = appointments.filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate >= monthStart && aptDate <= monthEnd;
    });
    monthlyData.push({
      month: format(date, 'MMM', { locale }),
      appointments: monthAppointments.length,
      completed: monthAppointments.filter(apt => apt.status === 'completed').length
    });
  }

  // Appointments by type
  const sessionTypeData = [
    { name: t.sessionTypes.video, value: appointments.filter(apt => apt.session_type === 'video').length },
    { name: t.sessionTypes.phone, value: appointments.filter(apt => apt.session_type === 'phone').length },
    { name: t.sessionTypes.chat, value: appointments.filter(apt => apt.session_type === 'chat').length },
    { name: t.sessionTypes.in_person, value: appointments.filter(apt => apt.session_type === 'in_person').length }
  ].filter(item => item.value > 0);

  // This month vs last month
  const thisMonth = appointments.filter(apt => {
    const aptDate = new Date(apt.appointment_date);
    return aptDate >= startOfMonth(new Date()) && aptDate <= endOfMonth(new Date());
  }).length;

  const lastMonth = appointments.filter(apt => {
    const aptDate = new Date(apt.appointment_date);
    const lastMonthStart = startOfMonth(subDays(new Date(), 30));
    const lastMonthEnd = endOfMonth(subDays(new Date(), 30));
    return aptDate >= lastMonthStart && aptDate <= lastMonthEnd;
  }).length;

  const growth = lastMonth > 0 ? (((thisMonth - lastMonth) / lastMonth) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-500" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <Badge className="bg-green-500">{completionRate}%</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.completionRate}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Star className="w-8 h-8 text-yellow-600" />
                  <Badge className="bg-yellow-500">{avgRating}/5</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.avgRating}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-8 h-8 text-blue-600" />
                  <Badge className="bg-blue-500">{avgResponseTime}h</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.responseTime}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-8 h-8 text-purple-600" />
                  <Badge className="bg-purple-500">{activePatients}</Badge>
                </div>
                <p className="text-sm text-gray-600">{t.activePatients}</p>
              </CardContent>
            </Card>
          </div>

          {/* Growth Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-1">{t.thisMonth}</p>
                <p className="text-3xl font-bold text-gray-900">{thisMonth}</p>
                <p className="text-xs text-gray-500">{t.appointments}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-1">{t.lastMonth}</p>
                <p className="text-3xl font-bold text-gray-900">{lastMonth}</p>
                <p className="text-xs text-gray-500">{t.appointments}</p>
              </CardContent>
            </Card>

            <Card className={growth >= 0 ? 'bg-green-50' : 'bg-red-50'}>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-1">{t.growth}</p>
                <p className={`text-3xl font-bold ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {growth > 0 ? '+' : ''}{growth}%
                </p>
                <div className="flex items-center gap-1 text-xs">
                  <TrendingUp className={`w-4 h-4 ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                  <span className={growth >= 0 ? 'text-green-600' : 'text-red-600'}>vs {t.lastMonth.toLowerCase()}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monthly Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.monthlyTrend}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="appointments" stroke="#8B5CF6" strokeWidth={2} name={t.appointments} />
                    <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} name="Complétés" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Appointments by Type */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.appointmentsByType}</CardTitle>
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
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}