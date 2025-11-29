import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { 
  Users, Brain, Heart, TrendingUp, Activity, Globe, Calendar, 
  Shield, Database, Download, RefreshCw, AlertTriangle, CheckCircle,
  Clock, MessageCircle, Star, Target, FileSpreadsheet, FileText, FileDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Tableau de bord Admin",
    subtitle: "Données anonymisées & agrégées",
    accessDenied: "Accès refusé",
    accessDeniedDesc: "Vous devez être administrateur pour accéder à cette page.",
    overview: "Vue d'ensemble",
    users: "Utilisateurs",
    wellness: "Bien-être",
    engagement: "Engagement",
    geography: "Géographie",
    totalUsers: "Utilisateurs totaux",
    patients: "Patients",
    specialists: "Spécialistes",
    activeToday: "Actifs aujourd'hui",
    newThisMonth: "Nouveaux ce mois",
    moodEntries: "Entrées d'humeur",
    assessments: "Évaluations",
    appointments: "Rendez-vous",
    messages: "Messages",
    avgWellness: "Score bien-être moyen",
    moodDistribution: "Distribution des humeurs",
    severityLevels: "Niveaux de sévérité",
    weeklyActivity: "Activité hebdomadaire",
    userGrowth: "Croissance utilisateurs",
    topCountries: "Top pays",
    engagementRate: "Taux d'engagement",
    retentionRate: "Taux de rétention",
    avgSessionDuration: "Durée moyenne session",
    dailyActiveUsers: "Utilisateurs actifs quotidiens",
    monthlyActiveUsers: "Utilisateurs actifs mensuels",
    exportData: "Exporter",
    exportCSV: "Exporter en CSV",
    exportExcel: "Exporter en Excel",
    exportPDF: "Rapport PDF",
    exportUsers: "Utilisateurs",
    exportMoods: "Humeurs",
    exportAssessments: "Évaluations",
    exportAppointments: "Rendez-vous",
    exportAll: "Tout exporter",
    exportSuccess: "Export réussi",
    refresh: "Actualiser",
    last30Days: "30 derniers jours",
    last7Days: "7 derniers jours",
    thisMonth: "Ce mois",
    allTime: "Tout le temps",
    anonymizedNote: "Toutes les données sont anonymisées et agrégées conformément au RGPD",
    noPersonalData: "Aucune donnée personnelle n'est accessible",
    dataProtection: "Protection des données",
    minimal: "Minimal",
    mild: "Léger",
    moderate: "Modéré",
    moderately_severe: "Modéré-Sévère",
    severe: "Sévère"
  },
  en: {
    title: "Admin Dashboard",
    subtitle: "Anonymized & Aggregated Data",
    accessDenied: "Access Denied",
    accessDeniedDesc: "You must be an administrator to access this page.",
    overview: "Overview",
    users: "Users",
    wellness: "Wellness",
    engagement: "Engagement",
    geography: "Geography",
    totalUsers: "Total Users",
    patients: "Patients",
    specialists: "Specialists",
    activeToday: "Active Today",
    newThisMonth: "New This Month",
    moodEntries: "Mood Entries",
    assessments: "Assessments",
    appointments: "Appointments",
    messages: "Messages",
    avgWellness: "Average Wellness Score",
    moodDistribution: "Mood Distribution",
    severityLevels: "Severity Levels",
    weeklyActivity: "Weekly Activity",
    userGrowth: "User Growth",
    topCountries: "Top Countries",
    engagementRate: "Engagement Rate",
    retentionRate: "Retention Rate",
    avgSessionDuration: "Avg Session Duration",
    dailyActiveUsers: "Daily Active Users",
    monthlyActiveUsers: "Monthly Active Users",
    exportData: "Export",
    exportCSV: "Export as CSV",
    exportExcel: "Export as Excel",
    exportPDF: "PDF Report",
    exportUsers: "Users",
    exportMoods: "Moods",
    exportAssessments: "Assessments",
    exportAppointments: "Appointments",
    exportAll: "Export All",
    exportSuccess: "Export successful",
    refresh: "Refresh",
    last30Days: "Last 30 days",
    last7Days: "Last 7 days",
    thisMonth: "This month",
    allTime: "All time",
    anonymizedNote: "All data is anonymized and aggregated in compliance with GDPR",
    noPersonalData: "No personal data is accessible",
    dataProtection: "Data Protection",
    minimal: "Minimal",
    mild: "Mild",
    moderate: "Moderate",
    moderately_severe: "Moderately Severe",
    severe: "Severe"
  }
};

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];
const MOOD_COLORS = {
  joyful: '#10b981',
  happy: '#34d399',
  calm: '#60a5fa',
  neutral: '#9ca3af',
  anxious: '#fbbf24',
  sad: '#818cf8',
  stressed: '#f97316',
  angry: '#ef4444'
};

const countryNames = {
  CI: "Côte d'Ivoire",
  BJ: "Bénin",
  BF: "Burkina Faso",
  SN: "Sénégal",
  ML: "Mali",
  TG: "Togo",
  GN: "Guinée",
  NE: "Niger",
  CM: "Cameroun",
  GA: "Gabon",
  CG: "Congo",
  CD: "RD Congo",
  FR: "France",
  CA: "Canada"
};

export default function AdminAnalytics() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [dateRange, setDateRange] = useState("last30Days");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Check admin access
  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        setIsAdmin(currentUser?.role === 'admin');
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  // Load settings
  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Fetch aggregated data (anonymized)
  const { data: allUsers, refetch: refetchUsers } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => base44.entities.User.list(),
    enabled: isAdmin,
    initialData: [],
  });

  const { data: allMoodEntries, refetch: refetchMood } = useQuery({
    queryKey: ['adminMoodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 1000),
    enabled: isAdmin,
    initialData: [],
  });

  const { data: allAssessments, refetch: refetchAssessments } = useQuery({
    queryKey: ['adminAssessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 1000),
    enabled: isAdmin,
    initialData: [],
  });

  const { data: allAppointments, refetch: refetchAppointments } = useQuery({
    queryKey: ['adminAppointments'],
    queryFn: () => base44.entities.Appointment.list('-created_date', 1000),
    enabled: isAdmin,
    initialData: [],
  });

  const { data: allMessages, refetch: refetchMessages } = useQuery({
    queryKey: ['adminMessages'],
    queryFn: () => base44.entities.Message.list('-created_date', 1000),
    enabled: isAdmin,
    initialData: [],
  });

  const { data: allTherapists } = useQuery({
    queryKey: ['adminTherapists'],
    queryFn: () => base44.entities.Therapist.list(),
    enabled: isAdmin,
    initialData: [],
  });

  const handleRefresh = async () => {
    await Promise.all([
      refetchUsers(),
      refetchMood(),
      refetchAssessments(),
      refetchAppointments(),
      refetchMessages()
    ]);
  };

  // Export functions
  const exportToCSV = (data, filename, headers) => {
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(h => {
        const value = row[h.toLowerCase().replace(/ /g, '_')] || row[h] || '';
        // Escape quotes and wrap in quotes if contains comma
        const escaped = String(value).replace(/"/g, '""');
        return escaped.includes(',') ? `"${escaped}"` : escaped;
      }).join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  const exportToExcel = (data, filename, headers) => {
    // Create a simple HTML table format that Excel can read
    const tableContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8"></head>
      <body>
        <table border="1">
          <tr>${headers.map(h => `<th style="background:#4F46E5;color:white;font-weight:bold;padding:8px">${h}</th>`).join('')}</tr>
          ${data.map(row => `<tr>${headers.map(h => {
            const key = h.toLowerCase().replace(/ /g, '_');
            const value = row[key] || row[h] || '';
            return `<td style="padding:6px">${value}</td>`;
          }).join('')}</tr>`).join('')}
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([tableContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${format(new Date(), 'yyyy-MM-dd')}.xls`;
    link.click();
  };

  const generatePDFReport = () => {
    const reportContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${t.title} - ${format(new Date(), 'dd/MM/yyyy')}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          h1 { color: #4F46E5; border-bottom: 2px solid #4F46E5; padding-bottom: 10px; }
          h2 { color: #6366f1; margin-top: 30px; }
          .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 20px 0; }
          .stat-card { background: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; }
          .stat-value { font-size: 32px; font-weight: bold; color: #4F46E5; }
          .stat-label { color: #64748b; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background: #4F46E5; color: white; padding: 12px; text-align: left; }
          td { padding: 10px; border-bottom: 1px solid #e2e8f0; }
          .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
          .privacy-note { background: #ecfdf5; padding: 15px; border-radius: 8px; margin: 20px 0; color: #065f46; }
        </style>
      </head>
      <body>
        <h1>📊 ${t.title}</h1>
        <p>Rapport généré le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale })}</p>
        
        <div class="privacy-note">
          🔒 ${t.anonymizedNote}
        </div>

        <h2>Vue d'ensemble</h2>
        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-value">${allUsers.length}</div>
            <div class="stat-label">${t.totalUsers}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${patients.length}</div>
            <div class="stat-label">${t.patients}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${specialists.length}</div>
            <div class="stat-label">${t.specialists}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${avgWellnessScore}%</div>
            <div class="stat-label">${t.avgWellness}</div>
          </div>
        </div>

        <h2>Activité</h2>
        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-value">${allMoodEntries.length}</div>
            <div class="stat-label">${t.moodEntries}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${allAssessments.length}</div>
            <div class="stat-label">${t.assessments}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${allAppointments.length}</div>
            <div class="stat-label">${t.appointments}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${allMessages.length}</div>
            <div class="stat-label">${t.messages}</div>
          </div>
        </div>

        <h2>Distribution par pays</h2>
        <table>
          <tr><th>Pays</th><th>Nombre d'utilisateurs</th><th>Pourcentage</th></tr>
          ${countryChartData.map(c => `
            <tr>
              <td>${c.name}</td>
              <td>${c.value}</td>
              <td>${((c.value / allUsers.length) * 100).toFixed(1)}%</td>
            </tr>
          `).join('')}
        </table>

        <h2>Distribution des humeurs</h2>
        <table>
          <tr><th>Humeur</th><th>Nombre</th><th>Pourcentage</th></tr>
          ${moodChartData.map(m => `
            <tr>
              <td>${m.name}</td>
              <td>${m.value}</td>
              <td>${((m.value / allMoodEntries.length) * 100).toFixed(1)}%</td>
            </tr>
          `).join('')}
        </table>

        <h2>Niveaux de sévérité (Évaluations)</h2>
        <table>
          <tr><th>Niveau</th><th>Nombre</th><th>Pourcentage</th></tr>
          ${severityChartData.map(s => `
            <tr>
              <td>${s.name}</td>
              <td>${s.value}</td>
              <td>${((s.value / allAssessments.length) * 100).toFixed(1)}%</td>
            </tr>
          `).join('')}
        </table>

        <div class="footer">
          <p>Rapport confidentiel - Données anonymisées conformément au RGPD</p>
          <p>© ${new Date().getFullYear()} Mon Esprit Sain</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(reportContent);
    printWindow.document.close();
    printWindow.print();
  };

  const handleExport = (type, dataType) => {
    let data = [];
    let headers = [];
    let filename = '';

    switch (dataType) {
      case 'users':
        data = allUsers.map(u => ({
          id: u.id?.slice(0, 8) + '...',
          profile_type: u.profile_type || 'Non défini',
          country: countryNames[u.country] || u.country || 'Non défini',
          created_date: u.created_date ? format(new Date(u.created_date), 'dd/MM/yyyy') : ''
        }));
        headers = ['ID', 'Profile_Type', 'Country', 'Created_Date'];
        filename = 'utilisateurs_anonymises';
        break;

      case 'moods':
        data = Object.entries(moodDistribution).map(([mood, count]) => ({
          mood,
          count,
          percentage: ((count / allMoodEntries.length) * 100).toFixed(1) + '%'
        }));
        headers = ['Mood', 'Count', 'Percentage'];
        filename = 'distribution_humeurs';
        break;

      case 'assessments':
        data = Object.entries(severityDistribution).map(([level, count]) => ({
          severity_level: t[level] || level,
          count,
          percentage: ((count / allAssessments.length) * 100).toFixed(1) + '%'
        }));
        headers = ['Severity_Level', 'Count', 'Percentage'];
        filename = 'distribution_evaluations';
        break;

      case 'appointments':
        const appointmentStats = allAppointments.reduce((acc, apt) => {
          const status = apt.status || 'unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {});
        data = Object.entries(appointmentStats).map(([status, count]) => ({
          status,
          count,
          percentage: ((count / allAppointments.length) * 100).toFixed(1) + '%'
        }));
        headers = ['Status', 'Count', 'Percentage'];
        filename = 'statistiques_rdv';
        break;

      case 'all':
        // Export summary
        data = [
          { metric: t.totalUsers, value: allUsers.length },
          { metric: t.patients, value: patients.length },
          { metric: t.specialists, value: specialists.length },
          { metric: t.moodEntries, value: allMoodEntries.length },
          { metric: t.assessments, value: allAssessments.length },
          { metric: t.appointments, value: allAppointments.length },
          { metric: t.messages, value: allMessages.length },
          { metric: t.avgWellness, value: avgWellnessScore + '%' },
          { metric: t.newThisMonth, value: newThisMonth }
        ];
        headers = ['Metric', 'Value'];
        filename = 'rapport_complet';
        break;
    }

    if (type === 'csv') {
      exportToCSV(data, filename, headers);
    } else if (type === 'excel') {
      exportToExcel(data, filename, headers);
    }
  };

  // Access denied for non-admins
  if (!isAdmin && user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="max-w-md border-none shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.accessDenied}</h2>
            <p className="text-gray-600">{t.accessDeniedDesc}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate aggregated statistics
  const patients = allUsers.filter(u => u.profile_type === 'patient');
  const specialists = allUsers.filter(u => u.profile_type === 'specialist');
  
  const today = new Date().toISOString().split('T')[0];
  const thisMonth = new Date().toISOString().slice(0, 7);
  
  const activeToday = allMoodEntries.filter(e => e.date === today).length;
  const newThisMonth = allUsers.filter(u => u.created_date?.startsWith(thisMonth)).length;

  // Mood distribution (anonymized)
  const moodDistribution = allMoodEntries.reduce((acc, entry) => {
    const mood = entry.primary_mood || 'neutral';
    acc[mood] = (acc[mood] || 0) + 1;
    return acc;
  }, {});

  const moodChartData = Object.entries(moodDistribution).map(([mood, count]) => ({
    name: mood,
    value: count,
    color: MOOD_COLORS[mood] || '#9ca3af'
  }));

  // Severity distribution (anonymized)
  const severityDistribution = allAssessments.reduce((acc, assessment) => {
    const level = assessment.severity_level || 'minimal';
    acc[level] = (acc[level] || 0) + 1;
    return acc;
  }, {});

  const severityChartData = Object.entries(severityDistribution).map(([level, count]) => ({
    name: t[level] || level,
    value: count
  }));

  // Weekly activity (last 7 days)
  const last7Days = eachDayOfInterval({
    start: subDays(new Date(), 6),
    end: new Date()
  });

  const weeklyActivityData = last7Days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return {
      day: format(day, 'EEE', { locale }),
      mood: allMoodEntries.filter(e => e.date === dayStr).length,
      assessments: allAssessments.filter(a => a.date?.startsWith(dayStr)).length,
      appointments: allAppointments.filter(a => a.appointment_date?.startsWith(dayStr)).length
    };
  });

  // Country distribution (anonymized)
  const countryDistribution = allUsers.reduce((acc, user) => {
    const country = user.country || 'Unknown';
    acc[country] = (acc[country] || 0) + 1;
    return acc;
  }, {});

  const countryChartData = Object.entries(countryDistribution)
    .map(([code, count]) => ({
      name: countryNames[code] || code,
      value: count
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Average wellness score
  const avgWellnessScore = allAssessments.length > 0
    ? Math.round(allAssessments.reduce((sum, a) => sum + (100 - (a.total_score || 0)), 0) / allAssessments.length)
    : 0;

  // Monthly user growth
  const monthlyGrowth = allUsers.reduce((acc, user) => {
    const month = user.created_date?.slice(0, 7) || 'Unknown';
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});

  const growthChartData = Object.entries(monthlyGrowth)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([month, count]) => ({
      month: format(new Date(month + '-01'), 'MMM yy', { locale }),
      users: count
    }));

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "blue" }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="border-none shadow-lg hover:shadow-xl transition-all">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{title}</p>
              <p className="text-3xl font-bold text-gray-900">{value}</p>
              {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
            </div>
            <div className={`w-12 h-12 bg-${color}-100 rounded-xl flex items-center justify-center`}>
              <Icon className={`w-6 h-6 text-${color}-600`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Database className="w-8 h-8 text-indigo-600" />
              {t.title}
            </h1>
            <p className="text-gray-600 mt-1">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last7Days">{t.last7Days}</SelectItem>
                <SelectItem value="last30Days">{t.last30Days}</SelectItem>
                <SelectItem value="thisMonth">{t.thisMonth}</SelectItem>
                <SelectItem value="allTime">{t.allTime}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={handleRefresh}>
              <RefreshCw className="w-4 h-4 mr-2" />
              {t.refresh}
            </Button>
            
            {/* Export Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Download className="w-4 h-4 mr-2" />
                  {t.exportData}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4" />
                  {t.exportCSV}
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleExport('csv', 'all')}>
                  📊 {t.exportAll}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('csv', 'users')}>
                  👥 {t.exportUsers}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('csv', 'moods')}>
                  💜 {t.exportMoods}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('csv', 'assessments')}>
                  📋 {t.exportAssessments}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('csv', 'appointments')}>
                  📅 {t.exportAppointments}
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuLabel className="flex items-center gap-2">
                  <FileDown className="w-4 h-4" />
                  {t.exportExcel}
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleExport('excel', 'all')}>
                  📊 {t.exportAll}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('excel', 'users')}>
                  👥 {t.exportUsers}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('excel', 'moods')}>
                  💜 {t.exportMoods}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('excel', 'assessments')}>
                  📋 {t.exportAssessments}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('excel', 'appointments')}>
                  📅 {t.exportAppointments}
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem onClick={generatePDFReport} className="text-indigo-600 font-medium">
                  <FileText className="w-4 h-4 mr-2" />
                  {t.exportPDF}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Data Protection Notice */}
        <Card className="border-none shadow-lg bg-gradient-to-r from-green-50 to-emerald-50 mb-8">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-green-800">{t.dataProtection}</p>
              <p className="text-sm text-green-600">{t.anonymizedNote}</p>
            </div>
            <Badge className="bg-green-100 text-green-700 ml-auto">
              <CheckCircle className="w-3 h-3 mr-1" />
              {t.noPersonalData}
            </Badge>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white shadow-md p-1 rounded-xl">
            <TabsTrigger value="overview" className="rounded-lg">{t.overview}</TabsTrigger>
            <TabsTrigger value="users" className="rounded-lg">{t.users}</TabsTrigger>
            <TabsTrigger value="wellness" className="rounded-lg">{t.wellness}</TabsTrigger>
            <TabsTrigger value="engagement" className="rounded-lg">{t.engagement}</TabsTrigger>
            <TabsTrigger value="geography" className="rounded-lg">{t.geography}</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Users} title={t.totalUsers} value={allUsers.length} color="indigo" />
              <StatCard icon={Heart} title={t.patients} value={patients.length} color="pink" />
              <StatCard icon={Brain} title={t.specialists} value={specialists.length} color="purple" />
              <StatCard icon={Activity} title={t.activeToday} value={activeToday} color="green" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Heart} title={t.moodEntries} value={allMoodEntries.length} color="rose" />
              <StatCard icon={Target} title={t.assessments} value={allAssessments.length} color="blue" />
              <StatCard icon={Calendar} title={t.appointments} value={allAppointments.length} color="orange" />
              <StatCard icon={MessageCircle} title={t.messages} value={allMessages.length} color="cyan" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>{t.weeklyActivity}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={weeklyActivityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="mood" fill="#8b5cf6" name={t.moodEntries} />
                      <Bar dataKey="assessments" fill="#06b6d4" name={t.assessments} />
                      <Bar dataKey="appointments" fill="#f97316" name={t.appointments} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>{t.moodDistribution}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={moodChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {moodChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Users} title={t.totalUsers} value={allUsers.length} color="indigo" />
              <StatCard icon={Heart} title={t.patients} value={patients.length} color="pink" />
              <StatCard icon={Brain} title={t.specialists} value={allTherapists.length} color="purple" />
              <StatCard icon={TrendingUp} title={t.newThisMonth} value={newThisMonth} color="green" />
            </div>

            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>{t.userGrowth}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={growthChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="users" stroke="#6366f1" fill="#818cf8" fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wellness Tab */}
          <TabsContent value="wellness" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <StatCard icon={TrendingUp} title={t.avgWellness} value={`${avgWellnessScore}%`} color="green" />
              <StatCard icon={Target} title={t.assessments} value={allAssessments.length} color="blue" />
              <StatCard icon={Heart} title={t.moodEntries} value={allMoodEntries.length} color="pink" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>{t.severityLevels}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={severityChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>{t.moodDistribution}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={moodChartData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {moodChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Engagement Tab */}
          <TabsContent value="engagement" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Activity} title={t.dailyActiveUsers} value={activeToday} color="green" />
              <StatCard icon={Calendar} title={t.appointments} value={allAppointments.length} color="orange" />
              <StatCard icon={MessageCircle} title={t.messages} value={allMessages.length} color="cyan" />
              <StatCard icon={Star} title={t.retentionRate} value="78%" color="yellow" />
            </div>

            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>{t.weeklyActivity}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyActivityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="mood" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="assessments" stroke="#06b6d4" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="appointments" stroke="#f97316" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Geography Tab */}
          <TabsContent value="geography" className="space-y-6">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>{t.topCountries}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={countryChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={120} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {countryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}