import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, 
  Download, 
  Calendar as CalendarIcon, 
  Filter, 
  TrendingUp, 
  TrendingDown,
  Minus,
  BarChart3,
  PieChart,
  AlertCircle,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { format, subDays, subMonths, isWithinInterval, parseISO } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPie, Pie, Cell, Legend } from "recharts";

const translations = {
  fr: {
    title: "Générer un rapport",
    subtitle: "Créez un rapport personnalisé de vos évaluations",
    filters: "Filtres",
    period: "Période",
    last7days: "7 derniers jours",
    last30days: "30 derniers jours",
    last3months: "3 derniers mois",
    last6months: "6 derniers mois",
    lastYear: "Dernière année",
    allTime: "Tout",
    custom: "Personnalisé",
    from: "Du",
    to: "Au",
    assessmentTypes: "Types d'évaluation",
    selectAll: "Tout sélectionner",
    deselectAll: "Tout désélectionner",
    severityFilter: "Niveau de sévérité",
    all: "Tous",
    minimal: "Minimal",
    mild: "Léger",
    moderate: "Modéré",
    severe: "Sévère",
    generateReport: "Générer le rapport",
    exportPdf: "Exporter en PDF",
    exporting: "Export en cours...",
    reportPreview: "Aperçu du rapport",
    noData: "Aucune donnée ne correspond à vos critères",
    summary: "Résumé",
    totalAssessments: "Évaluations totales",
    averageScore: "Score moyen",
    trend: "Tendance",
    improving: "En amélioration",
    stable: "Stable",
    declining: "En déclin",
    distribution: "Répartition par sévérité",
    timeline: "Évolution dans le temps",
    details: "Détails des évaluations",
    date: "Date",
    type: "Type",
    score: "Score",
    severity: "Sévérité",
    recommendations: "Recommandations clés",
    generatedOn: "Rapport généré le",
    categories: {
      mental_health: "Santé mentale",
      wellbeing: "Bien-être",
      work: "Travail",
      lifestyle: "Mode de vie"
    }
  },
  en: {
    title: "Generate Report",
    subtitle: "Create a personalized report of your assessments",
    filters: "Filters",
    period: "Period",
    last7days: "Last 7 days",
    last30days: "Last 30 days",
    last3months: "Last 3 months",
    last6months: "Last 6 months",
    lastYear: "Last year",
    allTime: "All time",
    custom: "Custom",
    from: "From",
    to: "To",
    assessmentTypes: "Assessment Types",
    selectAll: "Select all",
    deselectAll: "Deselect all",
    severityFilter: "Severity Level",
    all: "All",
    minimal: "Minimal",
    mild: "Mild",
    moderate: "Moderate",
    severe: "Severe",
    generateReport: "Generate Report",
    exportPdf: "Export to PDF",
    exporting: "Exporting...",
    reportPreview: "Report Preview",
    noData: "No data matches your criteria",
    summary: "Summary",
    totalAssessments: "Total Assessments",
    averageScore: "Average Score",
    trend: "Trend",
    improving: "Improving",
    stable: "Stable",
    declining: "Declining",
    distribution: "Severity Distribution",
    timeline: "Timeline",
    details: "Assessment Details",
    date: "Date",
    type: "Type",
    score: "Score",
    severity: "Severity",
    recommendations: "Key Recommendations",
    generatedOn: "Report generated on",
    categories: {
      mental_health: "Mental Health",
      wellbeing: "Well-being",
      work: "Work",
      lifestyle: "Lifestyle"
    }
  }
};

const assessmentTypeCategories = {
  "PHQ-2": "mental_health",
  "PHQ-9": "mental_health",
  "GAD-7": "mental_health",
  "DASS": "mental_health",
  "PCL-5": "mental_health",
  "K10": "mental_health",
  "PSS-10": "mental_health",
  "WHO-5": "wellbeing",
  "WEMWBS": "wellbeing",
  "DIENER": "wellbeing",
  "COPSOQ": "work",
  "JCQ": "work",
  "UWES-9": "work",
  "ERI": "work",
  "JAWS": "work",
  "MAYO-WBI": "work",
  "NIOSH": "work",
  "SATIN": "work",
  "CDC-WORKSITE": "work",
  "COPSOQ-FULL": "work",
  "AUDIT": "lifestyle"
};

const severityColors = {
  minimal: "#10b981",
  mild: "#f59e0b",
  moderate: "#f97316",
  moderately_severe: "#ef4444",
  severe: "#dc2626"
};

const COLORS = ["#10b981", "#f59e0b", "#f97316", "#ef4444"];

export default function AssessmentReportGenerator({ assessments, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const reportRef = useRef(null);
  
  const [period, setPeriod] = useState("last30days");
  const [customDateRange, setCustomDateRange] = useState({ from: null, to: null });
  const [selectedTypes, setSelectedTypes] = useState(Object.keys(assessmentTypeCategories));
  const [severityFilter, setSeverityFilter] = useState("all");
  const [showReport, setShowReport] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const allTypes = [...new Set(assessments.map(a => a.assessment_type))];

  const getDateRange = () => {
    const now = new Date();
    switch (period) {
      case "last7days":
        return { from: subDays(now, 7), to: now };
      case "last30days":
        return { from: subDays(now, 30), to: now };
      case "last3months":
        return { from: subMonths(now, 3), to: now };
      case "last6months":
        return { from: subMonths(now, 6), to: now };
      case "lastYear":
        return { from: subMonths(now, 12), to: now };
      case "custom":
        return customDateRange;
      default:
        return { from: null, to: null };
    }
  };

  const filteredAssessments = assessments.filter(assessment => {
    const dateRange = getDateRange();
    const assessmentDate = parseISO(assessment.date);
    
    // Date filter
    if (dateRange.from && dateRange.to) {
      if (!isWithinInterval(assessmentDate, { start: dateRange.from, end: dateRange.to })) {
        return false;
      }
    }
    
    // Type filter
    if (!selectedTypes.includes(assessment.assessment_type)) {
      return false;
    }
    
    // Severity filter
    if (severityFilter !== "all" && assessment.severity_level !== severityFilter) {
      return false;
    }
    
    return true;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const calculateStats = () => {
    if (filteredAssessments.length === 0) return null;
    
    const totalScore = filteredAssessments.reduce((sum, a) => sum + a.total_score, 0);
    const avgScore = totalScore / filteredAssessments.length;
    
    // Calculate trend
    const sortedByDate = [...filteredAssessments].sort((a, b) => new Date(a.date) - new Date(b.date));
    let trend = "stable";
    if (sortedByDate.length >= 2) {
      const firstHalf = sortedByDate.slice(0, Math.floor(sortedByDate.length / 2));
      const secondHalf = sortedByDate.slice(Math.floor(sortedByDate.length / 2));
      const firstAvg = firstHalf.reduce((s, a) => s + a.total_score, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((s, a) => s + a.total_score, 0) / secondHalf.length;
      if (secondAvg < firstAvg - 2) trend = "improving";
      else if (secondAvg > firstAvg + 2) trend = "declining";
    }
    
    // Severity distribution
    const severityDist = filteredAssessments.reduce((acc, a) => {
      const level = a.severity_level === "moderately_severe" ? "severe" : a.severity_level;
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {});
    
    // Timeline data
    const timelineData = sortedByDate.map(a => ({
      date: format(parseISO(a.date), "dd/MM", { locale }),
      score: a.total_score,
      type: a.assessment_type
    }));
    
    // Collect all recommendations
    const allRecs = filteredAssessments.flatMap(a => a.recommendations || []);
    const uniqueRecs = [...new Set(allRecs)].slice(0, 5);
    
    return {
      total: filteredAssessments.length,
      avgScore: avgScore.toFixed(1),
      trend,
      severityDist,
      timelineData,
      recommendations: uniqueRecs
    };
  };

  const stats = calculateStats();

  const handleToggleType = (type) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleSelectAll = () => {
    setSelectedTypes(allTypes);
  };

  const handleDeselectAll = () => {
    setSelectedTypes([]);
  };

  const exportToPdf = async () => {
    setIsExporting(true);
    
    // Create printable content
    const printContent = document.getElementById('report-content');
    if (!printContent) {
      setIsExporting(false);
      return;
    }

    const printWindow = window.open('', '_blank');
    const dateRange = getDateRange();
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Rapport d'évaluation - MonEspritSain</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
          h1 { color: #4f46e5; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; }
          h2 { color: #6366f1; margin-top: 30px; }
          .header { text-align: center; margin-bottom: 40px; }
          .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 20px 0; }
          .summary-card { background: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; }
          .summary-value { font-size: 32px; font-weight: bold; color: #4f46e5; }
          .summary-label { color: #64748b; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
          th { background: #f1f5f9; font-weight: 600; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
          .badge-minimal { background: #d1fae5; color: #065f46; }
          .badge-mild { background: #fef3c7; color: #92400e; }
          .badge-moderate { background: #fed7aa; color: #9a3412; }
          .badge-severe { background: #fecaca; color: #991b1b; }
          .recommendations { background: #eff6ff; padding: 20px; border-radius: 8px; margin-top: 20px; }
          .recommendations ul { margin: 10px 0; padding-left: 20px; }
          .recommendations li { margin: 8px 0; }
          .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
          .trend-improving { color: #10b981; }
          .trend-stable { color: #6366f1; }
          .trend-declining { color: #ef4444; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📊 Rapport d'Évaluation du Bien-être</h1>
          <p>MonEspritSain - Suivi personnalisé de votre santé mentale</p>
          <p><strong>Période:</strong> ${dateRange.from ? format(dateRange.from, "dd MMMM yyyy", { locale }) : "Tout"} - ${dateRange.to ? format(dateRange.to, "dd MMMM yyyy", { locale }) : "Aujourd'hui"}</p>
        </div>
        
        <h2>📈 Résumé</h2>
        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-value">${stats?.total || 0}</div>
            <div class="summary-label">${t.totalAssessments}</div>
          </div>
          <div class="summary-card">
            <div class="summary-value">${stats?.avgScore || 0}</div>
            <div class="summary-label">${t.averageScore}</div>
          </div>
          <div class="summary-card">
            <div class="summary-value trend-${stats?.trend}">${stats?.trend === "improving" ? "↗ " + t.improving : stats?.trend === "declining" ? "↘ " + t.declining : "→ " + t.stable}</div>
            <div class="summary-label">${t.trend}</div>
          </div>
        </div>
        
        <h2>📋 Détails des Évaluations</h2>
        <table>
          <thead>
            <tr>
              <th>${t.date}</th>
              <th>${t.type}</th>
              <th>${t.score}</th>
              <th>${t.severity}</th>
            </tr>
          </thead>
          <tbody>
            ${filteredAssessments.map(a => `
              <tr>
                <td>${format(parseISO(a.date), "dd/MM/yyyy", { locale })}</td>
                <td>${a.assessment_type}</td>
                <td>${a.total_score}</td>
                <td><span class="badge badge-${a.severity_level}">${t[a.severity_level] || a.severity_level}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        ${stats?.recommendations?.length ? `
        <h2>💡 Recommandations</h2>
        <div class="recommendations">
          <ul>
            ${stats.recommendations.map(r => `<li>${r}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
        
        <div class="footer">
          <p>${t.generatedOn} ${format(new Date(), "dd MMMM yyyy 'à' HH:mm", { locale })}</p>
          <p>MonEspritSain - Votre compagnon de bien-être mental</p>
        </div>
      </body>
      </html>
    `);
    
    printWindow.document.close();
    
    setTimeout(() => {
      printWindow.print();
      setIsExporting(false);
    }, 500);
  };

  const pieData = stats?.severityDist ? Object.entries(stats.severityDist).map(([name, value]) => ({
    name: t[name] || name,
    value
  })) : [];

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-indigo-500" />
            {t.filters}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Period Filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">{t.period}</label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-full md:w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last7days">{t.last7days}</SelectItem>
                <SelectItem value="last30days">{t.last30days}</SelectItem>
                <SelectItem value="last3months">{t.last3months}</SelectItem>
                <SelectItem value="last6months">{t.last6months}</SelectItem>
                <SelectItem value="lastYear">{t.lastYear}</SelectItem>
                <SelectItem value="allTime">{t.allTime}</SelectItem>
                <SelectItem value="custom">{t.custom}</SelectItem>
              </SelectContent>
            </Select>
            
            {period === "custom" && (
              <div className="flex flex-wrap gap-4 mt-4">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <CalendarIcon className="w-4 h-4" />
                      {customDateRange.from ? format(customDateRange.from, "dd/MM/yyyy") : t.from}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={customDateRange.from}
                      onSelect={(date) => setCustomDateRange(prev => ({ ...prev, from: date }))}
                      locale={locale}
                    />
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <CalendarIcon className="w-4 h-4" />
                      {customDateRange.to ? format(customDateRange.to, "dd/MM/yyyy") : t.to}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={customDateRange.to}
                      onSelect={(date) => setCustomDateRange(prev => ({ ...prev, to: date }))}
                      locale={locale}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>

          {/* Assessment Types Filter */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">{t.assessmentTypes}</label>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleSelectAll}>{t.selectAll}</Button>
                <Button variant="ghost" size="sm" onClick={handleDeselectAll}>{t.deselectAll}</Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {allTypes.map(type => (
                <Badge
                  key={type}
                  variant={selectedTypes.includes(type) ? "default" : "outline"}
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => handleToggleType(type)}
                >
                  {type}
                </Badge>
              ))}
            </div>
          </div>

          {/* Severity Filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">{t.severityFilter}</label>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full md:w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.all}</SelectItem>
                <SelectItem value="minimal">{t.minimal}</SelectItem>
                <SelectItem value="mild">{t.mild}</SelectItem>
                <SelectItem value="moderate">{t.moderate}</SelectItem>
                <SelectItem value="severe">{t.severe}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Generate Button */}
          <div className="flex gap-4 pt-4">
            <Button 
              onClick={() => setShowReport(true)}
              className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              {t.generateReport}
            </Button>
            {showReport && stats && (
              <Button 
                onClick={exportToPdf}
                variant="outline"
                disabled={isExporting}
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 mr-2" />
                )}
                {isExporting ? t.exporting : t.exportPdf}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Report Preview */}
      {showReport && (
        <div id="report-content" ref={reportRef}>
          {!stats || filteredAssessments.length === 0 ? (
            <Card className="border-none shadow-lg">
              <CardContent className="py-12 text-center">
                <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">{t.noData}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-white">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-4xl font-bold">{stats.total}</div>
                      <div className="text-indigo-100 mt-1">{t.totalAssessments}</div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-4xl font-bold">{stats.avgScore}</div>
                      <div className="text-blue-100 mt-1">{t.averageScore}</div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-lg bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                  <CardContent className="pt-6">
                    <div className="text-center flex flex-col items-center">
                      <div className="flex items-center gap-2 text-2xl font-bold">
                        {stats.trend === "improving" && <TrendingDown className="w-8 h-8" />}
                        {stats.trend === "stable" && <Minus className="w-8 h-8" />}
                        {stats.trend === "declining" && <TrendingUp className="w-8 h-8" />}
                        {stats.trend === "improving" ? t.improving : stats.trend === "declining" ? t.declining : t.stable}
                      </div>
                      <div className="text-emerald-100 mt-1">{t.trend}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Timeline Chart */}
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">{t.timeline}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.timelineData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Line 
                            type="monotone" 
                            dataKey="score" 
                            stroke="#6366f1" 
                            strokeWidth={2}
                            dot={{ fill: "#6366f1" }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Distribution Chart */}
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">{t.distribution}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPie>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </RechartsPie>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Details Table */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">{t.details}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 font-medium text-gray-600">{t.date}</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-600">{t.type}</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-600">{t.score}</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-600">{t.severity}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAssessments.slice(0, 10).map((assessment, idx) => (
                          <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                            <td className="py-3 px-4">{format(parseISO(assessment.date), "dd/MM/yyyy", { locale })}</td>
                            <td className="py-3 px-4">
                              <Badge variant="outline">{assessment.assessment_type}</Badge>
                            </td>
                            <td className="py-3 px-4 font-medium">{assessment.total_score}</td>
                            <td className="py-3 px-4">
                              <Badge 
                                style={{ backgroundColor: severityColors[assessment.severity_level] + "20", color: severityColors[assessment.severity_level] }}
                              >
                                {t[assessment.severity_level] || assessment.severity_level}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              {stats.recommendations?.length > 0 && (
                <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                      {t.recommendations}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {stats.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                          <span className="text-gray-700">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}