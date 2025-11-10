import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Users, Star, Clock, Calendar } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const translations = {
  fr: {
    title: "Statistiques de pratique",
    totalConsultations: "Consultations totales",
    activePatients: "Patients actifs",
    averageRating: "Note moyenne",
    thisMonth: "Ce mois-ci",
    sessionTypes: "Types de sessions",
    completionRate: "Taux de présence"
  },
  en: {
    title: "Practice Statistics",
    totalConsultations: "Total Consultations",
    activePatients: "Active Patients",
    averageRating: "Average Rating",
    thisMonth: "This Month",
    sessionTypes: "Session Types",
    completionRate: "Attendance Rate"
  }
};

const sessionTypeColors = {
  video: "#3B82F6",
  phone: "#10B981",
  chat: "#8B5CF6",
  in_person: "#F59E0B"
};

export default function PracticeStats({ appointments, patients, therapistProfile, language }) {
  const t = translations[language];

  const completedAppointments = appointments.filter(apt => apt.status === 'completed');
  const thisMonthAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.session_date);
    const now = new Date();
    return aptDate.getMonth() === now.getMonth() && aptDate.getFullYear() === now.getFullYear();
  });

  const completionRate = appointments.length > 0
    ? Math.round((completedAppointments.length / appointments.length) * 100)
    : 0;

  // Session types distribution
  const sessionTypeCount = {};
  completedAppointments.forEach(apt => {
    sessionTypeCount[apt.session_type] = (sessionTypeCount[apt.session_type] || 0) + 1;
  });

  const sessionTypePieData = Object.entries(sessionTypeCount).map(([type, count]) => ({
    name: type,
    value: count
  }));

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-orange-600" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-4 text-center">
              <Calendar className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{completedAppointments.length}</p>
              <p className="text-xs text-gray-600">{t.totalConsultations}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-4 text-center">
              <Users className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{patients.length}</p>
              <p className="text-xs text-gray-600">{t.activePatients}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-50 to-orange-50">
            <CardContent className="p-4 text-center">
              <Star className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {therapistProfile?.rating?.toFixed(1) || "N/A"}
              </p>
              <p className="text-xs text-gray-600">{t.averageRating}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{completionRate}%</p>
              <p className="text-xs text-gray-600">{t.completionRate}</p>
            </CardContent>
          </Card>
        </div>

        {/* This Month */}
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-600 mb-1">{t.thisMonth}</p>
            <p className="text-3xl font-bold text-indigo-600">{thisMonthAppointments.length}</p>
            <p className="text-xs text-gray-500">consultations</p>
          </CardContent>
        </Card>

        {/* Session Types Distribution */}
        {sessionTypePieData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">{t.sessionTypes}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie
                    data={sessionTypePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {sessionTypePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={sessionTypeColors[entry.name] || '#9CA3AF'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {sessionTypePieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-2 text-xs">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: sessionTypeColors[entry.name] }}
                    />
                    <span className="text-gray-600">{entry.name}: {entry.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}