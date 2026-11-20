import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, TrendingUp, TrendingDown, Minus, Heart, Target, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

const translations = {
  fr: {
    title: "Vue d'ensemble Patients",
    subtitle: "Suivi de progression",
    needsAttention: "Nécessite attention",
    improving: "En amélioration",
    stable: "Stable",
    viewDetails: "Voir détails",
    lastMood: "Dernière humeur",
    lastAssessment: "Dernière évaluation",
    activeGoals: "Objectifs actifs",
    lastSession: "Dernière séance",
    daysAgo: "il y a {days}j",
    noPatients: "Aucun patient actif",
    moodTrend: "Tendance",
    severity: {
      minimal: "Minimal",
      mild: "Léger",
      moderate: "Modéré",
      moderately_severe: "Assez sévère",
      severe: "Sévère"
    }
  },
  en: {
    title: "Patient Overview",
    subtitle: "Progress tracking",
    needsAttention: "Needs attention",
    improving: "Improving",
    stable: "Stable",
    viewDetails: "View details",
    lastMood: "Last mood",
    lastAssessment: "Last assessment",
    activeGoals: "Active goals",
    lastSession: "Last session",
    daysAgo: "{days}d ago",
    noPatients: "No active patients",
    moodTrend: "Trend",
    severity: {
      minimal: "Minimal",
      mild: "Mild",
      moderate: "Moderate",
      moderately_severe: "Moderately severe",
      severe: "Severe"
    }
  }
};

export default function PatientProgressOverview({ specialistEmail, language }) {
  const navigate = useNavigate();
  const [selectedStatus, setSelectedStatus] = useState("all");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinks', specialistEmail],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ 
      therapist_email: specialistEmail, 
      status: 'active' 
    }),
    enabled: !!specialistEmail,
    initialData: [],
  });

  const { data: allMoodEntries } = useQuery({
    queryKey: ['allPatientMoods'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 100),
    initialData: [],
  });

  const { data: allAssessments } = useQuery({
    queryKey: ['allPatientAssessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 100),
    initialData: [],
  });

  const { data: allGoals } = useQuery({
    queryKey: ['allPatientGoals'],
    queryFn: () => base44.entities.MentalHealthGoal.list(),
    initialData: [],
  });

  const { data: allAppointments } = useQuery({
    queryKey: ['allPatientAppointments'],
    queryFn: () => base44.entities.Appointment.filter({ specialist_email: specialistEmail }),
    enabled: !!specialistEmail,
    initialData: [],
  });

  const analyzePatientProgress = (patientEmail) => {
    const patientMoods = allMoodEntries.filter(m => m.created_by === patientEmail);
    const patientAssessments = allAssessments.filter(a => a.created_by === patientEmail);
    const patientGoals = allGoals.filter(g => g.created_by === patientEmail && g.status === 'active');
    const patientAppointments = allAppointments.filter(a => a.patient_email === patientEmail);

    // Calculate mood trend
    let moodTrend = 'stable';
    if (patientMoods.length >= 3) {
      const recent = patientMoods.slice(0, 3);
      const older = patientMoods.slice(3, 6);
      if (older.length > 0) {
        const recentAvg = recent.reduce((sum, m) => sum + m.intensity, 0) / recent.length;
        const olderAvg = older.reduce((sum, m) => sum + m.intensity, 0) / older.length;
        if (recentAvg > olderAvg + 1) moodTrend = 'improving';
        else if (recentAvg < olderAvg - 1) moodTrend = 'declining';
      }
    }

    // Determine status
    let status = 'stable';
    const lastMood = patientMoods[0];
    const lastAssessment = patientAssessments[0];

    if (lastMood && lastMood.intensity < 4) status = 'needs_attention';
    else if (lastAssessment && (lastAssessment.severity_level === 'moderately_severe' || lastAssessment.severity_level === 'severe')) status = 'needs_attention';
    else if (moodTrend === 'declining') status = 'needs_attention';
    else if (moodTrend === 'improving') status = 'improving';

    // Last session
    const lastSession = patientAppointments
      .filter(a => a.status === 'completed')
      .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date))[0];

    const daysSinceSession = lastSession 
      ? Math.floor((Date.now() - new Date(lastSession.appointment_date).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    return {
      status,
      moodTrend,
      lastMood,
      lastAssessment,
      activeGoals: patientGoals.length,
      daysSinceSession
    };
  };

  const patientOverviews = patientLinks.map(link => {
    const analysis = analyzePatientProgress(link.patient_email);
    return {
      ...link,
      ...analysis
    };
  });

  const filteredPatients = selectedStatus === 'all'
    ? patientOverviews
    : patientOverviews.filter(p => p.status === selectedStatus);

  const statusCounts = {
    needs_attention: patientOverviews.filter(p => p.status === 'needs_attention').length,
    improving: patientOverviews.filter(p => p.status === 'improving').length,
    stable: patientOverviews.filter(p => p.status === 'stable').length
  };

  const getTrendIcon = (trend) => {
    switch(trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'needs_attention': return 'bg-red-100 text-red-700 border-red-300';
      case 'improving': return 'bg-green-100 text-green-700 border-green-300';
      default: return 'bg-blue-100 text-blue-700 border-blue-300';
    }
  };

  if (patientLinks.length === 0) {
    return (
      <Card className="border-none shadow-xl">
        <CardContent className="p-12 text-center">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">{t.noPatients}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="text-xl">{t.title}</CardTitle>
            <p className="text-sm text-gray-600">{t.subtitle}</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={selectedStatus === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedStatus('all')}
            >
              Tous ({patientLinks.length})
            </Button>
            <Button
              size="sm"
              variant={selectedStatus === 'needs_attention' ? 'default' : 'outline'}
              onClick={() => setSelectedStatus('needs_attention')}
              className={selectedStatus === 'needs_attention' ? 'bg-red-500' : ''}
            >
              <AlertCircle className="w-4 h-4 mr-1" />
              {statusCounts.needs_attention}
            </Button>
            <Button
              size="sm"
              variant={selectedStatus === 'improving' ? 'default' : 'outline'}
              onClick={() => setSelectedStatus('improving')}
              className={selectedStatus === 'improving' ? 'bg-green-500' : ''}
            >
              <TrendingUp className="w-4 h-4 mr-1" />
              {statusCounts.improving}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {filteredPatients.map((patient, index) => (
            <motion.div
              key={patient.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`border-2 ${patient.status === 'needs_attention' ? 'border-red-300 bg-red-50/50' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                          {patient.patient_email?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{patient.patient_email}</p>
                        <p className="text-xs text-gray-500">
                          Lié depuis {format(new Date(patient.linked_date), 'MMM yyyy', { locale })}
                        </p>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(patient.status)} border`}>
                      {t[patient.status.replace('_', '')]}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    <div className="p-2 bg-white rounded-lg border">
                      <div className="flex items-center gap-1 mb-1">
                        <Heart className="w-3 h-3 text-pink-500" />
                        <p className="text-xs text-gray-600">{t.lastMood}</p>
                      </div>
                      {patient.lastMood ? (
                        <div className="flex items-center gap-1">
                          <p className="text-sm font-bold text-gray-900 capitalize">{patient.lastMood.mood}</p>
                          {getTrendIcon(patient.moodTrend)}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400">-</p>
                      )}
                    </div>

                    <div className="p-2 bg-white rounded-lg border">
                      <div className="flex items-center gap-1 mb-1">
                        <Target className="w-3 h-3 text-purple-500" />
                        <p className="text-xs text-gray-600">{t.lastAssessment}</p>
                      </div>
                      {patient.lastAssessment ? (
                        <p className="text-sm font-bold text-gray-900">
                          {t.severity[patient.lastAssessment.severity_level]}
                        </p>
                      ) : (
                        <p className="text-xs text-gray-400">-</p>
                      )}
                    </div>

                    <div className="p-2 bg-white rounded-lg border">
                      <div className="flex items-center gap-1 mb-1">
                        <Target className="w-3 h-3 text-green-500" />
                        <p className="text-xs text-gray-600">{t.activeGoals}</p>
                      </div>
                      <p className="text-sm font-bold text-gray-900">{patient.activeGoals}</p>
                    </div>

                    <div className="p-2 bg-white rounded-lg border">
                      <div className="flex items-center gap-1 mb-1">
                        <Calendar className="w-3 h-3 text-blue-500" />
                        <p className="text-xs text-gray-600">{t.lastSession}</p>
                      </div>
                      {patient.daysSinceSession !== null ? (
                        <p className="text-sm font-bold text-gray-900">
                          {t.daysAgo.replace('{days}', patient.daysSinceSession)}
                        </p>
                      ) : (
                        <p className="text-xs text-gray-400">-</p>
                      )}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      // Navigate to patient details
                      navigate(`/SpecialistDashboard?patient=${patient.patient_email}`);
                    }}
                    className="w-full"
                  >
                    {t.viewDetails}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}