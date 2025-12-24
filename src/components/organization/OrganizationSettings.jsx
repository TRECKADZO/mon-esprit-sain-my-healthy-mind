import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Shield, CreditCard, Copy, RefreshCw, CheckCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const translations = {
  fr: {
    general: "Paramètres généraux",
    privacy: "Confidentialité",
    billing: "Facturation",
    companyName: "Nom de l'entreprise",
    inviteCode: "Code d'invitation employé",
    inviteCodeDesc: "Partagez ce code avec vos employés pour qu'ils rejoignent votre organisation",
    copyCode: "Copier",
    regenerate: "Régénérer",
    copied: "Copié !",
    shareAggregated: "Partager les données agrégées",
    shareAggregatedDesc: "Autoriser les managers à voir les statistiques agrégées",
    plan: "Abonnement",
    seats: "Places",
    pricePerSeat: "Prix par place/mois",
    save: "Enregistrer",
    signupUrl: "Lien d'inscription"
  },
  en: {
    general: "General settings",
    privacy: "Privacy",
    billing: "Billing",
    companyName: "Company name",
    inviteCode: "Employee invitation code",
    inviteCodeDesc: "Share this code with your employees to join your organization",
    copyCode: "Copy",
    regenerate: "Regenerate",
    copied: "Copied!",
    shareAggregated: "Share aggregated data",
    shareAggregatedDesc: "Allow managers to view aggregated statistics",
    plan: "Plan",
    seats: "Seats",
    pricePerSeat: "Price per seat/month",
    save: "Save",
    signupUrl: "Signup URL"
  }
};

export default function OrganizationSettings({ organization, language = "fr" }) {
  const t = translations[language];
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);

  const signupUrl = `${window.location.origin}/#/EmployeeSignup?code=${organization.invitation_code}`;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const regenerateMutation = useMutation({
    mutationFn: async () => {
      const newCode = Math.random().toString(36).substring(2, 11).toUpperCase();
      await base44.entities.Organization.update(organization.id, {
        invitation_code: newCode
      });
      return newCode;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    }
  });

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
          <div className="space-y-3">
            <div>
              <Label>{t.inviteCode}</Label>
              <p className="text-sm text-gray-600 mb-2">{t.inviteCodeDesc}</p>
            </div>
            <div className="flex gap-2">
              <Input 
                value={organization.invitation_code} 
                disabled 
                className="font-mono text-lg font-bold"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => copyToClipboard(organization.invitation_code)}
                className="flex-shrink-0"
              >
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => regenerateMutation.mutate()}
                disabled={regenerateMutation.isPending}
                className="flex-shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t.signupUrl}</Label>
            <div className="flex gap-2">
              <Input 
                value={signupUrl} 
                disabled 
                className="text-sm"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => copyToClipboard(signupUrl)}
                className="flex-shrink-0"
              >
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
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