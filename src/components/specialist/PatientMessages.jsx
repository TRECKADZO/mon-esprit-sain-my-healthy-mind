import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mail } from "lucide-react";

const translations = {
  fr: {
    title: "Messages patients",
    noMessages: "Aucun message non lu",
    comingSoon: "Fonctionnalité à venir",
    description: "La messagerie sécurisée patient-thérapeute sera bientôt disponible."
  },
  en: {
    title: "Patient Messages",
    noMessages: "No unread messages",
    comingSoon: "Coming Soon",
    description: "Secure patient-therapist messaging will be available soon."
  }
};

export default function PatientMessages({ language }) {
  const t = translations[language];

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-purple-600" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-400 mb-2">{t.comingSoon}</p>
          <p className="text-sm text-gray-500">{t.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}