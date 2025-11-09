import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Star, Sparkles, Crown, Shield } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Tarifs",
    subtitle: "Choisissez le plan qui vous convient",
    monthly: "Mensuel",
    yearly: "Annuel",
    save: "Économisez 20%",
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
    standard: {
      name: "Standard",
      price: "4 990",
      priceYearly: "47 900",
      description: "Pour un suivi régulier",
      popular: "Populaire",
      features: [
        "Tout du plan Gratuit",
        "Auto-évaluations illimitées",
        "Suivi détaillé de progression",
        "Définition d'objectifs personnalisés",
        "Ressources premium",
        "Gamification et badges",
        "Export de vos données"
      ],
      cta: "Choisir Standard"
    },
    premium: {
      name: "Premium",
      price: "19 990",
      priceYearly: "191 900",
      description: "Pour un accompagnement complet",
      features: [
        "Tout du plan Standard",
        "1 consultation/mois incluse",
        "Support prioritaire",
        "Accès anticipé aux nouvelles fonctionnalités",
        "Plans de traitement personnalisés",
        "Séances de groupe",
        "Webinaires exclusifs"
      ],
      cta: "Choisir Premium"
    },
    currency: "FCFA",
    perMonth: "/mois",
    perYear: "/an",
    consultation: "Consultations à la carte",
    consultationDesc: "Payez uniquement pour les consultations dont vous avez besoin",
    consultationPrices: {
      video: "De 25 000 à 50 000 FCFA",
      phone: "De 20 000 à 40 000 FCFA",
      chat: "De 15 000 à 30 000 FCFA",
      inPerson: "De 30 000 à 60 000 FCFA"
    },
    consultationTypes: {
      video: "Consultation vidéo",
      phone: "Consultation téléphonique",
      chat: "Consultation par chat",
      inPerson: "Consultation en personne"
    },
    note: "Les prix varient selon l'expérience du thérapeute et la durée de la séance",
    faq: "Questions fréquentes"
  },
  en: {
    title: "Pricing",
    subtitle: "Choose the plan that suits you",
    monthly: "Monthly",
    yearly: "Yearly",
    save: "Save 20%",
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
    standard: {
      name: "Standard",
      price: "4,990",
      priceYearly: "47,900",
      description: "For regular monitoring",
      popular: "Popular",
      features: [
        "Everything in Free",
        "Unlimited self-assessments",
        "Detailed progress tracking",
        "Set personalized goals",
        "Premium resources",
        "Gamification and badges",
        "Export your data"
      ],
      cta: "Choose Standard"
    },
    premium: {
      name: "Premium",
      price: "19,990",
      priceYearly: "191,900",
      description: "For complete support",
      features: [
        "Everything in Standard",
        "1 consultation/month included",
        "Priority support",
        "Early access to new features",
        "Personalized treatment plans",
        "Group sessions",
        "Exclusive webinars"
      ],
      cta: "Choose Premium"
    },
    currency: "XOF",
    perMonth: "/month",
    perYear: "/year",
    consultation: "Pay-per-consultation",
    consultationDesc: "Pay only for the consultations you need",
    consultationPrices: {
      video: "From 25,000 to 50,000 XOF",
      phone: "From 20,000 to 40,000 XOF",
      chat: "From 15,000 to 30,000 XOF",
      inPerson: "From 30,000 to 60,000 XOF"
    },
    consultationTypes: {
      video: "Video consultation",
      phone: "Phone consultation",
      chat: "Chat consultation",
      inPerson: "In-person consultation"
    },
    note: "Prices vary by therapist experience and session duration",
    faq: "Frequently Asked Questions"
  }
};

export default function Pricing() {
  const [language, setLanguage] = useState("fr");
  const [billingCycle, setBillingCycle] = useState("monthly");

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

  const plans = [
    {
      name: t.free.name,
      price: t.free.price,
      priceYearly: t.free.price,
      description: t.free.description,
      features: t.free.features,
      cta: t.free.cta,
      icon: Shield,
      gradient: "from-gray-400 to-gray-500",
      popular: false
    },
    {
      name: t.standard.name,
      price: t.standard.price,
      priceYearly: t.standard.priceYearly,
      description: t.standard.description,
      features: t.standard.features,
      cta: t.standard.cta,
      icon: Star,
      gradient: "from-blue-400 to-cyan-500",
      popular: true
    },
    {
      name: t.premium.name,
      price: t.premium.price,
      priceYearly: t.premium.priceYearly,
      description: t.premium.description,
      features: t.premium.features,
      cta: t.premium.cta,
      icon: Crown,
      gradient: "from-purple-400 to-pink-500",
      popular: false
    }
  ];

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

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-4 bg-white rounded-full p-2 shadow-lg">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                billingCycle === "monthly"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-600"
              }`}
            >
              {t.monthly}
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`px-6 py-2 rounded-full font-medium transition-all flex items-center gap-2 ${
                billingCycle === "yearly"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-600"
              }`}
            >
              {t.yearly}
              <Badge className="bg-green-500 text-white">
                {t.save}
              </Badge>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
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
                      <Sparkles className="w-3 h-3 mr-1" />
                      {t.standard.popular}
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
                      {billingCycle === "monthly" ? plan.price : plan.priceYearly}
                    </span>
                    <span className="text-gray-600 ml-2">
                      {t.currency}{billingCycle === "monthly" ? t.perMonth : t.perYear}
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
          ))}
        </div>

        {/* Consultation Pricing */}
        <Card className="border-none shadow-xl mb-16">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold mb-2">
              {t.consultation}
            </CardTitle>
            <p className="text-gray-600">
              {t.consultationDesc}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {Object.keys(t.consultationTypes).map((type) => (
                <div key={type} className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
                  <h4 className="font-bold text-lg text-gray-900 mb-2">
                    {t.consultationTypes[type]}
                  </h4>
                  <p className="text-2xl font-bold text-blue-600">
                    {t.consultationPrices[type]}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-600 text-center italic">
              * {t.note}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}