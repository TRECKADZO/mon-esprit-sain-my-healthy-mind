import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Calendar, 
  Target, 
  FileText,
  Activity,
  Heart,
  Brain,
  CheckCircle,
  AlertCircle,
  Save,
  Plus,
  Clock,
  BarChart3
} from "lucide-react";
import { Line, Bar } from "recharts";
import { LineChart, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Suivi Patient",
    overview: "Vue d'ensemble",
    moodHistory: "Évolution humeur",
    sessions: "Consultations",
    goals: "Objectifs",
    notes: "Notes",
    recommendations: "Recommandations",
    totalSessions: "Consultations totales",
    nextSession: "Prochaine séance",
    moodAverage: "Humeur moyenne",
    activeGoals: "Objectifs actifs",
    addNote: "Ajouter une note",
    saveNote: "Enregistrer",
    addRecommendation: "Ajouter recommandation",
    sessionNotes: "Notes de séance",
    postSessionNotes: "Notes post-consultation",
    writeNotes: "Écrire vos notes confidentielles...",
    noSessions: "Aucune consultation",
    noMoodData: "Pas de données d'humeur",
    noGoals: "Aucun objectif",
    date: "Date",
    mood: "Humeur",
    intensity: "Intensité",
    status: "Statut",
    progress: "Progression",
    lastSession: "Dernière séance",
    assessments: "Évaluations",
    trend: "Tendance",
    improving: "En amélioration",
    stable: "Stable",
    declining: "En baisse",
    sessionHistory: "Historique des séances",
    moodTrend: "Tendance de l'humeur (30 jours)",
    goalProgress: "Progression des objectifs",
    recentAssessments: "Évaluations récentes",
    severity: "Sévérité",
    score: "Score"
  },
  en: {
    title: "Patient Tracking",
    overview: "Overview",
    moodHistory: "Mood history",
    sessions: "Sessions",
    goals: "Goals",
    notes: "Notes",
    recommendations: "Recommendations",
    totalSessions: "Total sessions",
    nextSession: "Next session",
    moodAverage: "Average mood",
    activeGoals: "Active goals",
    addNote: "Add note",
    saveNote: "Save",
    addRecommendation: "Add recommendation",
    sessionNotes: "Session notes",
    postSessionNotes: "Post-session notes",
    writeNotes: "Write your confidential notes...",
    noSessions: "No sessions",
    noMoodData: "No mood data",
    noGoals: "No goals",
    date: "Date",
    mood: "Mood",
    intensity: "Intensity",
    status: "Status",
    progress: "Progress",
    lastSession: "Last session",
    assessments: "Assessments",
    trend: "Trend",
    improving: "Improving",
    stable: "Stable",
    declining: "Declining",
    sessionHistory: "Session history",
    moodTrend: "Mood trend (30 days)",
    goalProgress: "Goal progress",
    recentAssessments: "Recent assessments",
    severity: "Severity",
    score: "Score"
  }
};

export default function PatientTracking({ patientEmail, language = "fr" }) {
  const [newNote, setNewNote] = useState("");
  const [newRecommendation, setNewRecommendation] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: appointments } = useQuery({
    queryKey: ['patientAppointments', patientEmail],
    queryFn: () => base44.entities.Appointment.filter({ patient_email: patientEmail }),
    enabled: !!patientEmail,
    initialData: [],
  });

  const { data: moodEntries } = useQuery({
    queryKey: ['patientMoodEntries', patientEmail],
    queryFn: async () => {
      const entries = await base44.entities.MoodEntry.list('-date', 30);
      return entries.filter(e => e.created_by === patientEmail);
    },
    enabled: !!patientEmail,
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['patientGoals', patientEmail],
    queryFn: async () => {
      const allGoals = await base44.entities.MentalHealthGoal.list();
      return allGoals.filter(g => g.created_by === patientEmail);
    },
    enabled: !!patientEmail,
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['patientAssessments', patientEmail],
    queryFn: async () => {
      const allAssessments = await base44.entities.WellnessAssessment.list('-date', 10);
      return allAssessments.filter(a => a.created_by === patientEmail);
    },
    enabled: !!patientEmail,
    initialData: [],
  });

  const addNoteMutation = useMutation({
    mutationFn: async (note) => {
      const lastSession = appointments
        .filter(a => a.status === 'completed')
        .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date))[0];

      if (lastSession) {
        return await base44.entities.Appointment.update(lastSession.id, {
          specialist_notes: (lastSession.specialist_notes || "") + `\n\n[${format(new Date(), "dd/MM/yyyy HH:mm")}]\n${note}`,
          specialist_notes_encrypted: false
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientAppointments'] });
      setNewNote("");
    },
  });

  // Calculate statistics
  const completedSessions = appointments.filter(a => a.status === 'completed').length;
  const nextSession = appointments
    .filter(a => a.status === 'confirmed' && new Date(a.appointment_date) > new Date())
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date))[0];

  const moodAverage = moodEntries.length > 0
    ? (moodEntries.reduce((sum, e) => sum + e.intensity, 0) / moodEntries.length).toFixed(1)
    : 0;

  const activeGoals = goals.filter(g => g.status === 'active');

  // Calculate mood trend
  const getMoodTrend = () => {
    if (moodEntries.length < 7) return 'stable';
    
    const recent = moodEntries.slice(0, 7);
    const older = moodEntries.slice(7, 14);
    
    const recentAvg = recent.reduce((sum, e) => sum + e.intensity, 0) / recent.length;
    const olderAvg = older.length > 0 
      ? older.reduce((sum, e) => sum + e.intensity, 0) / older.length 
      : recentAvg;
    
    const diff = recentAvg - olderAvg;
    
    if (diff > 1) return 'improving';
    if (diff < -1) return 'declining';
    return 'stable';
  };

  const moodTrend = getMoodTrend();

  // Prepare mood chart data
  const moodChartData = moodEntries
    .slice(0, 30)
    .reverse()
    .map(entry => ({
      date: format(new Date(entry.date), 'dd/MMM', { locale }),
      intensity: entry.intensity,
      mood: entry.mood
    }));

  // Prepare goals chart data
  const goalsChartData = activeGoals.map(goal => ({
    title: goal.title.substring(0, 20) + (goal.title.length > 20 ? '...' : ''),
    progress: goal.progress_percentage || 0
  }));

  const TrendIcon = moodTrend === 'improving' ? TrendingUp : moodTrend === 'declining' ? TrendingDown : Minus;
  const trendColor = moodTrend === 'improving' ? 'text-green-600' : moodTrend === 'declining' ? 'text-red-600' : 'text-gray-600';

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.totalSessions}</p>
                <p className="text-3xl font-bold text-gray-900">{completedSessions}</p>
              </div>
              <Calendar className="w-10 h-10 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.moodAverage}</p>
                <p className="text-3xl font-bold text-gray-900">{moodAverage}/10</p>
              </div>
              <Heart className="w-10 h-10 text-pink-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.trend}</p>
                <div className="flex items-center gap-2">
                  <TrendIcon className={`w-6 h-6 ${trendColor}`} />
                  <p className={`text-lg font-bold ${trendColor}`}>
                    {t[moodTrend]}
                  </p>
                </div>
              </div>
              <Activity className="w-10 h-10 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.activeGoals}</p>
                <p className="text-3xl font-bold text-gray-900">{activeGoals.length}</p>
              </div>
              <Target className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 bg-white shadow-lg">
          <TabsTrigger value="overview">{t.overview}</TabsTrigger>
          <TabsTrigger value="mood">{t.moodHistory}</TabsTrigger>
          <TabsTrigger value="sessions">{t.sessions}</TabsTrigger>
          <TabsTrigger value="goals">{t.goals}</TabsTrigger>
          <TabsTrigger value="assessments">{t.assessments}</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Mood Trend Chart */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg">{t.moodTrend}</CardTitle>
              </CardHeader>
              <CardContent>
                {moodChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={moodChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="intensity" 
                        stroke="#8b5cf6" 
                        strokeWidth={3}
                        dot={{ fill: '#8b5cf6', r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center">
                    <p className="text-gray-400">{t.noMoodData}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Goal Progress Chart */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg">{t.goalProgress}</CardTitle>
              </CardHeader>
              <CardContent>
                {goalsChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={goalsChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="title" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="progress" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center">
                    <p className="text-gray-400">{t.noGoals}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Assessments */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg">{t.recentAssessments}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {assessments.slice(0, 5).map((assessment, idx) => (
                  <motion.div
                    key={assessment.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className="bg-blue-100 text-blue-800">
                          {assessment.assessment_type}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {format(new Date(assessment.date), "d MMM yyyy", { locale })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">
                        {t.score}: <strong>{assessment.total_score}</strong> • {t.severity}: {assessment.severity_level}
                      </p>
                    </div>
                    <Badge className={
                      assessment.severity_level === 'minimal' ? 'bg-green-100 text-green-800' :
                      assessment.severity_level === 'mild' ? 'bg-yellow-100 text-yellow-800' :
                      assessment.severity_level === 'moderate' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {assessment.severity_level}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Mood History Tab */}
        <TabsContent value="mood">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{t.moodHistory}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {moodEntries.map((entry, idx) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          entry.intensity >= 7 ? 'bg-green-100' :
                          entry.intensity >= 4 ? 'bg-yellow-100' :
                          'bg-red-100'
                        }`}>
                          <Heart className={`w-5 h-5 ${
                            entry.intensity >= 7 ? 'text-green-600' :
                            entry.intensity >= 4 ? 'text-yellow-600' :
                            'text-red-600'
                          }`} />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 capitalize">{entry.mood}</p>
                          <p className="text-sm text-gray-500">
                            {format(new Date(entry.date), "d MMMM yyyy", { locale })}
                          </p>
                        </div>
                      </div>
                      <Badge className="text-lg px-3 py-1">
                        {entry.intensity}/10
                      </Badge>
                    </div>
                    {entry.notes && (
                      <p className="text-sm text-gray-700 mt-2 pl-13">
                        {entry.notes}
                      </p>
                    )}
                    {entry.triggers && entry.triggers.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2 pl-13">
                        {entry.triggers.map((trigger, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {trigger}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{t.sessionHistory}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {appointments
                  .filter(a => a.status === 'completed')
                  .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date))
                  .map((appointment, idx) => (
                    <motion.div
                      key={appointment.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="p-4 border-l-4 border-blue-500 bg-blue-50 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-bold text-gray-900">
                            {format(new Date(appointment.appointment_date), "d MMMM yyyy 'à' HH:mm", { locale })}
                          </p>
                          <Badge className="mt-1 bg-blue-100 text-blue-800">
                            {appointment.session_type}
                          </Badge>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          {appointment.duration_minutes} min
                        </Badge>
                      </div>

                      {appointment.notes && (
                        <div className="mb-3 p-3 bg-white rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Motif patient:</p>
                          <p className="text-sm text-gray-700">{appointment.notes}</p>
                        </div>
                      )}

                      {appointment.specialist_notes && (
                        <div className="p-3 bg-purple-50 rounded-lg">
                          <p className="text-xs text-purple-600 mb-1 flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            Notes du spécialiste:
                          </p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {appointment.specialist_notes}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{t.goals}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeGoals.map((goal, idx) => (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 mb-1">{goal.title}</h4>
                        <p className="text-sm text-gray-600">{goal.description}</p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">
                        {goal.category}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{t.progress}</span>
                        <span className="font-bold text-gray-900">{goal.progress_percentage || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                          style={{ width: `${goal.progress_percentage || 0}%` }}
                        />
                      </div>
                      {goal.target_date && (
                        <p className="text-xs text-gray-500">
                          Échéance: {format(new Date(goal.target_date), "d MMMM yyyy", { locale })}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assessments Tab */}
        <TabsContent value="assessments">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{t.assessments}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {assessments.map((assessment, idx) => (
                  <motion.div
                    key={assessment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <Badge className="bg-blue-100 text-blue-800 mb-2">
                          {assessment.assessment_type}
                        </Badge>
                        <p className="text-sm text-gray-500">
                          {format(new Date(assessment.date), "d MMMM yyyy 'à' HH:mm", { locale })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">{assessment.total_score}</p>
                        <Badge className={
                          assessment.severity_level === 'minimal' ? 'bg-green-100 text-green-800' :
                          assessment.severity_level === 'mild' ? 'bg-yellow-100 text-yellow-800' :
                          assessment.severity_level === 'moderate' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }>
                          {assessment.severity_level}
                        </Badge>
                      </div>
                    </div>
                    {assessment.recommendations && assessment.recommendations.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-gray-500 mb-2">Recommandations:</p>
                        <ul className="space-y-1">
                          {assessment.recommendations.slice(0, 3).map((rec, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Post-Session Notes */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-500" />
            {t.postSessionNotes}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder={t.writeNotes}
              className="min-h-[120px]"
            />
            <Button
              onClick={() => addNoteMutation.mutate(newNote)}
              disabled={!newNote.trim() || addNoteMutation.isPending}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              {t.saveNote}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}