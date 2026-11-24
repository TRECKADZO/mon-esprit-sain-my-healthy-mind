import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Heart, ClipboardCheck, BookOpen, Phone, Users, ChevronRight } from "lucide-react";

const translations = {
  fr: {
    title: "Actions rapides",
    trackMood: "Noter mon humeur",
    trackMoodHint: "En 30 secondes",
    takeTest: "Faire un test",
    findResources: "Ressources",
    emergency: "Aide urgente",
    emergencyHint: "Disponible 24 h/24",
    findTherapist: "Trouver un thérapeute",
    otherActions: "Autres actions"
  },
  en: {
    title: "Quick Actions",
    trackMood: "Track mood",
    trackMoodHint: "In 30 seconds",
    takeTest: "Take a test",
    findResources: "Resources",
    emergency: "Emergency help",
    emergencyHint: "Available 24/7",
    findTherapist: "Find a therapist",
    otherActions: "Other actions"
  }
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2";

export default function QuickActions({ language }) {
  const t = translations[language];

  const primary = {
    label: t.trackMood,
    hint: t.trackMoodHint,
    icon: Heart,
    url: createPageUrl("MoodJournal")
  };

  const secondary = [
    {
      label: t.takeTest,
      icon: ClipboardCheck,
      url: createPageUrl("Assessments"),
      tint: "bg-sky-50",
      iconColor: "text-sky-700"
    },
    {
      label: t.findTherapist,
      icon: Users,
      url: createPageUrl("TherapistMarketplace"),
      tint: "bg-indigo-50",
      iconColor: "text-indigo-700"
    },
    {
      label: t.findResources,
      icon: BookOpen,
      url: createPageUrl("Resources"),
      tint: "bg-violet-50",
      iconColor: "text-violet-700"
    }
  ];

  const emergency = {
    label: t.emergency,
    hint: t.emergencyHint,
    icon: Phone,
    url: createPageUrl("Emergency")
  };

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-gray-900">{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Link
          to={primary.url}
          className={`flex min-h-[56px] items-center gap-3 rounded-xl bg-primary px-4 py-3 text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 ${focusRing}`}
        >
          <primary.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="flex-1 text-left">
            <span className="block text-sm font-semibold">{primary.label}</span>
            <span className="block text-xs opacity-85">{primary.hint}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
        </Link>

        <ul aria-label={t.otherActions} className="grid grid-cols-2 gap-2.5">
          {secondary.map((action) => (
            <li key={action.label}>
              <Link
                to={action.url}
                className={`group flex h-full min-h-[92px] flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 transition-colors hover:border-gray-300 hover:bg-gray-50 ${focusRing}`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.tint} ${action.iconColor}`}
                >
                  <action.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="flex items-center justify-between gap-1">
                  <span className="text-sm font-medium leading-tight text-gray-900">
                    {action.label}
                  </span>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          to={emergency.url}
          className={`flex min-h-[56px] items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 transition-colors hover:bg-red-100 ${focusRing}`}
        >
          <emergency.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="flex-1 text-left">
            <span className="block text-sm font-semibold">{emergency.label}</span>
            <span className="block text-xs text-red-600/90">{emergency.hint}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}