import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Check, Loader2, Heart } from "lucide-react";
import { toast } from "react-hot-toast";
import { Checkbox } from "@/components/ui/checkbox";

const countries = [
  { code: "CI", name: "Côte d'Ivoire", flag: "🇨🇮" },
  { code: "SN", name: "Sénégal", flag: "🇸🇳" },
  { code: "CM", name: "Cameroun", flag: "🇨🇲" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "CA", name: "Canada", flag: "🇨🇦" }
];

export default function PatientSignup() {
  const [user, setUser] = useState(null);
  const [invitationCode, setInvitationCode] = useState("");
  const [invitation, setInvitation] = useState(null);
  const [country, setCountry] = useState("CI");
  const [isProcessing, setIsProcessing] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [codeError, setCodeError] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();

    // Vérifier si un code est passé en paramètre URL
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const token = params.get('token');
    if (token) {
      setInvitationCode(token.toUpperCase());
      verifyCode(token.toUpperCase());
    }
  }, []);

  const verifyCode = async (code) => {
    if (!code || code.length < 5) {
      setCodeError("");
      setInvitation(null);
      return;
    }

    try {
      const invitations = await base44.entities.PatientInvitation.filter({
        invitation_token: code.toUpperCase()
      });
      
      if (invitations.length > 0) {
        setInvitation(invitations[0]);
        setCodeError("");
      } else {
        setInvitation(null);
        setCodeError("Code invalide");
      }
    } catch (error) {
      console.error("Error verifying code:", error);
      setCodeError("Erreur de vérification");
    }
  };

  const setupProfileMutation = useMutation({
    mutationFn: async () => {
      if (!user || !invitation) {
        throw new Error("Données manquantes");
      }

      // 1. Mettre à jour le profil utilisateur
      await base44.auth.updateMe({
        profile_type: 'patient',
        country: country,
        profile_completed: true,
        onboarding_completed: true
      });

      // 2. Créer les settings
      await base44.entities.UserSettings.create({
        language: 'fr',
        mood_reminders: true,
        wellness_tips: true,
        assessment_reminders: true,
        emergency_contact_country: country,
        onboarding_completed: true
      });

      // 3. Créer user progress
      await base44.entities.UserProgress.create({
        total_points: 50,
        level: 1,
        badges: [{
          id: 'welcome',
          name: 'Bienvenue',
          description: 'A rejoint la communauté',
          icon: '🎉',
          earned_date: new Date().toISOString()
        }],
        current_streak: 0,
        longest_streak: 0
      });

      // 4. Créer le lien patient-thérapeute
      const existingLinks = await base44.entities.PatientTherapistLink.filter({
        patient_email: user.email,
        therapist_email: invitation.therapist_email
      });

      if (existingLinks.length === 0) {
        await base44.entities.PatientTherapistLink.create({
          patient_email: user.email,
          patient_name: user.full_name || user.email,
          therapist_email: invitation.therapist_email,
          therapist_name: invitation.therapist_name,
          linked_date: new Date().toISOString(),
          status: 'active',
          can_view_assessments: true,
          can_view_sessions: true,
          notes: `Lié automatiquement via code ${invitationCode} le ${new Date().toLocaleDateString('fr-FR')}`
        });
      }

      return true;
    },
    onSuccess: () => {
      toast.success('✅ Profil créé et lié à votre thérapeute !');
      setTimeout(() => {
        window.location.href = '/#/Dashboard';
      }, 1000);
    },
    onError: (error) => {
      console.error('Error setting up profile:', error);
      toast.error('Erreur lors de la configuration');
    }
  });

  const handleCodeChange = (e) => {
    const code = e.target.value.toUpperCase();
    setInvitationCode(code);
    if (code.length >= 5) {
      verifyCode(code);
    } else {
      setInvitation(null);
      setCodeError("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!invitation) {
      setCodeError("Veuillez entrer un code valide");
      return;
    }
    setIsProcessing(true);
    setupProfileMutation.mutate();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-12 text-center">
            <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Chargement...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-none shadow-2xl">
        <CardHeader className="text-center pb-4">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <CardTitle className="text-2xl">Inscription Patient 🎉</CardTitle>
          <p className="text-gray-600 mt-2">
            Entrez le code fourni par votre thérapeute
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Code d'invitation</Label>
              <Input
                value={invitationCode}
                onChange={handleCodeChange}
                placeholder="Ex: ABC123XYZ"
                required
                className={`font-mono text-lg text-center ${invitation ? 'border-green-500' : codeError ? 'border-red-500' : ''}`}
                maxLength={15}
              />
              {codeError && (
                <p className="text-xs text-red-600 mt-1">{codeError}</p>
              )}
              {invitation && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800 flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Vous serez lié à <strong>{invitation.therapist_name}</strong>
                  </p>
                </div>
              )}
            </div>

            <div>
              <Label>Votre pays</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.flag} {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-semibold mb-1">Configuration automatique :</p>
                  <ul className="space-y-1 text-xs">
                    <li>✓ Lié à votre thérapeute</li>
                    <li>✓ Journal d'humeur activé</li>
                    <li>✓ Accès aux ressources</li>
                    <li>✓ 50 points de bienvenue 🎉</li>
                  </ul>
                </div>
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
              </label>
            </div>

            <Button
              type="submit"
              disabled={isProcessing || !acceptedTerms || !invitation}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:opacity-90 text-white h-12"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Configuration...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Créer mon profil
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}