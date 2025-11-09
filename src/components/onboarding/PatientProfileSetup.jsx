import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Heart, ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Finaliser votre profil",
    subtitle: "Aidez-nous à mieux vous accompagner",
    interests: "Domaines d'intérêt (optionnel)",
    anxiety: "Anxiété",
    depression: "Dépression",
    stress: "Gestion du stress",
    sleep: "Sommeil",
    relationships: "Relations",
    selfCare: "Soin de soi",
    goals: "Vos objectifs principaux (optionnel)",
    goalsPlaceholder: "Ex: Mieux gérer mon anxiété, améliorer mon sommeil...",
    notifications: "Notifications",
    dailyReminders: "Recevoir des rappels quotidiens pour le journal d'humeur",
    weeklyTips: "Recevoir des conseils hebdomadaires de bien-être",
    continue: "Accéder au tableau de bord",
    completing: "Finalisation...",
    skip: "Passer cette étape"
  },
  en: {
    title: "Complete your profile",
    subtitle: "Help us support you better",
    interests: "Areas of interest (optional)",
    anxiety: "Anxiety",
    depression: "Depression",
    stress: "Stress management",
    sleep: "Sleep",
    relationships: "Relationships",
    selfCare: "Self-care",
    goals: "Your main goals (optional)",
    goalsPlaceholder: "E.g: Better manage my anxiety, improve my sleep...",
    notifications: "Notifications",
    dailyReminders: "Receive daily mood journal reminders",
    weeklyTips: "Receive weekly wellness tips",
    continue: "Go to dashboard",
    completing: "Completing...",
    skip: "Skip this step"
  }
};

export default function PatientProfileSetup({ open, language = "fr" }) {
  const [interests, setInterests] = useState([]);
  const [goals, setGoals] = useState("");
  const [dailyReminders, setDailyReminders] = useState(true);
  const [weeklyTips, setWeeklyTips] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const t = translations[language];

  const interestOptions = [
    { id: "anxiety", label: t.anxiety },
    { id: "depression", label: t.depression },
    { id: "stress", label: t.stress },
    { id: "sleep", label: t.sleep },
    { id: "relationships", label: t.relationships },
    { id: "selfCare", label: t.selfCare }
  ];

  const completeMutation = useMutation({
    mutationFn: async () => {
      // Update user profile
      await base44.auth.updateMe({ 
        profile_completed: true,
        onboarding_completed: true
      });

      // Create user settings
      const settings = await base44.entities.UserSettings.list();
      if (settings.length === 0) {
        await base44.entities.UserSettings.create({
          language: language,
          mood_reminders: dailyReminders,
          wellness_tips: weeklyTips
        });
      } else {
        await base44.entities.UserSettings.update(settings[0].id, {
          mood_reminders: dailyReminders,
          wellness_tips: weeklyTips
        });
      }

      // Create initial goals if provided
      if (goals.trim()) {
        const goalsList = goals.split(',').map(g => g.trim()).filter(g => g);
        for (const goal of goalsList) {
          await base44.entities.MentalHealthGoal.create({
            title: goal,
            category: interests[0] || 'general',
            target_type: 'custom',
            target_value: 100,
            status: 'active'
          });
        }
      }
    },
    onSuccess: () => {
      window.location.href = '/Dashboard';
    },
  });

  const handleToggleInterest = (interestId) => {
    setInterests(prev => 
      prev.includes(interestId)
        ? prev.filter(id => id !== interestId)
        : [...prev, interestId]
    );
  };

  const handleContinue = () => {
    setIsProcessing(true);
    completeMutation.mutate();
  };

  const handleSkip = () => {
    setIsProcessing(true);
    base44.auth.updateMe({ 
      profile_completed: true,
      onboarding_completed: true
    }).then(() => {
      window.location.href = '/Dashboard';
    });
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-3xl font-bold text-center">
            {t.title}
          </DialogTitle>
          <DialogDescription className="text-center text-lg">
            {t.subtitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-6">
          <div>
            <Label className="text-base font-semibold text-gray-900 mb-3 block">
              {t.interests}
            </Label>
            <div className="grid grid-cols-2 gap-3">
              {interestOptions.map((option) => (
                <div
                  key={option.id}
                  onClick={() => handleToggleInterest(option.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    interests.includes(option.id)
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={interests.includes(option.id)}
                      onCheckedChange={() => handleToggleInterest(option.id)}
                    />
                    <span className="font-medium text-gray-900">{option.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-base font-semibold text-gray-900 mb-3 block">
              {t.goals}
            </Label>
            <Textarea
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              placeholder={t.goalsPlaceholder}
              className="min-h-[100px]"
            />
          </div>

          <div>
            <Label className="text-base font-semibold text-gray-900 mb-3 block">
              {t.notifications}
            </Label>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <Checkbox
                  checked={dailyReminders}
                  onCheckedChange={setDailyReminders}
                  id="daily"
                />
                <Label htmlFor="daily" className="cursor-pointer flex-1">
                  {t.dailyReminders}
                </Label>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <Checkbox
                  checked={weeklyTips}
                  onCheckedChange={setWeeklyTips}
                  id="weekly"
                />
                <Label htmlFor="weekly" className="cursor-pointer flex-1">
                  {t.weeklyTips}
                </Label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={isProcessing}
            className="flex-1"
          >
            {t.skip}
          </Button>
          <Button
            onClick={handleContinue}
            disabled={isProcessing}
            className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
          >
            {isProcessing ? t.completing : t.continue}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}