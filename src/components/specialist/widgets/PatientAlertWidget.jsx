import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, TrendingDown, Brain, User, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Alertes Patients",
    noAlerts: "Aucune alerte",
    allGood: "Tous vos patients vont bien",
    moodDeclining: "Humeur en baisse",
    highSeverity: "Score sévérité élevé",
    noRecentEntry: "Aucune entrée depuis 7j",
    viewPatient: "Voir",
    consecutive: "entrées basses consécutives",
    lastEntry: "Dernière entrée",
    severity: "Sévérité"
  },
  en: {
    title: "Patient Alerts",
    noAlerts: "No alerts",
    allGood: "All your patients are doing well",
    moodDeclining: "Declining mood",
    highSeverity: "High severity score",
    noRecentEntry: "No entry for 7 days",
    viewPatient: "View",
    consecutive: "consecutive low entries",
    lastEntry: "Last entry",
    severity: "Severity"
  }
};

export default function PatientAlertWidget({ patientEmails = [], language = "fr", onViewPatient }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: allMoodEntries } = useQuery({
    queryKey: ['alertMoodEntries', patientEmails],
    queryFn: async () => {
      if (patientEmails.length === 0) return [];
      const entries = await base44.entities.MoodEntry.list('-date', 50);
      return entries.filter(e => patientEmails.includes(e.created_by));
    },
    enabled: patientEmails.length > 0,
    initialData: [],
  });

  const { data: allAssessments } = useQuery({
    queryKey: ['alertAssessments', patientEmails],
    queryFn: async () => {
      if (patientEmails.length === 0) return [];
      const assessments = await base44.entities.WellnessAssessment.list('-date', 50);
      return assessments.filter(a => patientEmails.includes(a.created_by));
    },
    enabled: patientEmails.length > 0,
    initialData: [],
  });

  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinksForAlerts'],
    queryFn: () => base44.entities.PatientTherapistLink.list(),
    initialData: [],
  });

  // Generate alerts
  const alerts = [];

  // Check for declining mood (3+ consecutive low entries)
  patientEmails.forEach(email => {
    const patientEntries = allMoodEntries
      .filter(e => e.created_by === email)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    const consecutiveLow = patientEntries.slice(0, 3).every(e => e.intensity < 4);
    
    if (consecutiveLow && patientEntries.length >= 3) {
      const patientLink = patientLinks.find(l => l.patient_email === email);
      alerts.push({
        id: `mood-${email}`,
        patientEmail: email,
        patientName: patientLink?.patient_name || email,
        type: 'mood_declining',
        severity: 'high',
        title: t.moodDeclining,
        description: `${patientEntries.slice(0, 3).length} ${t.consecutive}`,
        icon: TrendingDown,
        color: 'red',
        action: () => onViewPatient && onViewPatient({ patient_email: email, patient_name: patientLink?.patient_name })
      });
    }
  });

  // Check for high severity assessments
  patientEmails.forEach(email => {
    const patientAssessments = allAssessments
      .filter(a => a.created_by === email)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    const recentHighSeverity = patientAssessments.find(a => 
      a.severity_level === 'moderately_severe' || a.severity_level === 'severe'
    );

    if (recentHighSeverity) {
      const patientLink = patientLinks.find(l => l.patient_email === email);
      alerts.push({
        id: `assessment-${email}`,
        patientEmail: email,
        patientName: patientLink?.patient_name || email,
        type: 'high_severity',
        severity: 'high',
        title: t.highSeverity,
        description: `${recentHighSeverity.assessment_type} - ${t.severity}: ${recentHighSeverity.severity_level}`,
        icon: AlertTriangle,
        color: 'orange',
        action: () => onViewPatient && onViewPatient({ patient_email: email, patient_name: patientLink?.patient_name })
      });
    }
  });

  // Check for patients with no recent entries (7+ days)
  patientEmails.forEach(email => {
    const patientEntries = allMoodEntries.filter(e => e.created_by === email);
    const mostRecent = patientEntries[0];
    
    if (!mostRecent || (new Date() - new Date(mostRecent.date)) > 7 * 24 * 60 * 60 * 1000) {
      const patientLink = patientLinks.find(l => l.patient_email === email);
      alerts.push({
        id: `inactive-${email}`,
        patientEmail: email,
        patientName: patientLink?.patient_name || email,
        type: 'no_recent_entry',
        severity: 'medium',
        title: t.noRecentEntry,
        description: mostRecent ? `${t.lastEntry}: ${format(new Date(mostRecent.date), 'd MMM', { locale })}` : '',
        icon: Brain,
        color: 'blue',
        action: () => onViewPatient && onViewPatient({ patient_email: email, patient_name: patientLink?.patient_name })
      });
    }
  });

  // Sort by severity
  alerts.sort((a, b) => {
    const severityOrder = { high: 0, medium: 1, low: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  const colorClasses = {
    red: { bg: 'bg-red-50', border: 'border-red-500', icon: 'from-red-400 to-red-500' },
    orange: { bg: 'bg-orange-50', border: 'border-orange-500', icon: 'from-orange-400 to-orange-500' },
    blue: { bg: 'bg-blue-50', border: 'border-blue-500', icon: 'from-blue-400 to-blue-500' }
  };

  return (
    <Card className="border-none shadow-xl h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            {t.title}
          </CardTitle>
          {alerts.length > 0 && (
            <Badge className="bg-red-500 text-white animate-pulse">
              {alerts.length}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {alerts.length > 0 ? (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {alerts.slice(0, 5).map((alert, idx) => {
              const colors = colorClasses[alert.color];
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`p-3 rounded-lg border-l-4 ${colors.border} ${colors.bg} hover:shadow-md transition-all`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 bg-gradient-to-br ${colors.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <alert.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">
                        {alert.patientName}
                      </p>
                      <p className="text-xs text-gray-600 mb-1">
                        {alert.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {alert.description}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={alert.action}
                      className="flex-shrink-0 text-xs px-2 h-7"
                    >
                      {t.viewPatient}
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Brain className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-gray-400 font-medium">{t.noAlerts}</p>
            <p className="text-sm text-gray-500">{t.allGood}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}