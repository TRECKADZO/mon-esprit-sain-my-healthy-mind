import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Brain, Shield, Users, Building2, Sparkles, ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import SocialShare from "../components/social/SocialShare";

const translations = {
  fr: {
    title: "Prenez soin de votre santé mentale",
    subtitle: "Plateforme complète pour votre bien-être mental et émotionnel",
    getStarted: "Commencer",
    forIndividuals: "Pour les particuliers",
    forCompanies: "Pour les entreprises",
    features: {
      title: "Fonctionnalités",
      assessment: "Auto-évaluations",
      assessmentDesc: "Tests validés scientifiquement",
      mood: "Journal d'humeur",
      moodDesc: "Suivez vos émotions quotidiennes",
      therapy: "Thérapie en ligne",
      therapyDesc: "Consultez des professionnels certifiés",
      resources: "Ressources",
      resourcesDesc: "Contenu validé par des experts"
    },
    forBusiness: {
      title: "Solution B2B pour entreprises",
      desc: "Améliorez le bien-être de vos équipes",
      analytics: "Analyses agrégées et anonymisées",
      challenges: "Défis d'équipe personnalisés",
      support: "Support dédié",
      compliance: "Conformité RGPD garantie",
      createOrg: "Créer une organisation",
      joinOrg: "Rejoindre avec un code"
    }
  },
  en: {
    title: "Take care of your mental health",
    subtitle: "Complete platform for your mental and emotional well-being",
    getStarted: "Get Started",
    forIndividuals: "For individuals",
    forCompanies: "For companies",
    features: {
      title: "Features",
      assessment: "Self-assessments",
      assessmentDesc: "Scientifically validated tests",
      mood: "Mood journal",
      moodDesc: "Track your daily emotions",
      therapy: "Online therapy",
      therapyDesc: "Consult certified professionals",
      resources: "Resources",
      resourcesDesc: "Expert-validated content"
    },
    forBusiness: {
      title: "B2B solution for companies",
      desc: "Improve your team's well-being",
      analytics: "Aggregated and anonymized analytics",
      challenges: "Personalized team challenges",
      support: "Dedicated support",
      compliance: "GDPR compliance guaranteed",
      createOrg: "Create an organization",
      joinOrg: "Join with a code"
    }
  }
};

export default function Home() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        setUser(null);
      }
    };
    loadUser();

    const loadSettings = async () => {
      try {
        const settings = await base44.entities.UserSettings.list();
        if (settings[0]?.language) {
          setLanguage(settings[0].language);
        }
      } catch (error) {
        console.error("Error loading settings:", error);
      }
    };
    loadSettings();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 pb-24">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl mb-6 shadow-2xl">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
            {t.title}
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            {t.subtitle}
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              onClick={() => window.location.href = createPageUrl('Dashboard')}
              size="lg"
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white px-8"
            >
              {t.getStarted}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              onClick={() => window.location.href = createPageUrl('OrganizationSignup')}
              size="lg"
              variant="outline"
              className="border-2"
            >
              <Building2 className="w-5 h-5 mr-2" />
              {t.forBusiness.createOrg}
            </Button>
            <Button
              onClick={() => window.location.href = createPageUrl('EmployeeSignup')}
              size="lg"
              variant="outline"
              className="border-2"
            >
              <Users className="w-5 h-5 mr-2" />
              {t.forBusiness.joinOrg}
            </Button>
            <SocialShare language={language} variant="button" />
          </div>
        </motion.div>
      </div>

      {/* Features for Individuals */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-12">{t.forIndividuals}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold mb-2">{t.features.assessment}</h3>
                <p className="text-gray-600 text-sm">{t.features.assessmentDesc}</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-6 h-6 text-pink-600" />
                </div>
                <h3 className="text-lg font-bold mb-2">{t.features.mood}</h3>
                <p className="text-gray-600 text-sm">{t.features.moodDesc}</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-bold mb-2">{t.features.therapy}</h3>
                <p className="text-gray-600 text-sm">{t.features.therapyDesc}</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-bold mb-2">{t.features.resources}</h3>
                <p className="text-gray-600 text-sm">{t.features.resourcesDesc}</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* B2B Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <Card className="border-none shadow-2xl bg-gradient-to-r from-blue-500 to-purple-500 text-white overflow-hidden">
          <CardContent className="p-8 md:p-12">
            <div className="flex items-center gap-3 mb-4">
              <Building2 className="w-8 h-8" />
              <h2 className="text-3xl font-bold">{t.forBusiness.title}</h2>
            </div>
            <p className="text-xl mb-8 text-white/90">{t.forBusiness.desc}</p>
            
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 flex-shrink-0" />
                <div>
                  <p className="font-semibold">{t.forBusiness.analytics}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 flex-shrink-0" />
                <div>
                  <p className="font-semibold">{t.forBusiness.challenges}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 flex-shrink-0" />
                <div>
                  <p className="font-semibold">{t.forBusiness.support}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="w-6 h-6 flex-shrink-0" />
                <div>
                  <p className="font-semibold">{t.forBusiness.compliance}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-4 flex-wrap">
              <Button
                onClick={() => window.location.href = createPageUrl('OrganizationSignup')}
                size="lg"
                className="bg-white text-blue-600 hover:bg-gray-100"
              >
                {t.forBusiness.createOrg}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                onClick={() => window.location.href = createPageUrl('EmployeeSignup')}
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white/10"
              >
                {t.forBusiness.joinOrg}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}