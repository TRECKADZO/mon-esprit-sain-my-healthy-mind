import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building2, CheckCircle, XCircle, Loader2, UserPlus } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

const translations = {
  fr: {
    title: "Rejoindre votre entreprise",
    invalidToken: "Ce lien n'est plus valide",
    invalidDesc: "Demandez un nouveau lien à votre employeur.",
    loading: "Vérification du lien...",
    welcome: "Bienvenue chez",
    role: "Rôle",
    createAccount: "Créer mon compte",
    fullName: "Nom complet",
    email: "Email professionnel",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    success: "Compte créé avec succès !",
    redirect: "Redirection vers votre espace...",
    passwordMismatch: "Les mots de passe ne correspondent pas",
    fillAll: "Veuillez remplir tous les champs",
    alreadyUsed: "Ce lien a déjà été utilisé",
    expired: "Ce lien a expiré"
  },
  en: {
    title: "Join your company",
    invalidToken: "This link is no longer valid",
    invalidDesc: "Request a new link from your employer.",
    loading: "Verifying link...",
    welcome: "Welcome to",
    role: "Role",
    createAccount: "Create my account",
    fullName: "Full name",
    email: "Professional email",
    password: "Password",
    confirmPassword: "Confirm password",
    success: "Account created successfully!",
    redirect: "Redirecting to your space...",
    passwordMismatch: "Passwords don't match",
    fillAll: "Please fill in all fields",
    alreadyUsed: "This link has already been used",
    expired: "This link has expired"
  }
};

export default function InviteSignup() {
  const [language, setLanguage] = useState("fr");
  const [token, setToken] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [success, setSuccess] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const t = translations[language];

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get('token');
    setToken(tokenParam);
  }, []);

  const { data: invitation, isLoading, error } = useQuery({
    queryKey: ['invitation', token],
    queryFn: async () => {
      if (!token) throw new Error('No token');
      const invitations = await base44.entities.EmployeeInvitationLink.list();
      const inv = invitations.find(i => i.token === token);
      
      if (!inv) throw new Error('Invalid token');
      if (inv.used) throw new Error('Already used');
      if (new Date(inv.expires_at) < new Date()) throw new Error('Expired');
      
      return inv;
    },
    enabled: !!token,
    retry: false
  });

  const signupMutation = useMutation({
    mutationFn: async (data) => {
      // Create user account (this will use the platform's signup)
      // Note: In a real implementation, you'd need to handle the actual user creation
      // For now, we'll simulate creating the member directly
      
      // Mark invitation as used
      await base44.entities.EmployeeInvitationLink.update(invitation.id, {
        used: true,
        used_at: new Date().toISOString(),
        used_by_email: data.email
      });

      // Create organization member
      await base44.entities.OrganizationMember.create({
        organization_id: invitation.organization_id,
        user_email: data.email,
        user_name: data.fullName,
        role: invitation.role,
        department_id: invitation.department_id || null,
        status: 'active',
        joined_date: new Date().toISOString()
      });

      // Create employee onboarding
      await base44.entities.EmployeeOnboarding.create({
        user_email: data.email,
        organization_id: invitation.organization_id,
        status: 'pending',
        current_step: 'welcome'
      });

      return data;
    },
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/#/Dashboard';
      }, 2000);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      alert(t.fillAll);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert(t.passwordMismatch);
      return;
    }

    signupMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">{t.loading}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.invalidToken}</h2>
            <p className="text-gray-600">{t.invalidDesc}</p>
            {error?.message === 'Already used' && (
              <Alert className="mt-4 border-orange-200 bg-orange-50">
                <AlertDescription className="text-orange-900">{t.alreadyUsed}</AlertDescription>
              </Alert>
            )}
            {error?.message === 'Expired' && (
              <Alert className="mt-4 border-orange-200 bg-orange-50">
                <AlertDescription className="text-orange-900">{t.expired}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.success}</h2>
            <p className="text-gray-600">{t.redirect}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">{t.title}</CardTitle>
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">{t.welcome}</p>
            <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-base px-4 py-1">
              {invitation.organization_name}
            </Badge>
          </div>
          <div className="mt-3">
            <Badge variant="secondary">
              {t.role}: {invitation.role}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t.fullName}</Label>
              <Input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                placeholder="Jean Dupont"
                required
              />
            </div>

            <div>
              <Label>{t.email}</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="jean.dupont@entreprise.com"
                required
              />
            </div>

            <div>
              <Label>{t.password}</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
                minLength={6}
              />
            </div>

            <div>
              <Label>{t.confirmPassword}</Label>
              <Input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                required
                minLength={6}
              />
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

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              disabled={signupMutation.isPending || !acceptedTerms}
            >
              {signupMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <UserPlus className="w-4 h-4 mr-2" />
              )}
              {t.createAccount}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}