import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Heart, Brain, Users, Zap, DollarSign } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Tarifs",
    subtitle: "Choisissez le plan qui vous convient",
    patients: "Patients",
    specialists: "Spécialistes",
    monthly: "mensuel",
    perSession: "par session",
    features: "Fonctionnalités incluses",
    cta: "Commencer",
    popular: "Populaire",
    patientPlans: {
      free: {
        name: "Gratuit",
        price: "0 FCFA",
        features: [
          "Journal d'humeur illimité",
          "Auto-évaluations de base",
          "Ressources éducatives",
          "Accès à la communauté",
          "Suivi des objectifs"
        ]
      },
      premium: {
        name: "Premium",
        price: "5 000 FCFA",
        features: [
          "Tout du plan Gratuit",
          "Plans de traitement IA",
          "Analyses avancées",
          "Consultations vidéo",
          "Support prioritaire",
          "Rapports détaillés"
        ]
      }
    },
    specialistPlans: {
      starter: {
        name: "Démarrage",
        price: "15 000 FCFA",
        features: [
          "Profil professionnel vérifié",
          "Gestion des rendez-vous",
          "Messagerie sécurisée",
          "Jusqu'à 20 patients",
          "Statistiques de base"
        ]
      },
      professional: {
        name: "Professionnel",
        price: "35 000 FCFA",
        features: [
          "Tout du plan Démarrage",
          "Patients illimités",
          "Analyses avancées",
          "Intégration calendrier",
          "Support prioritaire",
          "Marketing sur la plateforme"
        ]
      }
    },
    consultationNote: "Les tarifs de consultation sont fixés directement par chaque spécialiste."
  },
  en: {
    title: "Pricing",
    subtitle: "Choose the plan that suits you",
    patients: "Patients",
    specialists: "Specialists",
    monthly: "per month",
    perSession: "per session",
    features: "Included features",
    cta: "Get Started",
    popular: "Popular",
    patientPlans: {
      free: {
        name: "Free",
        price: "0 FCFA",
        features: [
          "Unlimited mood journal",
          "Basic self-assessments",
          "Educational resources",
          "Community access",
          "Goal tracking"
        ]
      },
      premium: {
        name: "Premium",
        price: "5,000 FCFA",
        features: [
          "Everything in Free",
          "AI treatment plans",
          "Advanced analytics",
          "Video consultations",
          "Priority support",
          "Detailed reports"
        ]
      }
    },
    specialistPlans: {
      starter: {
        name: "Starter",
        price: "15,000 FCFA",
        features: [
          "Verified professional profile",
          "Appointment management",
          "Secure messaging",
          "Up to 20 patients",
          "Basic statistics"
        ]
      },
      professional: {
        name: "Professional",
        price: "35,000 FCFA",
        features: [
          "Everything in Starter",
          "Unlimited patients",
          "Advanced analytics",
          "Calendar integration",
          "Priority support",
          "Platform marketing"
        ]
      }
    },
    consultationNote: "Consultation rates are set directly by each specialist."
  }
};

const PlanCard = ({ plan, index, isPopular, language }) => {
  const t = translations[language];
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="relative"
    >
      {isPopular && (
        <Badge className="absolute -top-3 right-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white z-10">
          {t.popular}
        </Badge>
      )}
      <Card className={`border-none shadow-xl hover:shadow-2xl transition-all h-full ${
        isPopular ? 'ring-2 ring-purple-500' : ''
      }`}>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900">
            {plan.name}
          </CardTitle>
          <div className="mt-4">
            <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
            <span className="text-gray-500 ml-2">{t.monthly}</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 mb-6">
            <p className="text-sm font-semibold text-gray-700">{t.features}:</p>
            {plan.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
          <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white">
            {t.cta}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function Pricing() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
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
  const isPatient = user?.profile_type === 'patient';
  const isSpecialist = user?.profile_type === 'specialist';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t.title}
          </h1>
          <p className="text-xl text-gray-600">{t.subtitle}</p>
        </div>

        {/* Show only Patient plans if user is a patient, or both if no profile type */}
        {(!user?.profile_type || isPatient) && (
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-8 flex items-center justify-center gap-3">
              <Heart className="w-8 h-8 text-pink-500" />
              {t.patients}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <PlanCard 
                plan={t.patientPlans.free} 
                index={0} 
                language={language}
              />
              <PlanCard 
                plan={t.patientPlans.premium} 
                index={1} 
                isPopular={true}
                language={language}
              />
            </div>
          </div>
        )}

        {/* Show specialist plans only if no user profile type (public view) */}
        {!user?.profile_type && (
          <div>
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-8 flex items-center justify-center gap-3">
              <Brain className="w-8 h-8 text-purple-500" />
              {t.specialists}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-8">
              <PlanCard 
                plan={t.specialistPlans.starter} 
                index={0} 
                language={language}
              />
              <PlanCard 
                plan={t.specialistPlans.professional} 
                index={1} 
                isPopular={true}
                language={language}
              />
            </div>
            <Card className="border-none shadow-xl bg-gradient-to-r from-blue-50 to-cyan-50 max-w-5xl mx-auto">
              <CardContent className="p-6 text-center">
                <DollarSign className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <p className="text-gray-700 text-lg">{t.consultationNote}</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}