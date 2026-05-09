import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Check, Heart, Brain, Users, Building2, Hospital, Sparkles, ArrowRight, Gift, Briefcase, TrendingUp, Shield, Headphones } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    title: "Tarification",
    subtitle: "Des solutions adaptées à chaque pratique",
    patients: "Pour les Patients",
    specialists: "Pour les Professionnels",
    monthly: "/mois",
    annual: "/an",
    annually: "Facturation annuelle",
    monthlyBilling: "Facturation mensuelle",
    save: "Économisez 20%",
    features: "Inclus",
    cta: "Commencer",
    ctaFree: "Accéder gratuitement",
    contact: "Nous contacter",
    popular: "Le plus populaire",
    bestValue: "Meilleur rapport qualité-prix",
    unlimited: "Illimité",
    patientsFree: {
      title: "100% Gratuit pour les patients",
      description: "Toutes les fonctionnalités sont accessibles gratuitement",
      features: [
        "Journal d'humeur illimité",
        "Auto-évaluations complètes (PHQ-9, GAD-7, PSS)",
        "Ressources éducatives",
        "Communauté de soutien",
        "Plans de traitement personnalisés IA",
        "Messagerie sécurisée avec spécialistes",
        "Consultations vidéo/téléphone/chat",
        "Suivi des objectifs et progrès"
      ]
    },
    specialistPlans: {
      solo_starter: {
        name: "Psy Solo – Starter",
        patients: "Jusqu'à 30 patients",
        monthlyPrice: "8 900",
        annualPrice: "85 440",
        profile: "Psychologue débutant ou pratique légère",
        features: [
          "Profil professionnel vérifié",
          "Gestion des rendez-vous",
          "Messagerie sécurisée",
          "Jusqu'à 30 patients simultanés",
          "Statistiques de base",
          "Rappels automatiques",
          "Support par email"
        ]
      },
      solo_standard: {
        name: "Psy Solo – Standard",
        patients: "Jusqu'à 80 patients",
        monthlyPrice: "14 900",
        annualPrice: "143 040",
        profile: "Psychologue en cabinet privé",
        features: [
          "Tout de Starter",
          "Jusqu'à 80 patients simultanés",
          "Analyses avancées",
          "Intégration calendrier",
          "Notes de session IA",
          "Rapports de suivi patient",
          "Support prioritaire"
        ]
      },
      cabinet: {
        name: "Cabinet",
        patients: "3 à 6 psychologues",
        monthlyPrice: "49 000",
        annualPrice: "470 400",
        profile: "Cabinet de groupe",
        features: [
          "Tout de Standard",
          "Patients illimités",
          "3 à 6 comptes praticiens",
          "Tableau de bord cabinet",
          "Collaboration inter-praticiens",
          "Statistiques consolidées",
          "Formation équipe incluse",
          "Support dédié"
        ]
      },
      clinique: {
        name: "Clinique",
        patients: "7 à 15 psychologues",
        monthlyPrice: "89 000",
        annualPrice: "854 400",
        profile: "Clinique ou institution",
        features: [
          "Tout de Cabinet",
          "7 à 15 comptes praticiens",
          "API personnalisée",
          "Intégration dossier médical",
          "Analyses prédictives IA",
          "Audit de sécurité inclus",
          "Account manager dédié",
          "SLA garanti 99.9%"
        ]
      }
    },
    htNote: "Prix HT",
    annualSaving: "Économie annuelle",
    b2bTitle: "Pour les Entreprises",
    b2bSubtitle: "Programme de bien-être mental pour vos employés",
    b2bPlans: {
      starter: {
        name: "Starter Entreprise",
        seats: "10 à 50 employés",
        monthlyPrice: "5",
        annualPrice: "4",
        unit: "/ employé / mois",
        profile: "PME souhaitant démarrer",
        features: [
          "Accès complet pour chaque employé",
          "Tableau de bord RH anonymisé",
          "Rapports de bien-être agrégés",
          "Code d'invitation entreprise",
          "Support par email",
          "Onboarding guidé"
        ]
      },
      business: {
        name: "Business",
        seats: "51 à 200 employés",
        monthlyPrice: "4",
        annualPrice: "3.20",
        unit: "/ employé / mois",
        profile: "ETI en croissance",
        features: [
          "Tout de Starter",
          "Départements & rôles personnalisés",
          "Défis bien-être d'équipe",
          "Intégration SIRH (API)",
          "Gestionnaire de compte dédié",
          "Rapports mensuels détaillés",
          "Support prioritaire"
        ]
      },
      enterprise: {
        name: "Entreprise",
        seats: "200+ employés",
        monthlyPrice: "Sur devis",
        annualPrice: "Sur devis",
        unit: "",
        profile: "Grande entreprise & groupe",
        features: [
          "Tout de Business",
          "SSO & intégration annuaire (LDAP/AD)",
          "Contrat de service SLA 99.9%",
          "Audit de sécurité dédié",
          "Formations managers incluses",
          "Personnalisation marque blanche",
          "Account manager senior dédié",
          "Facturation centralisée"
        ]
      }
    },
    enterpriseTitle: "Besoin d'une solution sur mesure ?",
    enterpriseDesc: "Institutions, hôpitaux, ONG — contactez-nous pour une offre personnalisée",
    faq: {
      title: "Questions fréquentes",
      q1: "Puis-je changer de forfait ?",
      a1: "Oui, vous pouvez passer à un forfait supérieur à tout moment. Le changement est immédiat.",
      q2: "Y a-t-il des frais cachés ?",
      a2: "Non, les prix affichés sont tout compris. Pas de frais de mise en service ni de frais cachés.",
      q3: "Comment fonctionne l'essai gratuit ?",
      a3: "Testez gratuitement pendant 14 jours, sans carte bancaire requise.",
      q4: "Les données sont-elles sécurisées ?",
      a4: "Oui, toutes les données sont chiffrées de bout en bout et conformes aux normes de santé."
    }
  },
  en: {
    title: "Pricing",
    subtitle: "Solutions adapted to each practice",
    patients: "For Patients",
    specialists: "For Professionals",
    monthly: "/month",
    annual: "/year",
    annually: "Annual billing",
    monthlyBilling: "Monthly billing",
    save: "Save 20%",
    features: "Included",
    cta: "Get Started",
    ctaFree: "Access for free",
    contact: "Contact us",
    popular: "Most popular",
    bestValue: "Best value",
    unlimited: "Unlimited",
    patientsFree: {
      title: "100% Free for patients",
      description: "All features are accessible for free",
      features: [
        "Unlimited mood journal",
        "Complete self-assessments (PHQ-9, GAD-7, PSS)",
        "Educational resources",
        "Support community",
        "AI personalized treatment plans",
        "Secure messaging with specialists",
        "Video/phone/chat consultations",
        "Goal and progress tracking"
      ]
    },
    specialistPlans: {
      solo_starter: {
        name: "Psy Solo – Starter",
        patients: "Up to 30 patients",
        monthlyPrice: "8,900",
        annualPrice: "85,440",
        profile: "Beginning psychologist or light practice",
        features: [
          "Verified professional profile",
          "Appointment management",
          "Secure messaging",
          "Up to 30 simultaneous patients",
          "Basic statistics",
          "Automatic reminders",
          "Email support"
        ]
      },
      solo_standard: {
        name: "Psy Solo – Standard",
        patients: "Up to 80 patients",
        monthlyPrice: "14,900",
        annualPrice: "143,040",
        profile: "Private practice psychologist",
        features: [
          "Everything in Starter",
          "Up to 80 simultaneous patients",
          "Advanced analytics",
          "Calendar integration",
          "AI session notes",
          "Patient tracking reports",
          "Priority support"
        ]
      },
      cabinet: {
        name: "Practice",
        patients: "3 to 6 psychologists",
        monthlyPrice: "49,000",
        annualPrice: "470,400",
        profile: "Group practice",
        features: [
          "Everything in Standard",
          "Unlimited patients",
          "3 to 6 practitioner accounts",
          "Practice dashboard",
          "Inter-practitioner collaboration",
          "Consolidated statistics",
          "Team training included",
          "Dedicated support"
        ]
      },
      clinique: {
        name: "Clinic",
        patients: "7 to 15 psychologists",
        monthlyPrice: "89,000",
        annualPrice: "854,400",
        profile: "Clinic or institution",
        features: [
          "Everything in Practice",
          "7 to 15 practitioner accounts",
          "Custom API",
          "Medical record integration",
          "AI predictive analytics",
          "Security audit included",
          "Dedicated account manager",
          "99.9% SLA guaranteed"
        ]
      }
    },
    htNote: "Excl. tax",
    annualSaving: "Annual savings",
    b2bTitle: "For Companies",
    b2bSubtitle: "Employee mental wellness program",
    b2bPlans: {
      starter: {
        name: "Company Starter",
        seats: "10 to 50 employees",
        monthlyPrice: "5",
        annualPrice: "4",
        unit: "/ employee / month",
        profile: "SMBs getting started",
        features: [
          "Full access for each employee",
          "Anonymized HR dashboard",
          "Aggregated wellness reports",
          "Company invitation code",
          "Email support",
          "Guided onboarding"
        ]
      },
      business: {
        name: "Business",
        seats: "51 to 200 employees",
        monthlyPrice: "4",
        annualPrice: "3.20",
        unit: "/ employee / month",
        profile: "Growing mid-size companies",
        features: [
          "Everything in Starter",
          "Custom departments & roles",
          "Team wellness challenges",
          "HRIS integration (API)",
          "Dedicated account manager",
          "Detailed monthly reports",
          "Priority support"
        ]
      },
      enterprise: {
        name: "Enterprise",
        seats: "200+ employees",
        monthlyPrice: "Custom",
        annualPrice: "Custom",
        unit: "",
        profile: "Large companies & groups",
        features: [
          "Everything in Business",
          "SSO & directory integration (LDAP/AD)",
          "99.9% SLA service contract",
          "Dedicated security audit",
          "Manager training included",
          "White-label customization",
          "Senior dedicated account manager",
          "Centralized billing"
        ]
      }
    },
    enterpriseTitle: "Need a custom solution?",
    enterpriseDesc: "Institutions, hospitals, NGOs — contact us for a personalized offer",
    faq: {
      title: "Frequently asked questions",
      q1: "Can I change my plan?",
      a1: "Yes, you can upgrade at any time. The change is immediate.",
      q2: "Are there hidden fees?",
      a2: "No, the prices shown are all-inclusive. No setup fees or hidden costs.",
      q3: "How does the free trial work?",
      a3: "Try free for 14 days, no credit card required.",
      q4: "Is data secure?",
      a4: "Yes, all data is end-to-end encrypted and compliant with health standards."
    }
  }
};

const PlanIcon = ({ type }) => {
  const icons = {
    solo_starter: Brain,
    solo_standard: Sparkles,
    cabinet: Building2,
    clinique: Hospital
  };
  const Icon = icons[type] || Brain;
  return <Icon className="w-8 h-8" />;
};

const SpecialistPlanCard = ({ planKey, plan, index, isPopular, isBestValue, language, isAnnual }) => {
  const t = translations[language];
  const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
  const period = isAnnual ? t.annual : t.monthly;
  
  const gradients = {
    solo_starter: "from-blue-500 to-cyan-500",
    solo_standard: "from-purple-500 to-pink-500",
    cabinet: "from-orange-500 to-red-500",
    clinique: "from-emerald-500 to-teal-500"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="relative h-full"
    >
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white z-10 px-4 py-1">
          ⭐ {t.popular}
        </Badge>
      )}
      {isBestValue && (
        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-green-500 to-emerald-500 text-white z-10 px-4 py-1">
          💎 {t.bestValue}
        </Badge>
      )}
      <Card className={`border-none shadow-xl hover:shadow-2xl transition-all h-full flex flex-col ${
        isPopular ? 'ring-2 ring-purple-500 scale-105' : ''
      }`}>
        <CardHeader className="pb-4">
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradients[planKey]} flex items-center justify-center text-white mb-4 shadow-lg`}>
            <PlanIcon type={planKey} />
          </div>
          <CardTitle className="text-xl font-bold text-gray-900">
            {plan.name}
          </CardTitle>
          <p className="text-sm text-gray-500">{plan.profile}</p>
          <Badge variant="outline" className="w-fit mt-2">
            <Users className="w-3 h-3 mr-1" />
            {plan.patients}
          </Badge>
          <div className="mt-4">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-gray-900">{price}</span>
              <span className="text-lg text-gray-500">FCFA</span>
            </div>
            <span className="text-sm text-gray-500">{period} ({t.htNote})</span>
          </div>
          {isAnnual && (
            <div className="mt-2 text-sm text-green-600 font-medium">
              {t.annualSaving}: {Math.round(parseInt(plan.monthlyPrice.replace(/\s/g, '').replace(',', '')) * 12 * 0.2).toLocaleString()} FCFA
            </div>
          )}
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <div className="space-y-3 mb-6 flex-1">
            <p className="text-sm font-semibold text-gray-700">{t.features}:</p>
            {plan.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
          <Button className={`w-full bg-gradient-to-r ${gradients[planKey]} hover:opacity-90 text-white`}>
            {t.cta}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function Pricing() {
  const [language, setLanguage] = useState("fr");
  const [isAnnual, setIsAnnual] = useState(true);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
          >
            {t.title}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600"
          >
            {t.subtitle}
          </motion.p>
        </div>

        {/* Patients Section - FREE */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8 flex items-center justify-center gap-3">
            <Heart className="w-8 h-8 text-pink-500" />
            {t.patients}
          </h2>
          <Card className="border-none shadow-2xl bg-gradient-to-r from-green-50 via-emerald-50 to-teal-50 max-w-4xl mx-auto overflow-hidden">
            <CardContent className="p-8 md:p-12">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl">
                    <Gift className="w-12 h-12 text-white" />
                  </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">
                    {t.patientsFree.title}
                  </h3>
                  <p className="text-lg text-gray-600 mb-6">
                    {t.patientsFree.description}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                    {t.patientsFree.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <Link to={createPageUrl("Dashboard")}>
                    <Button size="lg" className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white shadow-lg">
                      {t.ctaFree}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Specialists Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4 flex items-center justify-center gap-3">
            <Brain className="w-8 h-8 text-purple-500" />
            {t.specialists}
          </h2>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-10">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-gray-900' : 'text-gray-500'}`}>
              {t.monthlyBilling}
            </span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-purple-500"
            />
            <span className={`text-sm font-medium ${isAnnual ? 'text-gray-900' : 'text-gray-500'}`}>
              {t.annually}
            </span>
            {isAnnual && (
              <Badge className="bg-green-100 text-green-700 ml-2">
                {t.save}
              </Badge>
            )}
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SpecialistPlanCard
              planKey="solo_starter"
              plan={t.specialistPlans.solo_starter}
              index={0}
              language={language}
              isAnnual={isAnnual}
            />
            <SpecialistPlanCard
              planKey="solo_standard"
              plan={t.specialistPlans.solo_standard}
              index={1}
              isPopular={true}
              language={language}
              isAnnual={isAnnual}
            />
            <SpecialistPlanCard
              planKey="cabinet"
              plan={t.specialistPlans.cabinet}
              index={2}
              language={language}
              isAnnual={isAnnual}
            />
            <SpecialistPlanCard
              planKey="clinique"
              plan={t.specialistPlans.clinique}
              index={3}
              isBestValue={true}
              language={language}
              isAnnual={isAnnual}
            />
          </div>
        </div>

        {/* B2B / Entreprises Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-2 flex items-center justify-center gap-3">
            <Briefcase className="w-8 h-8 text-indigo-500" />
            {t.b2bTitle}
          </h2>
          <p className="text-center text-gray-600 mb-10">{t.b2bSubtitle}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Starter */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all h-full flex flex-col">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white mb-4 shadow-lg">
                    <Users className="w-8 h-8" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900">{t.b2bPlans.starter.name}</CardTitle>
                  <p className="text-sm text-gray-500">{t.b2bPlans.starter.profile}</p>
                  <Badge variant="outline" className="w-fit mt-2">
                    <Users className="w-3 h-3 mr-1" />{t.b2bPlans.starter.seats}
                  </Badge>
                  <div className="mt-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-gray-900">{isAnnual ? t.b2bPlans.starter.annualPrice : t.b2bPlans.starter.monthlyPrice}€</span>
                    </div>
                    <span className="text-sm text-gray-500">{t.b2bPlans.starter.unit}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="space-y-3 mb-6 flex-1">
                    {t.b2bPlans.starter.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{f}</span>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full bg-gradient-to-r from-blue-400 to-indigo-500 hover:opacity-90 text-white">
                    {t.cta} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Business */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative">
              <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white z-10 px-4 py-1">
                ⭐ {t.popular}
              </Badge>
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all h-full flex flex-col ring-2 ring-indigo-500 scale-105">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white mb-4 shadow-lg">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900">{t.b2bPlans.business.name}</CardTitle>
                  <p className="text-sm text-gray-500">{t.b2bPlans.business.profile}</p>
                  <Badge variant="outline" className="w-fit mt-2">
                    <Users className="w-3 h-3 mr-1" />{t.b2bPlans.business.seats}
                  </Badge>
                  <div className="mt-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-gray-900">{isAnnual ? t.b2bPlans.business.annualPrice : t.b2bPlans.business.monthlyPrice}€</span>
                    </div>
                    <span className="text-sm text-gray-500">{t.b2bPlans.business.unit}</span>
                  </div>
                  {isAnnual && (
                    <div className="mt-2 text-sm text-green-600 font-medium">{t.save}</div>
                  )}
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="space-y-3 mb-6 flex-1">
                    {t.b2bPlans.business.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{f}</span>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white">
                    {t.cta} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Enterprise */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="border-none shadow-xl hover:shadow-2xl transition-all h-full flex flex-col">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white mb-4 shadow-lg">
                    <Shield className="w-8 h-8" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900">{t.b2bPlans.enterprise.name}</CardTitle>
                  <p className="text-sm text-gray-500">{t.b2bPlans.enterprise.profile}</p>
                  <Badge variant="outline" className="w-fit mt-2">
                    <Users className="w-3 h-3 mr-1" />{t.b2bPlans.enterprise.seats}
                  </Badge>
                  <div className="mt-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-gray-900">{isAnnual ? t.b2bPlans.enterprise.annualPrice : t.b2bPlans.enterprise.monthlyPrice}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="space-y-3 mb-6 flex-1">
                    {t.b2bPlans.enterprise.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{f}</span>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" className="w-full border-slate-700 text-slate-700 hover:bg-slate-50">
                    <Headphones className="w-4 h-4 mr-2" />{t.contact}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Enterprise CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <Card className="border-none shadow-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
            <CardContent className="p-8 md:p-12 text-center">
              <Hospital className="w-16 h-16 mx-auto mb-6 opacity-90" />
              <h3 className="text-3xl font-bold mb-4">{t.enterpriseTitle}</h3>
              <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">{t.enterpriseDesc}</p>
              <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 shadow-lg">
                {t.contact}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* FAQ */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            {t.faq.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { q: t.faq.q1, a: t.faq.a1 },
              { q: t.faq.q2, a: t.faq.a2 },
              { q: t.faq.q3, a: t.faq.a3 },
              { q: t.faq.q4, a: t.faq.a4 }
            ].map((faq, idx) => (
              <Card key={idx} className="border-none shadow-lg">
                <CardContent className="p-6">
                  <h4 className="font-bold text-gray-900 mb-2">{faq.q}</h4>
                  <p className="text-gray-600">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}