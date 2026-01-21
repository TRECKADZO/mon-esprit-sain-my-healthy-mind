import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import PersonalizationWizard from "@/components/onboarding/PersonalizationWizard";

export default function PersonalizationPage() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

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

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const savePersonalizationMutation = useMutation({
    mutationFn: async (selectedGoals) => {
      // Vérifier si personnalisation existe déjà
      const existing = await base44.entities.UserPersonalization.list();
      
      if (existing && existing[0]) {
        // Mettre à jour au lieu de créer un doublon
        await base44.entities.UserPersonalization.update(existing[0].id, {
          selected_goals: selectedGoals,
          completed_at: new Date().toISOString()
        });
      } else {
        // Créer nouvelle personnalisation
        await base44.entities.UserPersonalization.create({
          selected_goals: selectedGoals,
          completed_at: new Date().toISOString()
        });
      }

      // Mettre à jour les paramètres utilisateur pour marquer l'onboarding comme terminé
      const userSettings = await base44.entities.UserSettings.list();
      if (userSettings && userSettings[0]) {
        await base44.entities.UserSettings.update(userSettings[0].id, {
          onboarding_completed: true
        });
      } else {
        await base44.entities.UserSettings.create({
          onboarding_completed: true
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
      queryClient.invalidateQueries({ queryKey: ['userPersonalization'] });
      window.location.href = createPageUrl("Dashboard");
    },
  });

  const handleComplete = (selectedGoals) => {
    savePersonalizationMutation.mutate(selectedGoals);
  };

  return (
    <PersonalizationWizard
      language={language}
      onComplete={handleComplete}
    />
  );
}