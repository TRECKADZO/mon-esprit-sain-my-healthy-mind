import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, CheckCircle, Loader2 } from "lucide-react";

const translations = {
  fr: {
    title: "Rejoindre votre organisation",
    subtitle: "Inscrivez-vous avec le code fourni par votre employeur",
    inviteCode: "Code d'invitation",
    department: "Département",
    jobTitle: "Poste",
    join: "Rejoindre",
    joining: "Inscription...",
    success: "Inscription réussie !",
    redirect: "Redirection vers le dashboard...",
    invalidCode: "Code invalide",
    consent: "J'accepte le partage anonymisé de mes données agrégées"
  },
  en: {
    title: "Join your organization",
    subtitle: "Sign up with the code provided by your employer",
    inviteCode: "Invitation code",
    department: "Department",
    jobTitle: "Job title",
    join: "Join",
    joining: "Signing up...",
    success: "Registration successful!",
    redirect: "Redirecting to dashboard...",
    invalidCode: "Invalid code",
    consent: "I consent to anonymized sharing of my aggregated data"
  }
};

export default function EmployeeSignup() {
  const [language, setLanguage] = useState("fr");
  const [formData, setFormData] = useState({
    code: "",
    department: "",
    jobTitle: "",
    consent: false
  });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Get code from URL
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      setFormData(prev => ({ ...prev, code }));
    }

    // Get language from settings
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

  const t = translations[language];

  const joinMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      
      // Find organization by code
      const orgs = await base44.entities.Organization.list();
      const org = orgs.find(o => o.invitation_code === data.code);
      
      if (!org) {
        throw new Error(t.invalidCode);
      }

      // Create member
      await base44.entities.OrganizationMember.create({
        organization_id: org.id,
        user_email: user.email,
        user_name: user.full_name,
        department: data.department,
        job_title: data.jobTitle,
        joined_date: new Date().toISOString(),
        status: 'active',
        consent_data_sharing: data.consent
      });

      return org;
    },
    onSuccess: async () => {
      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/EmployeeOnboarding';
      }, 2000);
    },
    onError: (error) => {
      setError(error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    joinMutation.mutate(formData);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.success}</h2>
            <p className="text-gray-600">{t.redirect}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6 text-blue-600" />
          </div>
          <CardTitle className="text-center text-2xl">{t.title}</CardTitle>
          <p className="text-center text-gray-600 text-sm">{t.subtitle}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t.inviteCode}</Label>
              <Input
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="ABC123XYZ"
                required
                className="font-mono"
              />
            </div>

            <div>
              <Label>{t.department}</Label>
              <Input
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>

            <div>
              <Label>{t.jobTitle}</Label>
              <Input
                value={formData.jobTitle}
                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
              />
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                checked={formData.consent}
                onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                className="mt-1"
              />
              <p className="text-xs text-gray-700">{t.consent}</p>
            </div>

            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}

            <Button
              type="submit"
              disabled={joinMutation.isPending}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
            >
              {joinMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.joining}
                </>
              ) : (
                t.join
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}