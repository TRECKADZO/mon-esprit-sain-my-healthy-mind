import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, CheckCircle, Loader2, Users, Shield, BarChart3, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";

const translations = {
  fr: {
    title: "Créez votre compte entreprise",
    subtitle: "Offrez un programme de bien-être mental à vos employés",
    stepInfo: "Étape 2 : Vous avez créé un compte administrateur. Complétez maintenant les infos de votre entreprise.",
    benefits: {
      title: "Pourquoi Mon Esprit Sain pour votre entreprise ?",
      items: [
        "Réduisez l'absentéisme et le turnover",
        "Améliorez la productivité et l'engagement",
        "Données agrégées 100% anonymes (RGPD)",
        "Support dédié et tableaux de bord analytics"
      ]
    },
    form: {
      companyName: "Nom de l'entreprise",
      companyEmail: "Email entreprise",
      adminName: "Votre nom",
      adminEmail: "Votre email",
      industry: "Secteur d'activité",
      country: "Pays",
      employeeCount: "Nombre d'employés",
      phone: "Téléphone (optionnel)"
    },
    industries: {
      technology: "Technologie",
      healthcare: "Santé",
      finance: "Finance",
      education: "Éducation",
      manufacturing: "Industrie",
      retail: "Commerce",
      services: "Services",
      other: "Autre"
    },
    trial: "30 jours d'essai gratuit",
    create: "Créer mon compte",
    creating: "Création en cours...",
    success: "Compte créé avec succès !",
    redirect: "Redirection...",
    alreadyHaveAccount: "Vous avez déjà un compte ?",
    login: "Se connecter"
  },
  en: {
    title: "Create Your Organization Account",
    subtitle: "Provide mental wellness program for your employees",
    stepInfo: "Step 2: You created an admin account. Now complete your company information.",
    benefits: {
      title: "Why Mon Esprit Sain for your company?",
      items: [
        "Reduce absenteeism and turnover",
        "Improve productivity and engagement",
        "100% anonymous aggregated data (GDPR)",
        "Dedicated support and analytics dashboards"
      ]
    },
    form: {
      companyName: "Company name",
      companyEmail: "Company email",
      adminName: "Your name",
      adminEmail: "Your email",
      industry: "Industry",
      country: "Country",
      employeeCount: "Number of employees",
      phone: "Phone (optional)"
    },
    industries: {
      technology: "Technology",
      healthcare: "Healthcare",
      finance: "Finance",
      education: "Education",
      manufacturing: "Manufacturing",
      retail: "Retail",
      services: "Services",
      other: "Other"
    },
    trial: "30 days free trial",
    create: "Create Account",
    creating: "Creating...",
    success: "Account created successfully!",
    redirect: "Redirecting...",
    alreadyHaveAccount: "Already have an account?",
    login: "Sign in"
  }
};

const countries = [
  { code: "CI", name: "Côte d'Ivoire" },
  { code: "BJ", name: "Bénin" },
  { code: "BF", name: "Burkina Faso" },
  { code: "SN", name: "Sénégal" },
  { code: "ML", name: "Mali" },
  { code: "NE", name: "Niger" },
  { code: "TG", name: "Togo" },
  { code: "GN", name: "Guinée" },
  { code: "CM", name: "Cameroun" },
  { code: "GA", name: "Gabon" },
  { code: "CG", name: "Congo-Brazzaville" },
  { code: "CD", name: "RD Congo" },
  { code: "FR", name: "France" },
  { code: "CA", name: "Canada" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "BE", name: "Belgique" },
  { code: "CH", name: "Suisse" },
  { code: "MA", name: "Maroc" },
  { code: "DZ", name: "Algérie" },
  { code: "TN", name: "Tunisie" }
];

export default function OrganizationSignup() {
  const [language, setLanguage] = useState("fr");
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    company_email: "",
    industry: "technology",
    country: "CI",
    employee_count: 50
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const t = translations[language];
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUserAndLanguage = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (!currentUser) {
          navigate("/Home");
          return;
        }
        
        // Check if organization already exists for this user
        const existingOrgs = await base44.entities.Organization.list();
        const myOrgs = existingOrgs.filter(o => o.admin_email === currentUser.email || o.created_by === currentUser.email);
        if (myOrgs.length > 0) {
          navigate("/OrganizationDashboard");
          return;
        }
        
        setFormData(prev => ({ ...prev, company_email: currentUser.email }));
        
        const settings = await base44.entities.UserSettings.list();
        if (settings?.[0]?.language) {
          setLanguage(settings[0].language);
        }
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUserAndLanguage();
  }, []);

  const createMutation = useMutation({
    mutationFn: async (data) => {
      setErrorMsg("");
      const currentUser = await base44.auth.me();
      if (!currentUser) throw new Error("Vous devez être connecté pour créer un compte entreprise.");

      // Create organization
      const invitationCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      const trialEnds = new Date();
      trialEnds.setDate(trialEnds.getDate() + 30);

      const orgData = {
        admin_email: currentUser.email,
        company_name: data.company_name,
        company_email: data.company_email,
        industry: data.industry,
        country: data.country,
        employee_count: Number(data.employee_count) || 1,
        invitation_code: invitationCode,
        status: 'trial',
        trial_ends_at: trialEnds.toISOString(),
        max_seats: 50,
        price_per_seat: 5,
        onboarding_completed: false
      };

      const org = await base44.entities.Organization.create(orgData);

      await base44.auth.updateMe({
        profile_type: 'organization',
        profile_completed: true,
        onboarding_completed: true,
        organization_ids: [org.id],
        owned_organization_ids: [org.id]
      });

      return org;
    },
    onSuccess: () => {
      setSuccess(true);
      // Invalider tous les caches liés avant de naviguer
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setTimeout(() => navigate("/OrganizationDashboard"), 2000);
    },
    onError: (error) => {
      setErrorMsg(error.message || "Une erreur est survenue. Veuillez réessayer.");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <Card className="max-w-md w-full text-center">
            <CardContent className="pt-12 pb-12">
              <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{t.success}</h2>
              <p className="text-gray-600">{t.redirect}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6 md:mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl mb-3 md:mb-4">
            <Building2 className="w-8 h-8 md:w-10 md:h-10 text-white" />
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2 px-2">{t.title}</h1>
          <p className="text-base md:text-xl text-gray-600 mb-4 px-2">{t.subtitle}</p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-blue-100 text-blue-800 rounded-full mb-4">
            <span className="text-sm md:text-base font-medium">{t.stepInfo}</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-green-100 text-green-800 rounded-full">
            <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
            <span className="font-bold text-sm md:text-base">{t.trial}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          {/* Benefits - Hidden on mobile */}
          <Card className="hidden md:block md:col-span-1 border-none shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg">{t.benefits.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {t.benefits.items.map((item, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t">
                <div className="text-center">
                  <Users className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">50+ employés</p>
                </div>
                <div className="text-center">
                  <Shield className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">100% RGPD</p>
                </div>
                <div className="text-center">
                  <BarChart3 className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">Analytics</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form */}
          <Card className="md:col-span-2 border-none shadow-xl">
            <CardContent className="p-4 md:p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm md:text-base">{t.form.companyName} *</Label>
                    <Input
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      required
                      className="h-11"
                    />
                  </div>

                  <div>
                    <Label className="text-sm md:text-base">{t.form.companyEmail} *</Label>
                    <Input
                      type="email"
                      value={formData.company_email}
                      onChange={(e) => setFormData({ ...formData, company_email: e.target.value })}
                      required
                      disabled
                      className="bg-gray-100 h-11"
                    />
                  </div>

                  <div>
                    <Label className="text-sm md:text-base">{t.form.industry} *</Label>
                    <select
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      required
                    >
                      {Object.entries(t.industries).map(([key, value]) => (
                        <option key={key} value={key}>{value}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label className="text-sm md:text-base">{t.form.country} *</Label>
                    <select
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      required
                    >
                      {countries.map(country => (
                        <option key={country.code} value={country.code}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label className="text-sm md:text-base">{t.form.employeeCount} *</Label>
                    <Input
                      type="number"
                      value={formData.employee_count}
                      onChange={(e) => setFormData({ ...formData, employee_count: parseInt(e.target.value) })}
                      required
                      min="1"
                      className="h-11"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <Checkbox
                    id="terms"
                    checked={acceptedTerms}
                    onCheckedChange={setAcceptedTerms}
                    className="mt-1"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
                    {language === 'fr' ? (
                      <>
                        J'accepte les{" "}
                        <a href="/#/Terms" target="_blank" className="text-blue-600 hover:underline font-medium">
                          conditions d'utilisation
                        </a>
                        , la{" "}
                        <a href="/#/Privacy" target="_blank" className="text-blue-600 hover:underline font-medium">
                          politique de confidentialité
                        </a>
                        {" "}et les{" "}
                        <a href="/#/Legal" target="_blank" className="text-blue-600 hover:underline font-medium">
                          mesures de sécurité
                        </a>
                      </>
                    ) : (
                      <>
                        I accept the{" "}
                        <a href="/#/Terms" target="_blank" className="text-blue-600 hover:underline font-medium">
                          terms of service
                        </a>
                        , the{" "}
                        <a href="/#/Privacy" target="_blank" className="text-blue-600 hover:underline font-medium">
                          privacy policy
                        </a>
                        {" "}and the{" "}
                        <a href="/#/Legal" target="_blank" className="text-blue-600 hover:underline font-medium">
                          security measures
                        </a>
                      </>
                    )}
                  </label>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {errorMsg}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={createMutation.isPending || !acceptedTerms || !formData.company_name}
                  className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-500 text-lg"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      {t.creating}
                    </>
                  ) : (
                    t.create
                  )}
                </Button>
              </form>

              <div className="text-center mt-4">
                <p className="text-sm text-gray-600">
                  {t.alreadyHaveAccount}{" "}
                  <a href="/" className="text-blue-600 hover:underline">{t.login}</a>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}