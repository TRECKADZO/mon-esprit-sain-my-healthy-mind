import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    title: "Rejoindre l'organisation",
    loading: "Chargement...",
    invalidCode: "Code d'invitation invalide",
    organization: "Organisation",
    department: "Département",
    yourName: "Votre nom complet",
    jobTitle: "Poste (optionnel)",
    join: "Rejoindre",
    joining: "Inscription...",
    success: "Vous avez rejoint l'organisation avec succès!",
    redirecting: "Redirection...",
    error: "Une erreur est survenue",
    loginFirst: "Veuillez vous connecter pour rejoindre cette organisation",
    login: "Se connecter"
  },
  en: {
    title: "Join organization",
    loading: "Loading...",
    invalidCode: "Invalid invitation code",
    organization: "Organization",
    department: "Department",
    yourName: "Your full name",
    jobTitle: "Job title (optional)",
    join: "Join",
    joining: "Joining...",
    success: "You have successfully joined the organization!",
    redirecting: "Redirecting...",
    error: "An error occurred",
    loginFirst: "Please log in to join this organization",
    login: "Log in"
  }
};

export default function JoinOrganization() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [joined, setJoined] = useState(false);
  const t = translations[language];

  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get('org');
  const code = urlParams.get('code');
  const deptName = urlParams.get('dept');

  useEffect(() => {
    // Store invitation params in localStorage before potential redirect
    if (orgId && code) {
      localStorage.setItem('pendingInvitation', JSON.stringify({
        orgId,
        code,
        deptName
      }));
    }
  }, [orgId, code, deptName]);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        setUserName(currentUser.full_name || '');
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const { data: organizations, isLoading } = useQuery({
    queryKey: ['organization', orgId],
    queryFn: async () => {
      const orgs = await base44.entities.Organization.filter({ id: orgId });
      return orgs;
    },
    enabled: !!orgId,
    initialData: [],
  });

  const organization = organizations?.[0];

  const joinMutation = useMutation({
    mutationFn: async () => {
      if (!organization || !user) return;

      // Create organization member
      await base44.entities.OrganizationMember.create({
        organization_id: organization.id,
        user_email: user.email,
        user_name: userName,
        department: deptName || '',
        job_title: jobTitle,
        joined_date: new Date().toISOString(),
        status: 'active'
      });

      // Create onboarding
      await base44.entities.EmployeeOnboarding.create({
        organization_id: organization.id,
        user_email: user.email,
        user_name: userName,
        department: deptName || '',
        start_date: new Date().toISOString().split('T')[0],
        checklist_items: [
          {
            id: '1',
            title: language === 'fr' ? 'Complétez votre profil' : 'Complete your profile',
            description: language === 'fr' ? 'Ajoutez vos informations personnelles' : 'Add your personal information',
            completed: false
          },
          {
            id: '2',
            title: language === 'fr' ? 'Première évaluation de bien-être' : 'First wellness assessment',
            description: language === 'fr' ? 'Complétez votre première évaluation' : 'Complete your first assessment',
            completed: false
          },
          {
            id: '3',
            title: language === 'fr' ? 'Découvrez les ressources' : 'Explore resources',
            description: language === 'fr' ? 'Consultez les ressources disponibles' : 'Browse available resources',
            completed: false
          }
        ],
        training_modules: [],
        completion_percentage: 0,
        status: 'pending'
      });

      // Update user profile
      await base44.auth.updateMe({
        profile_type: 'patient',
        full_name: userName,
        onboarding_completed: false
      });
    },
    onSuccess: () => {
      setJoined(true);
      setTimeout(() => {
        window.location.href = createPageUrl('EmployeeOnboarding');
      }, 2000);
    }
  });

  if (!user) {
    // Redirect to login, after login user will come back to Dashboard
    // and we'll redirect them here from Dashboard with localStorage
    useEffect(() => {
      base44.auth.redirectToLogin(createPageUrl('Dashboard'));
    }, []);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">{t.loginFirst}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">{t.loading}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!organization || organization.invitation_code !== code) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.invalidCode}</h2>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (joined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.success}</h2>
            <p className="text-gray-600 mt-2">{t.redirecting}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">{t.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
            <div>
              <span className="text-sm font-semibold text-gray-700">{t.organization}:</span>
              <p className="text-gray-900">{organization.company_name}</p>
            </div>
            {deptName && (
              <div>
                <span className="text-sm font-semibold text-gray-700">{t.department}:</span>
                <p className="text-gray-900">{deptName}</p>
              </div>
            )}
          </div>

          <div>
            <Label>{t.yourName}</Label>
            <Input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
            />
          </div>

          <div>
            <Label>{t.jobTitle}</Label>
            <Input
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>

          <Button
            onClick={() => joinMutation.mutate()}
            disabled={joinMutation.isPending || !userName.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
            size="lg"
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

          {joinMutation.isError && (
            <p className="text-red-600 text-sm text-center">{t.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}