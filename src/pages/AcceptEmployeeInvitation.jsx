import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { createPageUrl } from "@/utils";
import OnboardingInitializer from "@/components/organization/OnboardingInitializer";

const translations = {
  fr: {
    title: "Accepter l'invitation",
    loading: "Vérification de l'invitation...",
    invalidCode: "Code d'invitation invalide ou expiré",
    alreadyAccepted: "Cette invitation a déjà été acceptée",
    expired: "Cette invitation a expiré",
    joinOrganization: "Rejoindre l'organisation",
    organization: "Organisation",
    department: "Département",
    position: "Poste",
    yourName: "Votre nom",
    namePlaceholder: "Entrez votre nom complet",
    accept: "Accepter l'invitation",
    accepting: "Acceptation...",
    success: "Vous avez rejoint l'organisation avec succès!",
    redirecting: "Redirection vers votre dashboard...",
    error: "Une erreur est survenue. Veuillez réessayer.",
    loginFirst: "Veuillez vous connecter pour accepter cette invitation",
    login: "Se connecter"
  },
  en: {
    title: "Accept invitation",
    loading: "Verifying invitation...",
    invalidCode: "Invalid or expired invitation code",
    alreadyAccepted: "This invitation has already been accepted",
    expired: "This invitation has expired",
    joinOrganization: "Join organization",
    organization: "Organization",
    department: "Department",
    position: "Position",
    yourName: "Your name",
    namePlaceholder: "Enter your full name",
    accept: "Accept invitation",
    accepting: "Accepting...",
    success: "You have successfully joined the organization!",
    redirecting: "Redirecting to your dashboard...",
    error: "An error occurred. Please try again.",
    loginFirst: "Please log in to accept this invitation",
    login: "Log in"
  }
};

export default function AcceptEmployeeInvitation() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const { createOnboarding } = OnboardingInitializer();

  // Get invitation code from URL
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');

  // Load user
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

  // Load language settings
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

  // Fetch invitation
  const { data: invitations, isLoading: loadingInvitation } = useQuery({
    queryKey: ['employeeInvitation', code],
    queryFn: async () => {
      const invites = await base44.entities.EmployeeInvitation.filter({ invitation_code: code });
      return invites;
    },
    enabled: !!code,
    initialData: [],
  });

  const invitation = invitations?.[0];

  // Accept invitation mutation
  const acceptMutation = useMutation({
    mutationFn: async () => {
      if (!invitation || !user) return;

      // Create organization member
      const member = await base44.entities.OrganizationMember.create({
        organization_id: invitation.organization_id,
        user_email: user.email,
        user_name: userName,
        department: invitation.department,
        job_title: invitation.job_title,
        joined_date: new Date().toISOString(),
        status: 'active'
      });

      // Update invitation status
      await base44.entities.EmployeeInvitation.update(invitation.id, {
        status: 'accepted',
        accepted_at: new Date().toISOString()
      });

      // Create onboarding
      await createOnboarding({
        organization_id: invitation.organization_id,
        user_email: user.email,
        user_name: userName,
        department: invitation.department
      });

      // Update user profile type
      await base44.auth.updateMe({
        profile_type: 'patient',
        full_name: userName
      });

      return member;
    },
    onSuccess: () => {
      setAccepted(true);
      queryClient.invalidateQueries({ queryKey: ['organizationMembers'] });
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        window.location.href = createPageUrl('Dashboard');
      }, 2000);
    }
  });

  // Loading state
  if (loadingInvitation || !user) {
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

  // Invalid code
  if (!invitation) {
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

  // Already accepted
  if (invitation.status === 'accepted') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.alreadyAccepted}</h2>
            <Button
              onClick={() => window.location.href = createPageUrl('Dashboard')}
              className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500"
            >
              {language === 'fr' ? 'Aller au dashboard' : 'Go to dashboard'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Expired
  if (new Date(invitation.expires_at) < new Date()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.expired}</h2>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Success state
  if (accepted) {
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

  // Main form
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">{t.joinOrganization}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
            <div>
              <span className="text-sm font-semibold text-gray-700">{t.organization}:</span>
              <p className="text-gray-900">{invitation.organization_name}</p>
            </div>
            {invitation.department && (
              <div>
                <span className="text-sm font-semibold text-gray-700">{t.department}:</span>
                <p className="text-gray-900">{invitation.department}</p>
              </div>
            )}
            {invitation.job_title && (
              <div>
                <span className="text-sm font-semibold text-gray-700">{t.position}:</span>
                <p className="text-gray-900">{invitation.job_title}</p>
              </div>
            )}
          </div>

          <div>
            <Label>{t.yourName}</Label>
            <Input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder={t.namePlaceholder}
              required
            />
          </div>

          <Button
            onClick={() => acceptMutation.mutate()}
            disabled={acceptMutation.isPending || !userName.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
            size="lg"
          >
            {acceptMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t.accepting}
              </>
            ) : (
              t.accept
            )}
          </Button>

          {acceptMutation.isError && (
            <p className="text-red-600 text-sm text-center">{t.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}