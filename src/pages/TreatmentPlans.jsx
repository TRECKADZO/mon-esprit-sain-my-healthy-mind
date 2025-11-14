
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Calendar, Target, TrendingUp, History, AlertCircle } from "lucide-react";
import PlanGenerator from "../components/treatment/PlanGenerator";
import CurrentPlan from "../components/treatment/CurrentPlan";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
// Assuming these are custom components and need to be imported for a fully functioning file
import PageTransition from "@/components/animations/PageTransition";
import ScaleIn from "@/components/animations/ScaleIn";
import PullToRefresh from "@/components/common/PullToRefresh";

const translations = {
  fr: {
    title: "Plans de traitement",
    subtitle: "Plans personnalisés générés par IA pour votre bien-être",
    current: "Plan actuel",
    generate: "Générer un plan",
    history: "Historique",
    noPreviousPlans: "Aucun plan précédent",
    status: {
      active: "Actif",
      completed: "Complété",
      paused: "En pause",
      cancelled: "Annulé"
    },
    viewPlan: "Voir le plan",
    completion: "Progression",
    accessDenied: "Accès restreint",
    patientsOnly: "Les plans de traitement sont disponibles uniquement pour les patients."
  },
  en: {
    title: "Treatment Plans",
    subtitle: "AI-generated personalized plans for your wellbeing",
    current: "Current Plan",
    generate: "Generate Plan",
    history: "History",
    noPreviousPlans: "No previous plans",
    status: {
      active: "Active",
      completed: "Completed",
      paused: "Paused",
      cancelled: "Cancelled"
    },
    viewPlan: "View plan",
    completion: "Progress",
    accessDenied: "Access Restricted",
    patientsOnly: "Treatment plans are only available for patients."
  }
};

const statusColors = {
  active: "bg-green-100 text-green-800",
  completed: "bg-blue-100 text-blue-800",
  paused: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800"
};

export default function TreatmentPlans() {
  const [language, setLanguage] = useState("fr");
  const [showGenerator, setShowGenerator] = useState(false);
  const [user, setUser] = useState(null);

  const queryClient = useQueryClient(); // Initialize useQueryClient

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date'),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 10),
    initialData: [],
  });

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.list(),
    initialData: [],
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Check if user is a patient
  const isPatient = user?.profile_type === 'patient';

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['treatmentPlans'] });
  };

  // Show access denied for non-patients
  if (user && !isPatient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.accessDenied}</h2>
              <p className="text-gray-600 text-lg">{t.patientsOnly}</p>
              <Button
                onClick={() => window.location.href = '/Dashboard'}
                className="mt-6 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white active:scale-95"
              >
                Retour au tableau de bord
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const activePlan = treatmentPlans.find(plan => plan.status === 'active');
  const previousPlans = treatmentPlans.filter(plan => plan.status !== 'active');

  const handlePlanGenerated = () => {
    setShowGenerator(false);
    queryClient.invalidateQueries({ queryKey: ['treatmentPlans'] }); // Invalidate to refresh the list
  };

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                  <Sparkles className="w-10 h-10 text-purple-500" />
                  {t.title}
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            <Tabs defaultValue="current" className="space-y-6">
              <TabsList className="grid w-full max-w-md grid-cols-3 bg-white shadow-lg rounded-xl">
                <TabsTrigger value="current" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                  <Target className="w-4 h-4 mr-2" />
                  {t.current}
                </TabsTrigger>
                <TabsTrigger value="generate" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t.generate}
                </TabsTrigger>
                <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white">
                  <History className="w-4 h-4 mr-2" />
                  {t.history}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="current">
                <CurrentPlan
                  plan={activePlan}
                  language={language}
                  onNoPlan={() => setShowGenerator(true)}
                />
              </TabsContent>

              <TabsContent value="generate">
                <PlanGenerator
                  assessments={assessments}
                  moodEntries={moodEntries}
                  goals={goals}
                  language={language}
                  onPlanGenerated={handlePlanGenerated}
                />
              </TabsContent>

              <TabsContent value="history">
                <div className="space-y-4">
                  {previousPlans.length > 0 ? (
                    previousPlans.map((plan, index) => (
                      <motion.div
                        key={plan.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <CardTitle className="text-xl font-bold text-gray-900 mb-2">
                                  {plan.title}
                                </CardTitle>
                                <div className="flex flex-wrap gap-2 mb-2">
                                  {plan.primary_focus?.map((focus, idx) => (
                                    <span key={idx} className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
                                      {focus}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[plan.status]}`}>
                                {t.status[plan.status]}
                              </span>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Début</p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {format(new Date(plan.start_date), "d MMM yyyy", { locale })}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Fin</p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {format(new Date(plan.end_date), "d MMM yyyy", { locale })}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 mb-1">{t.completion}</p>
                                <p className="text-sm font-semibold text-gray-900">{plan.completion_percentage}%</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Amélioration</p>
                                <p className="text-sm font-semibold text-green-600">
                                  +{plan.wellness_baseline - plan.current_wellness}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  ) : (
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-12 text-center">
                        <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400 text-lg">{t.noPreviousPlans}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}
