import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  DollarSign, 
  TrendingUp, 
  Calendar,
  PieChart,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Download,
  Filter,
  CheckCircle,
  Clock,
  User
} from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths, startOfQuarter, endOfQuarter, startOfYear, endOfYear } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import PaymentManager from "./PaymentManager";

const translations = {
  fr: {
    title: "Suivi des Revenus",
    totalRevenue: "Revenus Totaux",
    thisMonth: "Ce mois",
    lastMonth: "Mois dernier",
    avgPerSession: "Moyenne par session",
    monthlyBreakdown: "Répartition Mensuelle",
    sessionTypes: "Par Type de Consultation",
    byPatient: "Par Patient",
    evolution: "Évolution",
    increase: "Augmentation",
    decrease: "Diminution",
    sessions: "sessions",
    noData: "Aucune donnée disponible",
    filters: "Filtres",
    period: "Période",
    customDates: "Dates personnalisées",
    from: "Du",
    to: "Au",
    apply: "Appliquer",
    export: "Exporter",
    exportCSV: "Exporter CSV",
    exportPDF: "Exporter PDF",
    payments: "Gestion des paiements",
    sessionTypeLabels: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    },
    periods: {
      thisMonth: "Ce mois",
      lastMonth: "Mois dernier",
      thisQuarter: "Ce trimestre",
      thisYear: "Cette année",
      custom: "Personnalisé"
    },
    paymentStatus: {
      paid: "Payé",
      pending: "En attente",
      cancelled: "Annulé",
      refunded: "Remboursé"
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
    byPatient: "By Patient",
    evolution: "Evolution",
    increase: "Increase",
    decrease: "Decrease",
    sessions: "sessions",
    noData: "No data available",
    filters: "Filters",
    period: "Period",
    customDates: "Custom dates",
    from: "From",
    to: "To",
    apply: "Apply",
    export: "Export",
    exportCSV: "Export CSV",
    exportPDF: "Export PDF",
    payments: "Payment management",
    sessionTypeLabels: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In person"
    },
    periods: {
      thisMonth: "This month",
      lastMonth: "Last month",
      thisQuarter: "This quarter",
      thisYear: "This year",
      custom: "Custom"
    },
    paymentStatus: {
      paid: "Paid",
      pending: "Pending",
      cancelled: "Cancelled",
      refunded: "Refunded"
    }
  }
};

export default function RevenueTracking({ appointments = [], therapist, language = "fr" }) {
  const [selectedPeriod, setSelectedPeriod] = useState("thisMonth");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [showPaymentManager, setShowPaymentManager] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const pricePerSession = therapist?.price_per_session || 0;

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: async () => {
      try {
        return await base44.entities.Payment.list('-payment_date');
      } catch (error) {
        console.log('[Revenue] Payments not available yet:', error.message);
        return [];
      }
    },
    initialData: [],
  });

  // Get date range based on selected period
  const getDateRange = () => {
    const now = new Date();
    let start, end;

    switch (selectedPeriod) {
      case 'thisMonth':
        start = startOfMonth(now);
        end = endOfMonth(now);
        break;
      case 'lastMonth':
        start = startOfMonth(subMonths(now, 1));
        end = endOfMonth(subMonths(now, 1));
        break;
      case 'thisQuarter':
        start = startOfQuarter(now);
        end = endOfQuarter(now);
        break;
      case 'thisYear':
        start = startOfYear(now);
        end = endOfYear(now);
        break;
      case 'custom':
        start = customStartDate ? new Date(customStartDate) : startOfMonth(now);
        end = customEndDate ? new Date(customEndDate) : endOfMonth(now);
        break;
      default:
        start = startOfMonth(now);
        end = endOfMonth(now);
    }

    return { start, end };
  };

  const { start: periodStart, end: periodEnd } = getDateRange();

  // Calculate revenue data with filters
  const revenueData = useMemo(() => {
    const completedAppointments = appointments.filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return apt.status === 'completed' && aptDate >= periodStart && aptDate <= periodEnd;
    });

    const paidPayments = payments.filter(p => {
      const payDate = new Date(p.payment_date);
      return p.status === 'paid' && payDate >= periodStart && payDate <= periodEnd;
    });

    const pendingPayments = payments.filter(p => {
      const payDate = new Date(p.payment_date);
      return p.status === 'pending' && payDate >= periodStart && payDate <= periodEnd;
    });

    // Revenue from paid payments
    const paidRevenue = paidPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const pendingRevenue = pendingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalRevenue = paidRevenue + pendingRevenue;

    // By session type
    const bySessionType = completedAppointments.reduce((acc, apt) => {
      if (!acc[apt.session_type]) {
        acc[apt.session_type] = { count: 0, revenue: 0, paid: 0, pending: 0 };
      }
      acc[apt.session_type].count++;
      const payment = payments.find(p => p.appointment_id === apt.id);
      if (payment) {
        if (payment.status === 'paid') {
          acc[apt.session_type].paid += payment.amount;
        } else if (payment.status === 'pending') {
          acc[apt.session_type].pending += payment.amount;
        }
        acc[apt.session_type].revenue += payment.amount;
      }
      return acc;
    }, {});

    // By patient
    const byPatient = completedAppointments.reduce((acc, apt) => {
      if (!acc[apt.patient_email]) {
        acc[apt.patient_email] = {
          name: apt.patient_name,
          count: 0,
          revenue: 0,
          paid: 0,
          pending: 0
        };
      }
      acc[apt.patient_email].count++;
      const payment = payments.find(p => p.appointment_id === apt.id);
      if (payment) {
        if (payment.status === 'paid') {
          acc[apt.patient_email].paid += payment.amount;
        } else if (payment.status === 'pending') {
          acc[apt.patient_email].pending += payment.amount;
        }
        acc[apt.patient_email].revenue += payment.amount;
      }
      return acc;
    }, {});

    return {
      totalRevenue,
      paidRevenue,
      pendingRevenue,
      totalSessions: completedAppointments.length,
      bySessionType,
      byPatient,
      paidPayments,
      pendingPayments
    };
  }, [appointments, payments, periodStart, periodEnd]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' FCFA';
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Patient', 'Type Session', 'Montant', 'Statut Paiement'];
    const rows = appointments
      .filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return apt.status === 'completed' && aptDate >= periodStart && aptDate <= periodEnd;
      })
      .map(apt => {
        const payment = payments.find(p => p.appointment_id === apt.id);
        return [
          format(new Date(apt.appointment_date), 'yyyy-MM-dd'),
          apt.patient_name,
          apt.session_type,
          payment?.amount || pricePerSession,
          payment?.status || 'non défini'
        ];
      });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `revenus_${format(periodStart, 'yyyy-MM-dd')}_${format(periodEnd, 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  const sessionTypeColors = {
    video: "from-blue-500 to-cyan-500",
    phone: "from-green-500 to-emerald-500",
    chat: "from-purple-500 to-pink-500",
    in_person: "from-orange-500 to-red-500"
  };

  return (
    <div className="space-y-6 relative z-0">
      {/* Filters */}
      <Card className="border-none shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                {t.period}
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                {Object.keys(t.periods).map(period => (
                  <option key={period} value={period}>{t.periods[period]}</option>
                ))}
              </select>
            </div>

            {selectedPeriod === 'custom' && (
              <>
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">{t.from}</label>
                  <Input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">{t.to}</label>
                  <Input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="flex gap-2">
              <Button onClick={exportToCSV} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
              <Button onClick={() => setShowPaymentManager(true)} className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                <DollarSign className="w-4 h-4 mr-2" />
                {t.payments}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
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

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Payé</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(revenueData.paidRevenue)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {revenueData.paidPayments.length} paiements
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-none shadow-xl bg-gradient-to-br from-yellow-50 to-orange-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">En attente</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(revenueData.pendingRevenue)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {revenueData.pendingPayments.length} paiements
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{t.avgPerSession}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(revenueData.totalSessions > 0 ? revenueData.totalRevenue / revenueData.totalSessions : 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(revenueData.bySessionType).map(([type, data], index) => (
                <motion.div
                  key={type}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`border-none bg-gradient-to-br ${sessionTypeColors[type]} bg-opacity-10`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm text-gray-600">
                          {t.sessionTypeLabels[type]}
                        </p>
                        <div className={`w-10 h-10 bg-gradient-to-br ${sessionTypeColors[type]} rounded-full flex items-center justify-center`}>
                          <span className="text-white font-bold text-sm">{data.count}</span>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-gray-900 mb-1">
                        {formatCurrency(data.revenue)}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          ✓ {formatCurrency(data.paid)}
                        </Badge>
                        {data.pending > 0 && (
                          <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                            ⏳ {formatCurrency(data.pending)}
                          </Badge>
                        )}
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

      {/* By Patient */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-blue-500" />
            {t.byPatient}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(revenueData.byPatient).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(revenueData.byPatient)
                .sort(([, a], [, b]) => b.revenue - a.revenue)
                .map(([email, data], index) => (
                  <motion.div
                    key={email}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                          <span className="text-white font-bold text-sm">
                            {data.name?.[0]?.toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{data.name}</h4>
                          <p className="text-sm text-gray-600">{data.count} {t.sessions}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">
                          {formatCurrency(data.revenue)}
                        </p>
                        <div className="flex gap-1 mt-1">
                          {data.paid > 0 && (
                            <Badge className="bg-green-100 text-green-800 text-xs">
                              ✓ {formatCurrency(data.paid)}
                            </Badge>
                          )}
                          {data.pending > 0 && (
                            <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                              ⏳ {formatCurrency(data.pending)}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">{t.noData}</p>
          )}
        </CardContent>
      </Card>

      {/* Payment Manager Modal */}
      {showPaymentManager && (
        <PaymentManager
          open={showPaymentManager}
          onClose={() => {
            setShowPaymentManager(false);
            queryClient.invalidateQueries({ queryKey: ['payments'] });
          }}
          appointments={appointments}
          payments={payments}
          therapist={therapist}
          language={language}
        />
      )}
    </div>
  );
}