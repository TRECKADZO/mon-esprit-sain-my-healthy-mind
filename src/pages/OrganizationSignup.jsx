import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Building2,
  Mail,
  Briefcase,
  Globe,
  Users,
  CheckCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Créez votre compte entreprise",
    subtitle: "Inscrivez-vous pour commencer",
    google: "Continuer avec Google",
    or: "OU",
    form: {
      companyName: "Nom de l'entreprise",
      companyEmail: "Email entreprise",
      industry: "Secteur d'activité",
      country: "Pays",
      employeeCount: "Nombre d'employés",
    },
    industries: {
      technology: "Technologie",
      healthcare: "Santé",
      finance: "Finance",
      education: "Éducation",
      manufacturing: "Industrie",
      retail: "Commerce",
      services: "Services",
      other: "Autre",
    },
    trial: "30 jours d'essai gratuit",
    create: "Créer mon compte",
    creating: "Création en cours...",
    success: "Compte créé avec succès !",
    redirect: "Redirection...",
    alreadyHaveAccount: "Déjà un compte ?",
    login: "Connectez-vous",
    termsAccept: "J'accepte les",
    termsOfService: "conditions d'utilisation",
    privacyPolicy: "politique de confidentialité",
    securityMeasures: "mesures de sécurité",
    andThe: "et les",
    the: "la",
    errorAuth: "Vous devez être connecté pour créer un compte entreprise.",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
  },
  en: {
    title: "Create your organization account",
    subtitle: "Sign up to get started",
    google: "Continue with Google",
    or: "OR",
    form: {
      companyName: "Company name",
      companyEmail: "Company email",
      industry: "Industry",
      country: "Country",
      employeeCount: "Number of employees",
    },
    industries: {
      technology: "Technology",
      healthcare: "Healthcare",
      finance: "Finance",
      education: "Education",
      manufacturing: "Manufacturing",
      retail: "Retail",
      services: "Services",
      other: "Other",
    },
    trial: "30 days free trial",
    create: "Create my account",
    creating: "Creating...",
    success: "Account created successfully!",
    redirect: "Redirecting...",
    alreadyHaveAccount: "Already have an account?",
    login: "Sign in",
    termsAccept: "I accept the",
    termsOfService: "terms of service",
    privacyPolicy: "privacy policy",
    securityMeasures: "security measures",
    andThe: "and the",
    the: "the",
    errorAuth: "You must be logged in to create an organization account.",
    errorGeneric: "An error occurred. Please try again.",
  },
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
  { code: "TN", name: "Tunisie" },
];

function GoogleIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/>
    </svg>
  );
}

function FieldWithIcon({ icon: Icon, children }) {
  return (
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none z-10" />
      {children}
    </div>
  );
}

export default function OrganizationSignup() {
  const [language, setLanguage] = useState("fr");
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    company_email: "",
    industry: "technology",
    country: "CI",
    employee_count: 50,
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

        const existingOrgs = await base44.entities.Organization.list();
        const myOrgs = existingOrgs.filter(
          (o) => o.admin_email === currentUser.email || o.created_by === currentUser.email
        );
        if (myOrgs.length > 0) {
          navigate("/OrganizationDashboard");
          return;
        }

        setFormData((prev) => ({ ...prev, company_email: currentUser.email }));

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
      if (!currentUser) throw new Error(t.errorAuth);

      const invitationCode = Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();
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
        status: "trial",
        trial_ends_at: trialEnds.toISOString(),
        max_seats: 50,
        price_per_seat: 5,
        onboarding_completed: false,
      };

      const org = await base44.entities.Organization.create(orgData);

      await base44.auth.updateMe({
        profile_type: "organization",
        profile_completed: true,
        onboarding_completed: true,
        organization_ids: [org.id],
        owned_organization_ids: [org.id],
      });

      return org;
    },
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      setTimeout(() => navigate("/OrganizationDashboard"), 2000);
    },
    onError: (error) => {
      setErrorMsg(error.message || t.errorGeneric);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleGoogle = () => {
    base44.auth.redirectToLogin();
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center"
        >
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-9 h-9 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.success}</h2>
          <p className="text-gray-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            {t.redirect}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl mb-4 shadow-lg">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{t.subtitle}</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {/* Google */}
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogle}
            className="w-full h-11 border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
          >
            <GoogleIcon className="mr-2" />
            {t.google}
          </Button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">{t.or}</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.form.companyName}
              </Label>
              <FieldWithIcon icon={Building2}>
                <Input
                  value={formData.company_name}
                  onChange={(e) =>
                    setFormData({ ...formData, company_name: e.target.value })
                  }
                  required
                  className="h-11 pl-10"
                />
              </FieldWithIcon>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.form.companyEmail}
              </Label>
              <FieldWithIcon icon={Mail}>
                <Input
                  type="email"
                  value={formData.company_email}
                  onChange={(e) =>
                    setFormData({ ...formData, company_email: e.target.value })
                  }
                  required
                  disabled
                  className="h-11 pl-10 bg-gray-50"
                />
              </FieldWithIcon>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  {t.form.industry}
                </Label>
                <FieldWithIcon icon={Briefcase}>
                  <select
                    value={formData.industry}
                    onChange={(e) =>
                      setFormData({ ...formData, industry: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border border-gray-200 bg-white pl-10 pr-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    required
                  >
                    {Object.entries(t.industries).map(([key, value]) => (
                      <option key={key} value={key}>
                        {value}
                      </option>
                    ))}
                  </select>
                </FieldWithIcon>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  {t.form.country}
                </Label>
                <FieldWithIcon icon={Globe}>
                  <select
                    value={formData.country}
                    onChange={(e) =>
                      setFormData({ ...formData, country: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border border-gray-200 bg-white pl-10 pr-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    required
                  >
                    {countries.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                </FieldWithIcon>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.form.employeeCount}
              </Label>
              <FieldWithIcon icon={Users}>
                <Input
                  type="number"
                  value={formData.employee_count}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      employee_count: parseInt(e.target.value),
                    })
                  }
                  required
                  min="1"
                  className="h-11 pl-10"
                />
              </FieldWithIcon>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3 pt-1">
              <Checkbox
                id="terms"
                checked={acceptedTerms}
                onCheckedChange={setAcceptedTerms}
                className="mt-0.5"
              />
              <label
                htmlFor="terms"
                className="text-xs text-gray-600 leading-relaxed cursor-pointer"
              >
                {t.termsAccept}{" "}
                <Link to="/Terms" target="_blank" className="text-blue-600 hover:underline font-medium">
                  {t.termsOfService}
                </Link>
                , {t.the}{" "}
                <Link to="/Privacy" target="_blank" className="text-blue-600 hover:underline font-medium">
                  {t.privacyPolicy}
                </Link>{" "}
                {t.andThe}{" "}
                <Link to="/Legal" target="_blank" className="text-blue-600 hover:underline font-medium">
                  {t.securityMeasures}
                </Link>
                .
              </label>
            </div>

            {/* Error */}
            {errorMsg && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Trial badge */}
            <div className="flex items-center justify-center gap-1.5 text-xs text-blue-600 font-medium">
              <CheckCircle className="w-3.5 h-3.5" />
              {t.trial}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={
                createMutation.isPending ||
                !acceptedTerms ||
                !formData.company_name
              }
              className="w-full h-11 bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-600 hover:to-teal-600 text-white text-base font-semibold shadow-md"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.creating}
                </>
              ) : (
                t.create
              )}
            </Button>
          </form>

          {/* Footer */}
          <p className="text-center text-sm text-gray-600 mt-5">
            {t.alreadyHaveAccount}{" "}
            <Link to="/" className="text-blue-600 hover:underline font-medium">
              {t.login}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}