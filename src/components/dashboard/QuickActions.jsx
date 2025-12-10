import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Heart, ClipboardCheck, BookOpen, Phone, Users } from "lucide-react";

const translations = {
  fr: {
    title: "Actions rapides",
    trackMood: "Noter mon humeur",
    takeTest: "Faire un test",
    findResources: "Ressources",
    emergency: "Aide urgente",
    findTherapist: "Trouver un thérapeute"
  },
  en: {
    title: "Quick Actions",
    trackMood: "Track mood",
    takeTest: "Take test",
    findResources: "Resources",
    emergency: "Emergency help",
    findTherapist: "Find Therapist"
  }
};

export default function QuickActions({ language }) {
  const t = translations[language];

  const actions = [
    {
      label: t.trackMood,
      icon: Heart,
      url: createPageUrl("MoodJournal"),
      gradient: "from-pink-500 to-rose-500"
    },
    {
      label: t.takeTest,
      icon: ClipboardCheck,
      url: createPageUrl("Assessments"),
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      label: t.findTherapist,
      icon: Users,
      url: createPageUrl("TherapistMarketplace"),
      gradient: "from-indigo-500 to-purple-500",
      highlight: true
    },
    {
      label: t.findResources,
      icon: BookOpen,
      url: createPageUrl("Resources"),
      gradient: "from-purple-500 to-pink-500"
    },
    {
      label: t.emergency,
      icon: Phone,
      url: createPageUrl("Emergency"),
      gradient: "from-red-500 to-orange-500"
    }
  ];

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900">{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action) => (
          <Link key={action.label} to={action.url}>
            <Button 
              className={`w-full bg-gradient-to-r ${action.gradient} hover:opacity-90 transition-opacity shadow-lg text-white border-none ${action.highlight ? 'ring-2 ring-purple-400 ring-offset-2' : ''}`}
              size="lg"
            >
              <action.icon className="w-5 h-5 mr-2" />
              {action.label}
            </Button>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}