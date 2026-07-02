import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { CheckCircle, AlertTriangle, AlertCircle, BookOpen, Phone } from "lucide-react";
import { motion } from "framer-motion";
import ICD10Coding from "@/components/interop/ICD10Coding";
import SnomedCTCoding from "@/components/interop/SnomedCTCoding";
import SmartSuggestions from "@/components/assessment/SmartSuggestions";
import TriageRedirectBanner from "@/components/assessment/TriageRedirectBanner";

const translations = {
  fr: {
    title: "Résultats de votre évaluation",
    yourScore: "Votre score",
    severity: "Niveau",
    recommendations: "Recommandations personnalisées",
    resources: "Explorer les ressources",
    emergency: "Besoin d'aide urgente ?",
    interpretation: {
      minimal: {
        title: "Niveau minimal",
        description: "Vos résultats indiquent un niveau minimal de symptômes. Continuez à prendre soin de votre santé mentale.",
        icon: CheckCircle,
        color: "text-green-600",
        bg: "bg-green-50",
        border: "border-green-200"
      },
      mild: {
        title: "Niveau léger",
        description: "Vos résultats suggèrent des symptômes légers. Il peut être bénéfique d'adopter des pratiques de bien-être.",
        icon: CheckCircle,
        color: "text-blue-600",
        bg: "bg-blue-50",
        border: "border-blue-200"
      },
      moderate: {
        title: "Niveau modéré",
        description: "Vos résultats indiquent des symptômes modérés. Nous vous recommandons de consulter un professionnel.",
        icon: AlertTriangle,
        color: "text-yellow-600",
        bg: "bg-yellow-50",
        border: "border-yellow-200"
      },
      moderately_severe: {
        title: "Niveau assez sévère",
        description: "Vos résultats suggèrent des symptômes assez sévères. Une consultation professionnelle est fortement recommandée.",
        icon: AlertCircle,
        color: "text-orange-600",
        bg: "bg-orange-50",
        border: "border-orange-200"
      },
      severe: {
        title: "Niveau sévère",
        description: "Vos résultats indiquent des symptômes sévères. Nous vous encourageons vivement à consulter un professionnel immédiatement.",
        icon: AlertCircle,
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-200"
      }
    }
  },
  en: {
    title: "Your Assessment Results",
    yourScore: "Your Score",
    severity: "Level",
    recommendations: "Personalized Recommendations",
    resources: "Explore Resources",
    emergency: "Need urgent help?",
    interpretation: {
      minimal: {
        title: "Minimal Level",
        description: "Your results indicate minimal symptoms. Continue taking care of your mental health.",
        icon: CheckCircle,
        color: "text-green-600",
        bg: "bg-green-50",
        border: "border-green-200"
      },
      mild: {
        title: "Mild Level",
        description: "Your results suggest mild symptoms. It may be beneficial to adopt wellness practices.",
        icon: CheckCircle,
        color: "text-blue-600",
        bg: "bg-blue-50",
        border: "border-blue-200"
      },
      moderate: {
        title: "Moderate Level",
        description: "Your results indicate moderate symptoms. We recommend consulting a professional.",
        icon: AlertTriangle,
        color: "text-yellow-600",
        bg: "bg-yellow-50",
        border: "border-yellow-200"
      },
      moderately_severe: {
        title: "Moderately Severe Level",
        description: "Your results suggest moderately severe symptoms. Professional consultation is strongly recommended.",
        icon: AlertCircle,
        color: "text-orange-600",
        bg: "bg-orange-50",
        border: "border-orange-200"
      },
      severe: {
        title: "Severe Level",
        description: "Your results indicate severe symptoms. We strongly encourage you to consult a professional immediately.",
        icon: AlertCircle,
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-200"
      }
    }
  }
};

export default function AssessmentResults({ result, language }) {
  const t = translations[language];
  const interpretation = t.interpretation[result.severity_level];
  const Icon = interpretation.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <Card className={`border-2 ${interpretation.border} ${interpretation.bg} shadow-2xl`}>
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Icon className={`w-8 h-8 ${interpretation.color}`} />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-6 bg-white rounded-2xl shadow-sm">
            <div>
              <p className="text-sm text-gray-600 mb-1">{t.yourScore}</p>
              <p className="text-5xl font-bold text-gray-900">{result.total_score}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-2">{t.severity}</p>
              <div className="flex flex-col items-end gap-2">
                <Badge className={`${interpretation.color} text-lg px-4 py-2`}>
                  {interpretation.title}
                </Badge>
                <div className="flex gap-2">
                  <ICD10Coding 
                    assessmentType={result.assessment_type}
                    severity={result.severity_level}
                    language={language}
                  />
                  <SnomedCTCoding 
                    assessmentType={result.assessment_type}
                    severity={result.severity_level}
                    language={language}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl shadow-sm">
            <p className="text-lg text-gray-700 leading-relaxed">
              {interpretation.description}
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{t.recommendations}</h3>
            <ul className="space-y-3">
              {result.recommendations.map((rec, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-sm font-bold">{index + 1}</span>
                  </div>
                  <p className="text-gray-700 flex-1">{rec}</p>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link to={createPageUrl("Resources")} className="flex-1">
              <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white py-6 text-lg">
                <BookOpen className="w-5 h-5 mr-2" />
                {t.resources}
              </Button>
            </Link>
            <Link to={createPageUrl("Emergency")} className="flex-1">
              <Button className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:opacity-90 text-white py-6 text-lg">
                <Phone className="w-5 h-5 mr-2" />
                {t.emergency}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Triage redirect banner — thérapeutes recommandés selon score */}
      <TriageRedirectBanner
        testType={result.assessment_type}
        severity={result.severity_level}
        score={result.total_score}
        language={language}
      />

      {/* Smart suggestions: exercises + articles */}
      <Card className="border border-gray-100 shadow-lg">
        <CardContent className="p-6">
          <SmartSuggestions result={result} language={language} />
        </CardContent>
      </Card>
    </motion.div>
  );
}