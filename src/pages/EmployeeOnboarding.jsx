import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  PartyPopper, CheckCircle2, Clock, BookOpen, 
  Sparkles, Award, ArrowRight, PlayCircle, Heart,
  Calendar, MessageCircle, ClipboardCheck, User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    welcome: "Bienvenue",
    welcomeTo: "Bienvenue chez",
    yourOnboarding: "Votre parcours d'intégration",
    progress: "Progression",
    overview: "Vue d'ensemble",
    checklist: "Ma checklist",
    training: "Formations",
    completed: "Terminé",
    inProgress: "En cours",
    notStarted: "Non commencé",
    startModule: "Démarrer",
    continueModule: "Continuer",
    completeModule: "Terminer",
    markComplete: "Marquer comme terminé",
    duration: "Durée",
    minutes: "min",
    congratulations: "Félicitations !",
    onboardingComplete: "Vous avez terminé votre intégration",
    goToDashboard: "Accéder au tableau de bord",
    quickActions: "Actions rapides",
    completeProfile: "Compléter mon profil",
    takeAssessment: "Passer une évaluation",
    exploreResources: "Explorer les ressources",
    yourJourney: "Votre parcours",
    daysLeft: "jours restants"
  },
  en: {
    welcome: "Welcome",
    welcomeTo: "Welcome to",
    yourOnboarding: "Your Onboarding Journey",
    progress: "Progress",
    overview: "Overview",
    checklist: "My Checklist",
    training: "Training",
    completed: "Completed",
    inProgress: "In Progress",
    notStarted: "Not Started",
    startModule: "Start",
    continueModule: "Continue",
    completeModule: "Complete",
    markComplete: "Mark as Complete",
    duration: "Duration",
    minutes: "min",
    congratulations: "Congratulations!",
    onboardingComplete: "You've completed your onboarding",
    goToDashboard: "Go to Dashboard",
    quickActions: "Quick Actions",
    completeProfile: "Complete My Profile",
    takeAssessment: "Take Assessment",
    exploreResources: "Explore Resources",
    yourJourney: "Your Journey",
    daysLeft: "days left"
  }
};

export default function EmployeeOnboarding() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: organizations } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => base44.entities.Organization.list(),
    initialData: [],
  });

  const { data: onboarding, isLoading } = useQuery({
    queryKey: ['employeeOnboarding', user?.email],
    queryFn: async () => {
      const onboardings = await base44.entities.EmployeeOnboarding.list();
      return onboardings.find(o => o.user_email === user?.email);
    },
    enabled: !!user?.email,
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
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  useEffect(() => {
    if (onboarding && !onboarding.welcome_message_sent) {
      setShowWelcome(true);
    }
  }, [onboarding]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.EmployeeOnboarding.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employeeOnboarding'] });
    }
  });

  const handleWelcomeDismiss = async () => {
    if (onboarding) {
      await updateMutation.mutateAsync({
        id: onboarding.id,
        data: {
          welcome_message_sent: true,
          status: 'in_progress'
        }
      });
    }
    setShowWelcome(false);
  };

  const toggleChecklistItem = (itemId) => {
    if (!onboarding) return;
    
    const updatedChecklist = onboarding.checklist_items.map(item => 
      item.id === itemId 
        ? { ...item, completed: !item.completed, completed_date: !item.completed ? new Date().toISOString() : null }
        : item
    );

    const completedCount = updatedChecklist.filter(i => i.completed).length;
    const totalCount = updatedChecklist.length;
    const checklistProgress = totalCount > 0 ? (completedCount / totalCount) * 50 : 0;

    const completedModules = onboarding.training_modules?.filter(m => m.completed).length || 0;
    const totalModules = onboarding.training_modules?.length || 0;
    const trainingProgress = totalModules > 0 ? (completedModules / totalModules) * 50 : 0;

    const totalProgress = Math.round(checklistProgress + trainingProgress);
    const newStatus = totalProgress === 100 ? 'completed' : 'in_progress';

    updateMutation.mutate({
      id: onboarding.id,
      data: {
        checklist_items: updatedChecklist,
        completion_percentage: totalProgress,
        status: newStatus,
        completed_date: newStatus === 'completed' ? new Date().toISOString() : null
      }
    });
  };

  const updateModuleProgress = (moduleId, completed) => {
    if (!onboarding) return;

    const updatedModules = onboarding.training_modules.map(module =>
      module.id === moduleId
        ? { ...module, completed, completed_date: completed ? new Date().toISOString() : null, progress: completed ? 100 : module.progress }
        : module
    );

    const completedModules = updatedModules.filter(m => m.completed).length;
    const totalModules = updatedModules.length;
    const trainingProgress = (completedModules / totalModules) * 50;

    const completedChecklist = onboarding.checklist_items?.filter(i => i.completed).length || 0;
    const totalChecklist = onboarding.checklist_items?.length || 0;
    const checklistProgress = totalChecklist > 0 ? (completedChecklist / totalChecklist) * 50 : 0;

    const totalProgress = Math.round(checklistProgress + trainingProgress);
    const newStatus = totalProgress === 100 ? 'completed' : 'in_progress';

    updateMutation.mutate({
      id: onboarding.id,
      data: {
        training_modules: updatedModules,
        completion_percentage: totalProgress,
        status: newStatus,
        completed_date: newStatus === 'completed' ? new Date().toISOString() : null
      }
    });
  };

  const organization = organizations.find(org => org.id === onboarding?.organization_id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!onboarding) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Aucun parcours d'intégration</h2>
            <Button onClick={() => window.location.href = createPageUrl("Dashboard")}>
              Retour au tableau de bord
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleWelcomeDismiss}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8"
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <PartyPopper className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-3">
                  {t.welcome}, {onboarding.user_name}! 🎉
                </h2>
                <p className="text-lg text-gray-600 mb-2">
                  {t.welcomeTo}
                </p>
                <p className="text-xl font-bold text-blue-600 mb-6">
                  {organization?.company_name}
                </p>
                <p className="text-sm text-gray-500 mb-8">
                  {onboarding.department}
                </p>
                <Button
                  onClick={handleWelcomeDismiss}
                  className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-500 text-lg"
                >
                  {t.yourJourney}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 pb-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{t.yourOnboarding}</h1>
                <p className="text-gray-600">{organization?.company_name}</p>
              </div>
              {onboarding.status === 'completed' && (
                <Button
                  onClick={() => window.location.href = createPageUrl("Dashboard")}
                  className="bg-gradient-to-r from-green-500 to-emerald-500"
                >
                  {t.goToDashboard}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>

            <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">{t.progress}</span>
                      <span className="font-bold text-gray-900">{onboarding.completion_percentage}%</span>
                    </div>
                    <Progress value={onboarding.completion_percentage} className="h-3" />
                  </div>
                  <div className="ml-6">
                    {onboarding.status === 'completed' ? (
                      <Badge className="bg-green-500 text-white px-4 py-2 text-base">
                        <Award className="w-5 h-5 mr-2" />
                        {t.completed}
                      </Badge>
                    ) : (
                      <Badge className="bg-blue-500 text-white px-4 py-2 text-base">
                        <Clock className="w-5 h-5 mr-2" />
                        {t.inProgress}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg">
              <TabsTrigger value="overview">{t.overview}</TabsTrigger>
              <TabsTrigger value="checklist">{t.checklist}</TabsTrigger>
              <TabsTrigger value="training">{t.training}</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-base">{t.checklist}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {onboarding.checklist_items?.slice(0, 4).map((item) => (
                          <div key={item.id} className="flex items-center gap-2">
                            {item.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                            ) : (
                              <Clock className="w-5 h-5 text-gray-400" />
                            )}
                            <span className={`text-sm ${item.completed ? 'text-green-700 line-through' : 'text-gray-700'}`}>
                              {item.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-base">{t.training}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {onboarding.training_modules?.slice(0, 3).map((module) => (
                          <div key={module.id} className="flex items-center gap-2">
                            {module.completed ? (
                              <Sparkles className="w-5 h-5 text-purple-600" />
                            ) : (
                              <BookOpen className="w-5 h-5 text-gray-400" />
                            )}
                            <span className={`text-sm ${module.completed ? 'text-purple-700' : 'text-gray-700'}`}>
                              {module.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base">{t.quickActions}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-3">
                    <Button
                      variant="outline"
                      className="justify-start h-auto py-4"
                      onClick={() => window.location.href = createPageUrl("Profile")}
                    >
                      <User className="w-5 h-5 mr-3 text-blue-600" />
                      <div className="text-left">
                        <p className="font-medium">{t.completeProfile}</p>
                      </div>
                    </Button>
                    <Button
                      variant="outline"
                      className="justify-start h-auto py-4"
                      onClick={() => window.location.href = createPageUrl("Assessments")}
                    >
                      <ClipboardCheck className="w-5 h-5 mr-3 text-purple-600" />
                      <div className="text-left">
                        <p className="font-medium">{t.takeAssessment}</p>
                      </div>
                    </Button>
                    <Button
                      variant="outline"
                      className="justify-start h-auto py-4"
                      onClick={() => window.location.href = createPageUrl("Resources")}
                    >
                      <BookOpen className="w-5 h-5 mr-3 text-green-600" />
                      <div className="text-left">
                        <p className="font-medium">{t.exploreResources}</p>
                      </div>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="checklist" className="space-y-3">
              {onboarding.checklist_items?.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-start gap-4 p-5 rounded-xl border-2 transition-all cursor-pointer ${
                    item.completed
                      ? 'bg-green-50 border-green-200'
                      : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                  }`}
                  onClick={() => toggleChecklistItem(item.id)}
                >
                  <Checkbox
                    checked={item.completed}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className={`font-semibold text-lg ${item.completed ? 'text-green-900 line-through' : 'text-gray-900'}`}>
                      {item.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    {item.completed && item.completed_date && (
                      <p className="text-xs text-green-600 mt-2">
                        ✓ {new Date(item.completed_date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}
                      </p>
                    )}
                  </div>
                  {item.completed && (
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  )}
                </motion.div>
              ))}
            </TabsContent>

            <TabsContent value="training" className="space-y-4">
              {onboarding.training_modules?.map((module) => (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-6 rounded-xl border-2 ${
                    module.completed
                      ? 'bg-purple-50 border-purple-200'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="w-5 h-5 text-purple-600" />
                        <h4 className={`font-bold text-lg ${module.completed ? 'text-purple-900' : 'text-gray-900'}`}>
                          {module.title}
                        </h4>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{module.description}</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          {module.duration} {t.minutes}
                        </div>
                        {module.completed && module.completed_date && (
                          <div className="text-xs text-purple-600">
                            ✓ {new Date(module.completed_date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}
                          </div>
                        )}
                      </div>
                    </div>
                    {module.completed ? (
                      <Badge className="bg-purple-500 text-white px-4 py-2">
                        <Sparkles className="w-4 h-4 mr-1" />
                        {t.completed}
                      </Badge>
                    ) : (
                      <Button
                        onClick={() => updateModuleProgress(module.id, true)}
                        className="bg-gradient-to-r from-purple-500 to-pink-500"
                      >
                        <PlayCircle className="w-4 h-4 mr-2" />
                        {module.progress > 0 ? t.completeModule : t.startModule}
                      </Button>
                    )}
                  </div>
                  {!module.completed && module.progress > 0 && (
                    <div className="mt-3">
                      <Progress value={module.progress} className="h-2" />
                    </div>
                  )}
                </motion.div>
              ))}
            </TabsContent>
          </Tabs>

          {onboarding.status === 'completed' && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-8 text-center p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200 shadow-lg"
            >
              <Award className="w-20 h-20 text-green-600 mx-auto mb-4" />
              <h3 className="text-3xl font-bold text-gray-900 mb-3">{t.congratulations}</h3>
              <p className="text-lg text-gray-600 mb-6">{t.onboardingComplete}</p>
              <Button
                onClick={() => window.location.href = createPageUrl("Dashboard")}
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-12 px-8 text-lg"
              >
                {t.goToDashboard}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}