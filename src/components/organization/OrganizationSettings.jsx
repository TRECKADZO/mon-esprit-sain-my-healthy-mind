import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Shield, CreditCard } from "lucide-react";

const translations = {
  fr: {
    general: "Paramètres généraux",
    privacy: "Confidentialité",
    billing: "Facturation",
    companyName: "Nom de l'entreprise",
    inviteCode: "Code d'invitation",
    shareAggregated: "Partager les données agrégées",
    shareAggregatedDesc: "Autoriser les managers à voir les statistiques agrégées",
    plan: "Abonnement",
    seats: "Places",
    pricePerSeat: "Prix par place/mois",
    save: "Enregistrer"
  },
  en: {
    general: "General settings",
    privacy: "Privacy",
    billing: "Billing",
    companyName: "Company name",
    inviteCode: "Invitation code",
    shareAggregated: "Share aggregated data",
    shareAggregatedDesc: "Allow managers to view aggregated statistics",
    plan: "Plan",
    seats: "Seats",
    pricePerSeat: "Price per seat/month",
    save: "Save"
  }
};

export default function OrganizationSettings({ organization, language = "fr" }) {
  const t = translations[language];

  return (
    <div className="space-y-4">
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            {t.general}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>{t.companyName}</Label>
            <Input value={organization.company_name} disabled />
          </div>
          <div>
            <Label>{t.inviteCode}</Label>
            <Input value={organization.invitation_code} disabled />
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            {t.privacy}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{t.shareAggregated}</p>
              <p className="text-sm text-gray-600">{t.shareAggregatedDesc}</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            {t.billing}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">{t.plan}</span>
            <span className="font-bold">{organization.plan_type.toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">{t.seats}</span>
            <span className="font-bold">{organization.max_seats}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">{t.pricePerSeat}</span>
            <span className="font-bold">{organization.price_per_seat}€</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}