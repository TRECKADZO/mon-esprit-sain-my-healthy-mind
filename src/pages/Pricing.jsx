import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, Star, Crown, Shield, Users, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Tarifs",
    subtitle: "Des plans adaptés à vos besoins",
    patients: "Pour les patients",
    specialists: "Pour les spécialistes",
    free: {
      name: "Gratuit",
      price: "0",
      description: "Pour commencer votre parcours",
      features: [
        "Journal d'humeur illimité",
        "1 auto-évaluation par mois",
        "Accès aux ressources de base",
        "Communauté de soutien",
        "Numéros d'urgence"
      ],
      cta: "Commencer gratuitement"
    },
    premium: {
      name: "Premium",
      price: "4 990",
      description: "Pour un accompagnement complet",
      popular: "Populaire",
      features: [
        "Tout du plan Gratuit",
        "Auto-évaluations illimitées",
        "Suivi détaillé de progression",
        "Définition d'objectifs personnalisés",
        "Ressources premium",
        "Gamification et badges",
        "Export de vos données",
        "Support prioritaire",
        "Réduction sur les consultations"
      ],
      cta: "Choisir Premium"
    },
    specialistFree: {
      name: "Gratuit",
      price: "0",
      description: "Pour tester la plateforme",
      features: [
        "Profil professionnel basique",
        "Jusqu'à 5 patients",
        "Calendrier de disponibilités",
        "Messagerie sécurisée",
        "Commission 20% sur consultations"
      ],
      cta: "Créer mon profil"
    },
    specialistPremium: {
      name: "Premium Pro",
      price: "19 990",
      description: "Pour développer votre pratique",
      features: [
        "Tout du plan Gratuit",
        "Profil détaillé avec vidéo",
        "Patients illimités",
        "Commission réduite 10%",
        "Statistiques détaillées",
        "Gestion avancée des RDV",
        "Dossiers patients sécurisés",
        "Facturation automatique",
        "Badge vérifié",
        "Visibilité prioritaire"
      ],
      cta: "Passer à Premium Pro"
    },
    currency: "FCFA",
    perMonth: "/mois",
    consultation: "Consultations à la carte",
    consultationDesc: "Tarifs fixés librement par les spécialistes",
    consultationRange: "Fourchette typique : 15 000 - 60 000 FCFA",
    note: "Les spécialistes Premium bénéficient d'une commission réduite sur toutes leurs consultations"
  },
  en: {
    title: "Pricing",
    subtitle: "Plans adapted to your needs",
    patients: "For patients",
    specialists: "For specialists",
    free: {
      name: "Free",
      price: "0",
      description: "To start your journey",
      features: [
        "Unlimited mood journal",
        "1 self-assessment per month",
        "Access to basic resources",
        "Support community",
        "Emergency numbers"
      ],
      cta: "Start for free"
    },
    premium: {
      name: "Premium",
      price: "4,990",
      description: "For complete support",
      popular: "Popular",
      features: [
        "Everything in Free",
        "Unlimited self-assessments",
        "Detailed progress tracking",
        "Set personalized goals",
        "Premium resources",
        "Gamification and badges",
        "Export your data",
        "Priority support",
        "Discount on consultations"
      ],
      cta: "Choose Premium"
    },
    specialistFree: {
      name: "Free",
      price: "0",
      description: "To test the platform",
      features: [
        "Basic professional profile",
        "Up to 5 patients",
        "Availability calendar",
        "Secure messaging",
        "20% commission on consultations"
      ],
      cta: "Create my profile"
    },
    specialistPremium: {
      name: "Premium Pro",
      price: "19,990",
      description: "To grow your practice",
      features: [
        "Everything in Free",
        "Detailed profile with video",
        "Unlimited patients",
        "Reduced 10% commission",
        "Detailed statistics",
        "Advanced appointment management",
        "Secure patient records",
        "Automatic billing",
        "Verified badge",
        "Priority visibility"
      ],
      cta: "Upgrade to Premium Pro"
    },
    currency: "XOF",
    perMonth: "/month",
    consultation: "Pay-per-consultation",
    consultationDesc: "Rates freely set by specialists",
    consultationRange: "Typical range: 15,000 - 60,000 XOF",
    note: "Premium specialists benefit from a reduced commission on all their consultations"
  }
};

export default function Pricing() {
  const [language, setLanguage] = useState("fr");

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

  const t = translations[language];

  const patientPlans = [
    {
      name: t.free.name,
      price: t.free.price,
      description: t.free.description,
      features: t.free.features,
      cta: t.free.cta,
      icon: Shield,
      gradient: "from-gray-400 to-gray-500",
      popular: false
    },
    {
      name: t.premium.name,
      price: t.premium.price,
      description: t.premium.description,
      features: t.premium.features,
      cta: t.premium.cta,
      icon: Crown,
      gradient: "from-blue-400 to-cyan-500",
      popular: true
    }
  ];

  const specialistPlans = [
    {
      name: t.specialistFree.name,
      price: t.specialistFree.price,
      description: t.specialistFree.description,
      features: t.specialistFree.features,
      cta: t.specialistFree.cta,
      icon: Stethoscope,
      gradient: "from-gray-400 to-gray-500",
      popular: false
    },
    {
      name: t.specialistPremium.name,
      price: t.specialistPremium.price,
      description: t.specialistPremium.description,
      features: t.specialistPremium.features,
      cta: t.specialistPremium.cta,
      icon: Star,
      gradient: "from-purple-400 to-pink-500",
      popular: true
    }
  ];

  const PlanCard = ({ plan, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={plan.popular ? "md:-mt-4 md:mb-4" : ""}
    >
      <Card className={`border-none shadow-2xl h-full relative ${
        plan.popular ? "ring-2 ring-blue-500" : ""
      }`}>
        {plan.popular && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-1">
              <Star className="w-3 h-3 mr-1" />
              {t.premium.popular}
            </Badge>
          </div>
        )}
        
        <CardHeader className="text-center pb-8">
          <div className={`w-16 h-16 bg-gradient-to-br ${plan.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
            {React.createElement(plan.icon, { className: "w-8 h-8 text-white" })}
          </div>
          <CardTitle className="text-2xl font-bold mb-2">
            {plan.name}
          </CardTitle>
          <p className="text-gray-600 text-sm mb-6">
            {plan.description}
          </p>
          <div className="mb-2">
            <span className="text-5xl font-bold text-gray-900">
              {plan.price}
            </span>
            <span className="text-gray-600 ml-2">
              {t.currency}{plan.price !== "0" ? t.perMonth : ""}
            </span>
          </div>
        </CardHeader>

        <CardContent>
          <ul className="space-y-4 mb-8">
            {plan.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{feature}</span>
              </li>
            ))}
          </ul>

          <Button
            onClick={() => base44.auth.redirectToLogin()}
            className={`w-full py-6 text-lg ${
              plan.popular
                ? "bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white shadow-lg"
                : "bg-gray-100 hover:bg-gray-200 text-gray-900"
            }`}
          >
            {plan.cta}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
            {t.title}
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            {t.subtitle}
          </p>
        </div>

        <Tabs defaultValue="patients" className="mb-16">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-white shadow-lg h-14">
            <TabsTrigger value="patients" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white text-base">
              <Users className="w-4 h-4 mr-2" />
              {t.patients}
            </TabsTrigger>
            <TabsTrigger value="specialists" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white text-base">
              <Stethoscope className="w-4 h-4 mr-2" />
              {t.specialists}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="patients" className="mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {patientPlans.map((plan, index) => (
                <PlanCard key={index} plan={plan} index={index} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="specialists" className="mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {specialistPlans.map((plan, index) => (
                <PlanCard key={index} plan={plan} index={index} />
              ))}
            </div>

            <Card className="border-none shadow-xl mt-12 max-w-3xl mx-auto">
              <CardContent className="p-8 text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {t.consultation}
                </h3>
                <p className="text-gray-600 mb-4">
                  {t.consultationDesc}
                </p>
                <p className="text-xl font-bold text-blue-600 mb-4">
                  {t.consultationRange}
                </p>
                <p className="text-sm text-gray-500 italic">
                  * {t.note}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}