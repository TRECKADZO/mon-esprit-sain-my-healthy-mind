import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Creates default onboarding for new organization members
 */
export default function OnboardingInitializer() {
  const queryClient = useQueryClient();

  const createOnboarding = useMutation({
    mutationFn: async ({ organization, member, role }) => {
      // Default checklist based on role
      const defaultChecklist = [
        {
          id: "1",
          title: "Compléter votre profil",
          description: "Ajoutez vos informations personnelles et préférences",
          completed: false
        },
        {
          id: "2",
          title: "Explorer le tableau de bord",
          description: "Familiarisez-vous avec les fonctionnalités disponibles",
          completed: false
        },
        {
          id: "3",
          title: "Passer votre première évaluation",
          description: "Évaluez votre bien-être mental initial",
          completed: false
        },
        {
          id: "4",
          title: "Découvrir les ressources",
          description: "Explorez les outils et contenus de bien-être",
          completed: false
        }
      ];

      // Training modules
      const trainingModules = [
        {
          id: "1",
          title: "Introduction au bien-être mental",
          description: "Comprendre l'importance de la santé mentale au travail",
          duration: 15,
          completed: false,
          progress: 0
        },
        {
          id: "2",
          title: "Utiliser la plateforme Mon Esprit Sain",
          description: "Guide complet des fonctionnalités",
          duration: 20,
          completed: false,
          progress: 0
        },
        {
          id: "3",
          title: "Techniques de gestion du stress",
          description: "Apprenez des méthodes pratiques pour gérer le stress quotidien",
          duration: 25,
          completed: false,
          progress: 0
        }
      ];

      // Add role-specific modules
      if (role?.permissions?.includes('manage_employees')) {
        trainingModules.push({
          id: "4",
          title: "Soutenir le bien-être de votre équipe",
          description: "Guide pour les managers sur le bien-être des employés",
          duration: 30,
          completed: false,
          progress: 0
        });
      }

      const onboarding = await base44.entities.EmployeeOnboarding.create({
        organization_id: organization.id,
        user_email: member.user_email,
        user_name: member.user_name,
        role_id: member.role_id,
        department: member.department,
        start_date: new Date().toISOString(),
        checklist_items: defaultChecklist,
        training_modules: trainingModules,
        welcome_message_sent: false,
        completion_percentage: 0,
        status: 'pending'
      });

      // Send welcome email
      await base44.integrations.Core.SendEmail({
        to: member.user_email,
        subject: `Bienvenue chez ${organization.company_name} !`,
        body: `Bonjour ${member.user_name},\n\nBienvenue dans le programme de bien-être mental de ${organization.company_name} !\n\nVotre parcours d'intégration personnalisé vous attend sur la plateforme Mon Esprit Sain.\n\nVous y trouverez :\n- Une checklist personnalisée\n- Des modules de formation adaptés à votre rôle\n- Des ressources pour votre bien-être\n\nCommencez votre parcours : ${Deno.env.get('BASE44_APP_URL') || 'https://app.base44.com'}/EmployeeOnboarding\n\nÀ bientôt,\nL'équipe ${organization.company_name}`
      });

      return onboarding;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employeeOnboarding'] });
    }
  });

  return { createOnboarding };
}