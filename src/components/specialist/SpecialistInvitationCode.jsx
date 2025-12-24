import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, RefreshCw, CheckCircle, Users, Link as LinkIcon } from "lucide-react";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Code d'invitation patient",
    description: "Partagez ce code avec vos patients pour qu'ils puissent s'inscrire et vous rejoindre automatiquement",
    yourCode: "Votre code personnel",
    signupUrl: "Lien d'inscription",
    copy: "Copier",
    copied: "Copié !",
    regenerate: "Régénérer",
    patientsLinked: "patients liés avec ce code"
  },
  en: {
    title: "Patient invitation code",
    description: "Share this code with your patients so they can sign up and automatically link to you",
    yourCode: "Your personal code",
    signupUrl: "Signup URL",
    copy: "Copy",
    copied: "Copied!",
    regenerate: "Regenerate",
    patientsLinked: "patients linked with this code"
  }
};

export default function SpecialistInvitationCode({ language = "fr" }) {
  const t = translations[language];
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const { data: invitation, isLoading } = useQuery({
    queryKey: ['patientInvitation', user?.email],
    queryFn: async () => {
      const invitations = await base44.entities.PatientInvitation.filter({
        therapist_email: user.email
      });
      return invitations[0] || null;
    },
    enabled: !!user?.email,
  });

  const { data: linkedPatients } = useQuery({
    queryKey: ['linkedPatientsCount', user?.email],
    queryFn: async () => {
      const links = await base44.entities.PatientTherapistLink.filter({
        therapist_email: user.email,
        status: 'active'
      });
      return links.length;
    },
    enabled: !!user?.email,
    initialData: 0,
  });

  const createInvitationMutation = useMutation({
    mutationFn: async () => {
      if (!user?.email || user.profile_type !== 'specialist') {
        throw new Error('Only specialists can create invitation codes');
      }
      const token = Math.random().toString(36).substring(2, 11).toUpperCase();
      return await base44.entities.PatientInvitation.create({
        therapist_email: user.email,
        therapist_name: user.full_name,
        invitation_token: token
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientInvitation'] });
      toast.success(language === 'fr' ? 'Code créé !' : 'Code created!');
    }
  });

  const regenerateInvitationMutation = useMutation({
    mutationFn: async () => {
      if (!user?.email || user.profile_type !== 'specialist' || invitation.therapist_email !== user.email) {
        throw new Error('Unauthorized');
      }
      const newToken = Math.random().toString(36).substring(2, 11).toUpperCase();
      await base44.entities.PatientInvitation.update(invitation.id, {
        invitation_token: newToken
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientInvitation'] });
      toast.success(language === 'fr' ? 'Code régénéré !' : 'Code regenerated!');
    }
  });

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(t.copied);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <Card className="border-none shadow-xl">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!invitation) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="w-5 h-5 text-blue-600" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4 text-sm">{t.description}</p>
          <Button
            onClick={() => createInvitationMutation.mutate()}
            disabled={createInvitationMutation.isPending}
            className="bg-gradient-to-r from-blue-500 to-purple-500 w-full"
          >
            {createInvitationMutation.isPending ? 'Création...' : 'Générer mon code'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const signupUrl = `${window.location.origin}/#/PatientSignup?token=${invitation.invitation_token}`;

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-purple-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="w-5 h-5 text-blue-600" />
          {t.title}
        </CardTitle>
        <p className="text-sm text-gray-600">{t.description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Code d'invitation */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">
            {t.yourCode}
          </label>
          <div className="flex gap-2">
            <Input
              value={invitation.invitation_token}
              disabled
              className="font-mono text-xl font-bold text-center bg-white"
            />
            <Button
              variant="outline"
              onClick={() => copyToClipboard(invitation.invitation_token)}
              className="flex-shrink-0"
            >
              {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
            <Button
              variant="outline"
              onClick={() => regenerateInvitationMutation.mutate()}
              disabled={regenerateInvitationMutation.isPending}
              className="flex-shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${regenerateInvitationMutation.isPending ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* URL d'inscription */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">
            {t.signupUrl}
          </label>
          <div className="flex gap-2">
            <Input
              value={signupUrl}
              disabled
              className="text-sm bg-white"
            />
            <Button
              variant="outline"
              onClick={() => copyToClipboard(signupUrl)}
              className="flex-shrink-0"
            >
              <LinkIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Statistiques */}
        <div className="bg-white rounded-lg p-4 border-2 border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{linkedPatients}</p>
                <p className="text-xs text-gray-600">{t.patientsLinked}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-100 border border-blue-200 rounded-lg p-4">
          <p className="text-xs text-blue-900 leading-relaxed">
            💡 <strong>{language === 'fr' ? 'Comment ça marche ?' : 'How it works?'}</strong><br />
            {language === 'fr' 
              ? '1. Partagez ce code ou ce lien avec vos patients\n2. Ils créent leur compte en utilisant le code\n3. Ils apparaissent automatiquement dans votre tableau de bord' 
              : '1. Share this code or link with your patients\n2. They create their account using the code\n3. They automatically appear in your dashboard'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}