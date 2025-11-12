import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  DollarSign, 
  TrendingUp, 
  Calendar,
  PieChart,
  BarChart3,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Suivi des Revenus",
    totalRevenue: "Revenus Totaux",
    thisMonth: "Ce mois",
    lastMonth: "Mois dernier",
    avgPerSession: "Moyenne par session",
    monthlyBreakdown: "Répartition Mensuelle",
    sessionTypes: "Par Type de Consultation",
    evolution: "Évolution",
    increase: "Augmentation",
    decrease: "Diminution",
    sessions: "sessions",
    noData: "Aucune donnée disponible",
    sessionTypeLabels: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "Revenue Tracking",
    totalRevenue: "Total Revenue",
    thisMonth: "This month",
    lastMonth: "Last month",
    avgPerSession: "Average per session",
    monthlyBreakdown: "Monthly Breakdown",
    sessionTypes: "By Session Type",
    evolution: "Evolution",
    increase: "Increase",
    decrease: "Decrease",
    sessions: "sessions",
    noData: "No data available",
    sessionTypeLabels: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In person"
    }
  }
};

export default function RevenueTracking({ appointments = [], therapist, language = "fr" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const pricePerSession = therapist?.price_per_session || 0;

  // Calculate revenue data
  const revenueData = useMemo(() => {
    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const thisMonthEnd = endOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const completedAppointments = appointments.filter(apt => apt.status === 'completed');

    // This month
    const thisMonthAppointments = completedAppointments.filter(apt => {
      const date = new Date(apt.appointment_date);
      return date >= thisMonthStart && date <= thisMonthEnd;
    });
    const thisMonthRevenue = thisMonthAppointments.length * pricePerSession;

    // Last month
    const lastMonthAppointments = completedAppointments.filter(apt => {
      const date = new Date(apt.appointment_date);
      return date >= lastMonthStart && date <= lastMonthEnd;
    });
    const lastMonthRevenue = lastMonthAppointments.length * pricePerSession;

    // Total
    const totalRevenue = completedAppointments.length * pricePerSession;
    const avgPerSession = completedAppointments.length > 0 
      ? totalRevenue / completedAppointments.length 
      : 0;

    // By session type
    const bySessionType = completedAppointments.reduce((acc, apt) => {
      if (!acc[apt.session_type]) {
        acc[apt.session_type] = { count: 0, revenue: 0 };
      }
      acc[apt.session_type].count++;
      acc[apt.session_type].revenue += pricePerSession;
      return acc;
    }, {});

    // Monthly breakdown (last 6 months)
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);
      
      const monthAppointments = completedAppointments.filter(apt => {
        const date = new Date(apt.appointment_date);
        return date >= monthStart && date <= monthEnd;
      });

      monthlyData.push({
        month: format(monthDate, 'MMM yyyy', { locale }),
        count: monthAppointments.length,
        revenue: monthAppointments.length * pricePerSession
      });
    }

    // Calculate trend
    const trend = lastMonthRevenue > 0 
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
      : 0;

    return {
      totalRevenue,
      thisMonthRevenue,
      lastMonthRevenue,
      avgPerSession,
      bySessionType,
      monthlyData,
      trend,
      totalSessions: completedAppointments.length
    };
  }, [appointments, pricePerSession, locale]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' FCFA';
  };

  const sessionTypeColors = {
    video: "from-blue-500 to-cyan-500",
    phone: "from-green-500 to-emerald-500",
    chat: "from-purple-500 to-pink-500",
    in_person: "from-orange-500 to-red-500"
  };

  return (
    <div className="space-y-6">
      {/* Revenue Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-none shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{t.totalRevenue}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(revenueData.totalRevenue)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {revenueData.totalSessions} {t.sessions}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-purple-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{t.thisMonth}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(revenueData.thisMonthRevenue)}
                  </p>
                  {revenueData.trend !== 0 && (
                    <Badge className={`mt-1 ${revenueData.trend > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {revenueData.trend > 0 ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                      {Math.abs(revenueData.trend).toFixed(1)}%
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-none shadow-xl bg-gradient-to-br from-orange-50 to-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{t.avgPerSession}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(revenueData.avgPerSession)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Monthly Breakdown */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            {t.monthlyBreakdown}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {revenueData.monthlyData.length > 0 ? (
            <div className="space-y-3">
              {revenueData.monthlyData.map((month, index) => {
                const maxRevenue = Math.max(...revenueData.monthlyData.map(m => m.revenue));
                const percentage = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;

                return (
                  <motion.div
                    key={month.month}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">{month.month}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-gray-500">{month.count} {t.sessions}</span>
                        <span className="font-bold text-gray-900 min-w-[120px] text-right">
                          {formatCurrency(month.revenue)}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">{t.noData}</p>
          )}
        </CardContent>
      </Card>

      {/* By Session Type */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-purple-500" />
            {t.sessionTypes}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(revenueData.bySessionType).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(revenueData.bySessionType).map(([type, data], index) => (
                <motion.div
                  key={type}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`border-none bg-gradient-to-br ${sessionTypeColors[type]} bg-opacity-10`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">
                            {t.sessionTypeLabels[type]}
                          </p>
                          <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(data.revenue)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {data.count} {t.sessions}
                          </p>
                        </div>
                        <div className={`w-16 h-16 bg-gradient-to-br ${sessionTypeColors[type]} rounded-full flex items-center justify-center`}>
                          <span className="text-white font-bold text-xl">{data.count}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">{t.noData}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}