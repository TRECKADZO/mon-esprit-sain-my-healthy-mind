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
import { Card, CardContent } from "@/components/ui/card";
import { Users, Stethoscope, ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import CountrySelector from "./CountrySelector";
import { Checkbox } from "@/components/ui/checkbox";

const translations = {
  fr: {
    title: "Choisissez votre profil",
    subtitle: "Pour personnaliser votre expérience",
    patient: {
      title: "Patient",
      description: "Je cherche du soutien et des ressources pour mon bien-être mental",
      features: [
        "Journal d'humeur personnalisé",
        "Auto-évaluations validées",
        "Accès aux ressources",
        "Consultation avec des spécialistes",
        "Communauté de soutien"
      ]
    },
    specialist: {
      title: "Spécialiste",
      description: "Je suis un professionnel de la santé mentale",
      features: [
        "Profil professionnel vérifié",
        "Gestion de consultations",
        "Calendrier de disponibilités",
        "Dossiers patients sécurisés",
        "Statistiques et rapports"
      ]
    },
    continue: "Continuer",
    selecting: "Sélection..."
  },
  en: {
    title: "Choose your profile",
    subtitle: "To personalize your experience",
    patient: {
      title: "Patient",
      description: "I'm looking for support and resources for my mental wellbeing",
      features: [
        "Personalized mood journal",
        "Validated self-assessments",
        "Access to resources",
        "Consultation with specialists",
        "Support community"
      ]
    },
    specialist: {
      title: "Specialist",
      description: "I'm a mental health professional",
      features: [
        "Verified professional profile",
        "Consultation management",
        "Availability calendar",
        "Secure patient records",
        "Statistics and reports"
      ]
    },
    continue: "Continue",
    selecting: "Selecting..."
  }
};

export default function ProfileTypeSelector({ open, language = "fr" }) {
  const [selectedType, setSelectedType] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCountrySelector, setShowCountrySelector] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const t = translations[language];

  const updateProfileMutation = useMutation({
    mutationFn: async (profileType) => {
      console.log('Updating profile type to:', profileType);
      
      // For organization, redirect directly to signup
      if (profileType === 'organization') {
        await base44.auth.updateMe({ 
          profile_type: profileType,
          profile_completed: false,
          onboarding_completed: false
        });
        return { skipCountry: true };
      }
      
      // For patient and specialist, set profile type
      return base44.auth.updateMe({ 
        profile_type: profileType,
        profile_completed: false,
        onboarding_completed: false
      });
    },
    onSuccess: (result) => {
      setIsProcessing(false);
      
      // If organization, skip country selector and go directly
      if (result?.skipCountry || selectedType === 'organization') {
        window.location.href = '/#/OrganizationSignup';
      } else {
        setShowCountrySelector(true);
      }
    },
    onError: (error) => {
      console.error('Error updating profile:', error);
      setIsProcessing(false);
      alert(language === 'fr' 
        ? 'Erreur lors de la sélection du profil. Veuillez réessayer.' 
        : 'Error selecting profile. Please try again.');
    }
  });

  const handleSelectProfile = (type) => {
    setSelectedType(type);
  };

  const handleContinue = () => {
    if (selectedType) {
      setIsProcessing(true);
      updateProfileMutation.mutate(selectedType);
    }
  };

  const handleCountrySelected = () => {
    // Country selector will handle the redirect
  };

  const profiles = [
    {
      type: "patient",
      icon: Users,
      gradient: "from-blue-500 to-cyan-500",
      data: t.patient
    },
    {
      type: "specialist",
      icon: Stethoscope,
      gradient: "from-purple-500 to-pink-500",
      data: t.specialist
    },
    {
      type: "organization",
      icon: Users,
      gradient: "from-green-500 to-emerald-500",
      data: {
        title: language === 'fr' ? 'Entreprise' : 'Organization',
        description: language === 'fr' ? 'Je représente une entreprise' : 'I represent an organization',
        features: [
          language === 'fr' ? 'Tableau de bord B2B' : 'B2B Dashboard',
          language === 'fr' ? 'Gestion des employés' : 'Employee Management',
          language === 'fr' ? 'Analytics d\'équipe' : 'Team Analytics',
          language === 'fr' ? 'Invitations d\'employés' : 'Employee Invitations',
          language === 'fr' ? 'Rapports personnalisés' : 'Custom Reports'
        ]
      }
    }
  ];

  if (showCountrySelector) {
    return (
      <CountrySelector 
        open={true} 
        language={language} 
        profileType={selectedType}
        onComplete={handleCountrySelected}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center mb-2">
            {t.title}
          </DialogTitle>
          <DialogDescription className="text-center text-lg">
            {t.subtitle}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6">
          {profiles.map((profile, index) => (
            <motion.div
              key={profile.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`cursor-pointer transition-all duration-300 ${
                  selectedType === profile.type
                    ? `ring-4 ring-${profile.gradient.split('-')[1]}-500 shadow-2xl`
                    : "hover:shadow-xl"
                }`}
                onClick={() => handleSelectProfile(profile.type)}
              >
                <CardContent className="p-6">
                  <div className="text-center mb-6">
                    <div className={`w-20 h-20 bg-gradient-to-br ${profile.gradient} rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                      <profile.icon className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {profile.data.title}
                    </h3>
                    <p className="text-gray-600">
                      {profile.data.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {profile.data.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {selectedType === profile.type && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-4 p-3 bg-green-50 rounded-lg text-center"
                    >
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-1" />
                      <p className="text-sm font-semibold text-green-700">Sélectionné</p>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg mx-6">
          <Checkbox
            id="terms"
            checked={acceptedTerms}
            onCheckedChange={setAcceptedTerms}
            className="mt-1"
          />
          <label htmlFor="terms" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
            {language === 'fr' ? (
              <>
                J'accepte les{" "}
                <a href="/#/Terms" target="_blank" className="text-blue-600 hover:underline font-medium">
                  conditions d'utilisation
                </a>
                , la{" "}
                <a href="/#/Privacy" target="_blank" className="text-blue-600 hover:underline font-medium">
                  politique de confidentialité
                </a>
                {" "}et les{" "}
                <a href="/#/Legal" target="_blank" className="text-blue-600 hover:underline font-medium">
                  mesures de sécurité
                </a>
              </>
            ) : (
              <>
                I accept the{" "}
                <a href="/#/Terms" target="_blank" className="text-blue-600 hover:underline font-medium">
                  terms of service
                </a>
                , the{" "}
                <a href="/#/Privacy" target="_blank" className="text-blue-600 hover:underline font-medium">
                  privacy policy
                </a>
                {" "}and the{" "}
                <a href="/#/Legal" target="_blank" className="text-blue-600 hover:underline font-medium">
                  security measures
                </a>
              </>
            )}
          </label>
        </div>

        <div className="flex justify-center pt-4">
          <Button
            onClick={handleContinue}
            disabled={!selectedType || isProcessing || !acceptedTerms}
            size="lg"
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white px-12 py-6 text-lg"
          >
            {isProcessing ? t.selecting : t.continue}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}