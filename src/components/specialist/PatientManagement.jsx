import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Users, Search, Calendar, Activity, MessageCircle, TrendingUp, FileText, Brain, Sparkles, Target, LineChart, Plus, Save, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const translations = {
  fr: {
    title: "Gestion des Patients",
    search: "Rechercher un patient...",
    active: "Actifs",
    all: "Tous",
    noPatients: "Aucun patient",
    viewProfile: "Voir profil",
    sendMessage: "Message",
    appointments: "RDV",
    lastSession: "Dernière séance",
    nextAppointment: "Prochain RDV",
    totalSessions: "Total séances",
    status: {
      active: "Actif",
      inactive: "Inactif"
    },
    patientHistory: "Historique",
    recentActivity: "Activité récente",
    notes: "Notes",
    progress: "Progrès",
    sessionNotes: "Notes de séance",
    treatmentPlan: "Plan de traitement",
    addNote: "Ajouter une note",
    generateWithAI: "Générer avec IA",
    generating: "Génération...",
    saveNote: "Enregistrer",
    aiSuggestions: "Suggestions IA",
    moodEvolution: "Évolution de l'humeur",
    wellnessScore: "Score bien-être",
    assessmentHistory: "Historique des évaluations",
    createTreatmentPlan: "Créer un plan",
    activePlan: "Plan actif",
    objectives: "Objectifs",
    resources: "Ressources",
    planDetails: "Détails du plan",
    noActivePlan: "Aucun plan actif",
    noteSaved: "Note enregistrée",
    aiSuggestionGenerated: "Suggestion générée"
  },
  en: {
    title: "Patient Management",
    search: "Search patient...",
    active: "Active",
    all: "All",
    noPatients: "No patients",
    viewProfile: "View profile",
    sendMessage: "Message",
    appointments: "Appointments",
    lastSession: "Last session",
    nextAppointment: "Next appointment",
    totalSessions: "Total sessions",
    status: {
      active: "Active",
      inactive: "Inactive"
    },
    patientHistory: "History",
    recentActivity: "Recent activity",
    notes: "Notes",
    progress: "Progress",
    sessionNotes: "Session Notes",
    treatmentPlan: "Treatment Plan",
    addNote: "Add note",
    generateWithAI: "Generate with AI",
    generating: "Generating...",
    saveNote: "Save",
    aiSuggestions: "AI Suggestions",
    moodEvolution: "Mood Evolution",
    wellnessScore: "Wellness Score",
    assessmentHistory: "Assessment History",
    createTreatmentPlan: "Create plan",
    activePlan: "Active plan",
    objectives: "Objectives",
    resources: "Resources",
    planDetails: "Plan details",
    noActivePlan: "No active plan",
    noteSaved: "Note saved",
    aiSuggestionGenerated: "Suggestion generated"
  }
};

export default function PatientManagement({ language, specialistEmail }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeTab, setActiveTab] = useState("active");
  const [sessionNote, setSessionNote] = useState("");
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const queryClient = useQueryClient();

  const { data: patientLinks, isLoading: loadingLinks, error: linksError } = useQuery({
    queryKey: ['patientLinks', specialistEmail],
    queryFn: async () => {
      if (!specialistEmail) return [];
      try {
        const links = await base44.entities.PatientTherapistLink.filter({ therapist_email: specialistEmail });
        console.log('[PatientManagement] Loaded patient links:', links);
        return links;
      } catch (error) {
        console.error('[PatientManagement] Error loading patient links:', error);
        return [];
      }
    },
    enabled: !!specialistEmail,
    initialData: [],
    refetchInterval: 5000,
  });

  const { data: appointments } = useQuery({
    queryKey: ['allAppointments', specialistEmail],
    queryFn: () => base44.entities.Appointment.filter({ specialist_email: specialistEmail }),
    enabled: !!specialistEmail,
    initialData: [],
  });

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries', selectedPatient?.patient_email],
    queryFn: () => base44.entities.MoodEntry.filter({ created_by: selectedPatient?.patient_email }),
    enabled: !!selectedPatient?.patient_email,
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments', selectedPatient?.patient_email],
    queryFn: () => base44.entities.WellnessAssessment.filter({ created_by: selectedPatient?.patient_email }),
    enabled: !!selectedPatient?.patient_email,
    initialData: [],
  });

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans', selectedPatient?.patient_email],
    queryFn: () => base44.entities.TreatmentPlan.filter({ created_by: selectedPatient?.patient_email }),
    enabled: !!selectedPatient?.patient_email,
    initialData: [],
  });

  const saveNoteMutation = useMutation({
    mutationFn: async ({ appointmentId, notes }) => {
      return await base44.entities.Appointment.update(appointmentId, { specialist_notes: notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['allAppointments']);
      toast.success(t.noteSaved);
      setSessionNote("");
    },
  });

  const generateAISuggestion = async () => {
    if (!selectedPatient) return;
    
    setIsGeneratingAI(true);
    try {
      const patientAppointments = appointments.filter(apt => apt.patient_email === selectedPatient.patient_email);
      const recentMoods = moodEntries.slice(-7);
      const recentAssessments = assessments.slice(-3);

      const prompt = `En tant que psychologue, génère une suggestion de note de séance pour ce patient:
      
Patient: ${selectedPatient.patient_name}
Nombre de séances: ${patientAppointments.length}
Humeur récente: ${recentMoods.map(m => m.primary_mood).join(', ')}
Dernières évaluations: ${recentAssessments.map(a => `${a.assessment_type}: ${a.severity_level}`).join(', ')}

Génère une suggestion de note professionnelle incluant:
- Observations principales
- Progrès notables
- Points d'attention
- Recommandations pour la prochaine séance

Format: paragraphe structuré et concis.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setSessionNote(response);
      toast.success(t.aiSuggestionGenerated);
    } catch (error) {
      console.error('AI generation error:', error);
      toast.error('Erreur lors de la génération');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const filteredLinks = patientLinks.filter(link => {
    const matchesSearch = link.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         link.patient_email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || link.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const getPatientStats = (patientEmail) => {
    const patientAppointments = appointments.filter(apt => apt.patient_email === patientEmail);
    const completedSessions = patientAppointments.filter(apt => apt.status === 'completed');
    const upcomingAppointments = patientAppointments.filter(apt => 
      apt.status !== 'cancelled' && new Date(apt.appointment_date) > new Date()
    ).sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));
    const lastSession = completedSessions.sort((a, b) => 
      new Date(b.appointment_date) - new Date(a.appointment_date)
    )[0];

    return {
      totalSessions: completedSessions.length,
      lastSession,
      nextAppointment: upcomingAppointments[0]
    };
  };

  if (selectedPatient) {
    const stats = getPatientStats(selectedPatient.patient_email);
    const patientAppointments = appointments.filter(apt => 
      apt.patient_email === selectedPatient.patient_email
    ).sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

    // Préparer les données de graphiques
    const moodData = moodEntries.slice(-14).map(entry => ({
      date: format(new Date(entry.date), 'dd/MM', { locale }),
      mood: entry.overall_intensity || 5
    }));

    const assessmentData = assessments.slice(-5).map(assessment => {
      const severityMap = { minimal: 1, mild: 2, moderate: 3, moderately_severe: 4, severe: 5 };
      return {
        date: format(new Date(assessment.date), 'dd/MM', { locale }),
        score: severityMap[assessment.severity_level] || 3,
        type: assessment.assessment_type
      };
    });

    const activePlan = treatmentPlans.find(plan => plan.status === 'active');

    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setSelectedPatient(null)}
              >
                ← Retour
              </Button>
              <div>
                <CardTitle className="text-2xl">{selectedPatient.patient_name}</CardTitle>
                <p className="text-sm text-gray-600">{selectedPatient.patient_email}</p>
              </div>
            </div>
            <Badge className={selectedPatient.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
              {t.status[selectedPatient.status]}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{stats.totalSessions}</p>
                    <p className="text-sm text-gray-600">{t.totalSessions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Activity className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-sm font-bold">
                      {stats.lastSession ? format(new Date(stats.lastSession.appointment_date), "dd MMM", { locale }) : '-'}
                    </p>
                    <p className="text-sm text-gray-600">{t.lastSession}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-purple-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                  <div>
                    <p className="text-sm font-bold">
                      {stats.nextAppointment ? format(new Date(stats.nextAppointment.appointment_date), "dd MMM", { locale }) : '-'}
                    </p>
                    <p className="text-sm text-gray-600">{t.nextAppointment}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="progress">
            <TabsList className="w-full grid grid-cols-2 md:grid-cols-5">
              <TabsTrigger value="progress">{t.progress}</TabsTrigger>
              <TabsTrigger value="history">{t.patientHistory}</TabsTrigger>
              <TabsTrigger value="sessionNotes">{t.sessionNotes}</TabsTrigger>
              <TabsTrigger value="treatmentPlan">{t.treatmentPlan}</TabsTrigger>
              <TabsTrigger value="notes">{t.notes}</TabsTrigger>
            </TabsList>

            <TabsContent value="progress" className="mt-4 space-y-6">
              {/* Évolution de l'humeur */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    {t.moodEvolution}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {moodData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={moodData}>
                        <defs>
                          <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 10]} />
                        <Tooltip />
                        <Area type="monotone" dataKey="mood" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorMood)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-gray-500 py-8">Aucune donnée d'humeur</p>
                  )}
                </CardContent>
              </Card>

              {/* Historique des évaluations */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5 text-green-500" />
                    {t.assessmentHistory}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {assessmentData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <RechartsLineChart data={assessmentData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 5]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2} />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-gray-500 py-8">Aucune évaluation</p>
                  )}
                </CardContent>
              </Card>

              {/* Indicateurs clés */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <LineChart className="w-8 h-8 text-blue-600" />
                      <div>
                        <p className="text-2xl font-bold">
                          {moodData.length > 0 ? moodData[moodData.length - 1].mood.toFixed(1) : '-'}
                        </p>
                        <p className="text-sm text-gray-700">Humeur actuelle</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-green-100">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Activity className="w-8 h-8 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold">{assessments.length}</p>
                        <p className="text-sm text-gray-700">Évaluations</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Target className="w-8 h-8 text-purple-600" />
                      <div>
                        <p className="text-2xl font-bold">{treatmentPlans.length}</p>
                        <p className="text-sm text-gray-700">Plans créés</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              <div className="space-y-3">
                {patientAppointments.map((apt, index) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900">
                          {format(new Date(apt.appointment_date), "EEEE d MMMM yyyy", { locale })}
                        </p>
                        <p className="text-sm text-gray-600">
                          {format(new Date(apt.appointment_date), "HH:mm", { locale })} - {apt.session_type}
                        </p>
                      </div>
                      <Badge className={
                        apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }>
                        {apt.status}
                      </Badge>
                    </div>
                    {apt.specialist_notes && (
                      <p className="mt-2 text-sm text-gray-700 bg-white p-2 rounded">
                        {apt.specialist_notes}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="sessionNotes" className="mt-4 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-500" />
                    {t.addNote}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>{t.sessionNotes}</Label>
                    <Textarea
                      value={sessionNote}
                      onChange={(e) => setSessionNote(e.target.value)}
                      placeholder="Écrivez vos observations de la séance..."
                      rows={6}
                      className="mt-2"
                    />
                  </div>
                  
                  <div className="flex gap-3">
                    <Button
                      onClick={generateAISuggestion}
                      disabled={isGeneratingAI}
                      variant="outline"
                      className="flex-1"
                    >
                      {isGeneratingAI ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          {t.generating}
                        </>
                      ) : (
                        <>
                          <Brain className="w-4 h-4 mr-2" />
                          {t.generateWithAI}
                        </>
                      )}
                    </Button>
                    
                    <Button
                      onClick={() => {
                        const latestAppointment = patientAppointments.find(apt => apt.status === 'completed');
                        if (latestAppointment && sessionNote) {
                          saveNoteMutation.mutate({
                            appointmentId: latestAppointment.id,
                            notes: sessionNote
                          });
                        }
                      }}
                      disabled={!sessionNote || saveNoteMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {t.saveNote}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Historique des notes */}
              <div className="space-y-3">
                {patientAppointments.filter(apt => apt.specialist_notes).map((apt, index) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <p className="text-sm font-semibold text-gray-700">
                            {format(new Date(apt.appointment_date), "EEEE d MMMM yyyy", { locale })}
                          </p>
                        </div>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {apt.specialist_notes}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="treatmentPlan" className="mt-4 space-y-4">
              {activePlan ? (
                <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Target className="w-5 h-5 text-purple-500" />
                        {t.activePlan}
                      </CardTitle>
                      <Badge className="bg-purple-500">{activePlan.duration}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{activePlan.title}</h4>
                      <p className="text-sm text-gray-700 mb-3">
                        {format(new Date(activePlan.start_date), "d MMM", { locale })} - {format(new Date(activePlan.end_date), "d MMM yyyy", { locale })}
                      </p>
                    </div>

                    {activePlan.primary_focus && activePlan.primary_focus.length > 0 && (
                      <div>
                        <Label className="text-sm font-semibold">Axes principaux</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {activePlan.primary_focus.map((focus, idx) => (
                            <Badge key={idx} variant="outline">{focus}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {activePlan.weekly_goals && activePlan.weekly_goals.length > 0 && (
                      <div>
                        <Label className="text-sm font-semibold">{t.objectives}</Label>
                        <div className="space-y-2 mt-2">
                          {activePlan.weekly_goals.map((goal, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-2 bg-white rounded">
                              <div className={`w-4 h-4 rounded-full ${goal.completed ? 'bg-green-500' : 'bg-gray-300'}`} />
                              <span className="text-sm">{goal.goal}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">Progression</span>
                        <span className="text-sm font-bold text-purple-600">
                          {activePlan.completion_percentage || 0}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                          style={{ width: `${activePlan.completion_percentage || 0}%` }}
                        />
                      </div>
                    </div>

                    <Button
                      onClick={() => navigate(`/TreatmentPlans?patient=${selectedPatient.patient_email}`)}
                      variant="outline"
                      className="w-full"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {t.planDetails}
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">{t.noActivePlan}</p>
                    <Button
                      onClick={() => navigate(`/TreatmentPlans?create=true&patient=${selectedPatient.patient_email}`)}
                      className="bg-gradient-to-r from-purple-500 to-pink-500"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {t.createTreatmentPlan}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Autres plans */}
              {treatmentPlans.filter(plan => plan.status !== 'active').length > 0 && (
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Plans précédents</Label>
                  {treatmentPlans.filter(plan => plan.status !== 'active').map((plan, idx) => (
                    <Card key={plan.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold">{plan.title}</p>
                            <p className="text-sm text-gray-600">
                              {format(new Date(plan.start_date), "d MMM yyyy", { locale })}
                            </p>
                          </div>
                          <Badge variant="outline">{plan.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-700">{selectedPatient.notes || "Aucune note"}</p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={() => navigate(`/Messages?patient=${selectedPatient.patient_email}`)}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              {t.sendMessage}
            </Button>
            <Button
              onClick={() => navigate(`/Appointments?patient=${selectedPatient.patient_email}`)}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t.appointments}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loadingLinks) {
    return (
      <Card className="border-none shadow-lg md:shadow-xl">
        <CardContent className="p-8 text-center">
          <p className="text-gray-500">Chargement des patients...</p>
        </CardContent>
      </Card>
    );
  }

  if (linksError) {
    return (
      <Card className="border-none shadow-lg md:shadow-xl">
        <CardContent className="p-8 text-center">
          <p className="text-red-500">Erreur lors du chargement: {linksError.message}</p>
        </CardContent>
      </Card>
    );
  }

  console.log('[PatientManagement] Rendering with', patientLinks?.length || 0, 'patient links');
  console.log('[PatientManagement] Specialist email:', specialistEmail);

  return (
    <Card className="border-none shadow-lg md:shadow-xl">
      <CardHeader className="pb-3 md:pb-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base md:text-xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5 md:w-6 md:h-6 text-purple-500" />
            {t.title} ({patientLinks?.length || 0})
          </CardTitle>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="active">{t.active}</TabsTrigger>
              <TabsTrigger value="all">{t.all}</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {filteredLinks.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noPatients}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLinks.map((link, index) => {
              const stats = getPatientStats(link.patient_email);
              
              return (
                <motion.div
                  key={link.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => setSelectedPatient(link)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold">
                          {link.patient_name?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{link.patient_name}</p>
                        <p className="text-sm text-gray-600">{link.patient_email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-900">{stats.totalSessions}</p>
                        <p className="text-xs text-gray-500">séances</p>
                      </div>
                      <Button size="sm" variant="outline">
                        {t.viewProfile}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}