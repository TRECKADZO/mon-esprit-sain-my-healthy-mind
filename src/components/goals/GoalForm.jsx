import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Créer un objectif",
    goalTitle: "Titre de l'objectif",
    description: "Description",
    category: "Catégorie",
    targetType: "Type d'objectif",
    targetValue: "Valeur cible",
    startDate: "Date de début",
    targetDate: "Date cible",
    create: "Créer",
    cancel: "Annuler",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      sleep: "Sommeil",
      therapy: "Thérapie",
      meditation: "Méditation",
      exercise: "Exercice",
      social: "Social",
      other: "Autre"
    },
    targetTypes: {
      score_reduction: "Réduction de score",
      score_increase: "Augmentation de score",
      frequency: "Fréquence",
      streak: "Série",
      custom: "Personnalisé"
    }
  },
  en: {
    title: "Create a Goal",
    goalTitle: "Goal Title",
    description: "Description",
    category: "Category",
    targetType: "Goal Type",
    targetValue: "Target Value",
    startDate: "Start Date",
    targetDate: "Target Date",
    create: "Create",
    cancel: "Cancel",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      sleep: "Sleep",
      therapy: "Therapy",
      meditation: "Meditation",
      exercise: "Exercise",
      social: "Social",
      other: "Other"
    },
    targetTypes: {
      score_reduction: "Score Reduction",
      score_increase: "Score Increase",
      frequency: "Frequency",
      streak: "Streak",
      custom: "Custom"
    }
  }
};

export default function GoalForm({ onClose, language }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "anxiety",
    target_type: "score_reduction",
    target_value: 0,
    start_date: new Date().toISOString().split('T')[0],
    target_date: ""
  });

  const t = translations[language];
  const queryClient = useQueryClient();

  const createGoalMutation = useMutation({
    mutationFn: (data) => base44.entities.MentalHealthGoal.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentalHealthGoals'] });
      onClose();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createGoalMutation.mutate({
      ...formData,
      status: "active",
      current_value: 0,
      progress_percentage: 0
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="max-w-2xl w-full"
      >
        <Card className="border-none shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t.title}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>{t.goalTitle}</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ex: Réduire mon anxiété de 20%"
                  required
                />
              </div>

              <div>
                <Label>{t.description}</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Décrivez votre objectif..."
                  className="h-24"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t.category}</Label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  >
                    {Object.entries(t.categories).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label>{t.targetType}</Label>
                  <select
                    value={formData.target_type}
                    onChange={(e) => setFormData({ ...formData, target_type: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  >
                    {Object.entries(t.targetTypes).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>{t.targetValue}</Label>
                  <Input
                    type="number"
                    value={formData.target_value}
                    onChange={(e) => setFormData({ ...formData, target_value: Number(e.target.value) })}
                    required
                  />
                </div>

                <div>
                  <Label>{t.startDate}</Label>
                  <Input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>{t.targetDate}</Label>
                  <Input
                    type="date"
                    value={formData.target_date}
                    onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                  {t.cancel}
                </Button>
                <Button
                  type="submit"
                  disabled={createGoalMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white"
                >
                  {t.create}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}