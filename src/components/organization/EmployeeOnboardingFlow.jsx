import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  PartyPopper, CheckCircle2, Clock, BookOpen, 
  Sparkles, Award, ArrowRight, PlayCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    welcome: "Bienvenue",
    welcomeMessage: "Nous sommes ravis de vous accueillir !",
    yourOnboarding: "Votre parcours d'intégration",
    progress: "Progression",
    checklist: "Votre checklist",
    training: "Modules de formation",
    completed: "Terminé",
    inProgress: "En cours",
    notStarted: "Non commencé",
    startModule: "Démarrer",
    continueModule: "Continuer",
    markComplete: "Marquer comme terminé",
    duration: "Durée",
    minutes: "min",
    congratulations: "Félicitations !",
    onboardingComplete: "Vous avez terminé votre intégration",
    getStarted: "Commencer mon parcours"
  },
  en: {
    welcome: "Welcome",
    welcomeMessage: "We're excited to have you on board!",
    yourOnboarding: "Your Onboarding Journey",
    progress: "Progress",
    checklist: "Your Checklist",
    training: "Training Modules",
    completed: "Completed",
    inProgress: "In Progress",
    notStarted: "Not Started",
    startModule: "Start",
    continueModule: "Continue",
    markComplete: "Mark as Complete",
    duration: "Duration",
    minutes: "min",
    congratulations: "Congratulations!",
    onboardingComplete: "You've completed your onboarding",
    getStarted: "Start My Journey"
  }
};

export default function EmployeeOnboardingFlow({ organization, user, language = "fr" }) {
  const [showWelcome, setShowWelcome] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: onboarding, isLoading } = useQuery({
    queryKey: ['employeeOnboarding', organization?.id, user?.email],
    queryFn: async () => {
      try {
        const onboardings = await base44.entities.EmployeeOnboarding.list();
        return onboardings.find(o => 
          o.organization_id === organization?.id && o.user_email === user?.email
        ) || null;
      } catch (error) {
        console.error('Error loading employee onboarding:', error);
        return null;
      }
    },
    enabled: !!organization?.id && !!user?.email,
  });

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!onboarding) return null;

  return (
    <>
      {/* Welcome Modal */}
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
                <p className="text-lg text-gray-600 mb-6">
                  {t.welcomeMessage}
                </p>
                <p className="text-sm text-gray-500 mb-8">
                  {organization.company_name} • {onboarding.department}
                </p>
                <Button
                  onClick={handleWelcomeDismiss}
                  className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-500 text-lg"
                >
                  {t.getStarted}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Onboarding Content */}
      <div className="space-y-6">
        {/* Progress Overview */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{t.yourOnboarding}</h3>
                <p className="text-sm text-gray-600">{organization.company_name}</p>
              </div>
              {onboarding.status === 'completed' ? (
                <Badge className="bg-green-500 text-white px-4 py-2">
                  <Award className="w-4 h-4 mr-2" />
                  {t.completed}
                </Badge>
              ) : (
                <Badge className="bg-blue-500 text-white px-4 py-2">
                  <Clock className="w-4 h-4 mr-2" />
                  {t.inProgress}
                </Badge>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t.progress}</span>
                <span className="font-bold text-gray-900">{onboarding.completion_percentage}%</span>
              </div>
              <Progress value={onboarding.completion_percentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Checklist */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-blue-600" />
              {t.checklist}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {onboarding.checklist_items?.map((item) => (
              <motion.div
                key={item.id}
                className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                  item.completed
                    ? 'bg-green-50 border-green-200'
                    : 'bg-white border-gray-200 hover:border-blue-300'
                }`}
              >
                <Checkbox
                  checked={item.completed}
                  onCheckedChange={() => toggleChecklistItem(item.id)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <p className={`font-medium ${item.completed ? 'text-green-900 line-through' : 'text-gray-900'}`}>
                    {item.title}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                </div>
                {item.completed && (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                )}
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Training Modules */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-purple-600" />
              {t.training}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {onboarding.training_modules?.map((module) => (
              <motion.div
                key={module.id}
                className={`p-5 rounded-xl border-2 ${
                  module.completed
                    ? 'bg-purple-50 border-purple-200'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className={`font-semibold text-lg ${module.completed ? 'text-purple-900' : 'text-gray-900'}`}>
                      {module.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{module.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {module.duration} {t.minutes}
                      </span>
                    </div>
                  </div>
                  {module.completed ? (
                    <Badge className="bg-purple-500 text-white">
                      <Sparkles className="w-3 h-3 mr-1" />
                      {t.completed}
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => updateModuleProgress(module.id, true)}
                      className="bg-gradient-to-r from-purple-500 to-pink-500"
                    >
                      <PlayCircle className="w-4 h-4 mr-2" />
                      {module.progress > 0 ? t.continueModule : t.startModule}
                    </Button>
                  )}
                </div>
                {!module.completed && module.progress > 0 && (
                  <Progress value={module.progress} className="h-2" />
                )}
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Completion Celebration */}
        {onboarding.status === 'completed' && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200"
          >
            <Award className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.congratulations}</h3>
            <p className="text-gray-600">{t.onboardingComplete}</p>
          </motion.div>
        )}
      </div>
    </>
  );
}