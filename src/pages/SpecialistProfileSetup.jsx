import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Stethoscope, Check, Loader2, ArrowRight, AlertCircle } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";

const countries = [
  { code: "CI", name: "Côte d'Ivoire", flag: "🇨🇮" },
  { code: "BJ", name: "Bénin", flag: "🇧🇯" },
  { code: "BF", name: "Burkina Faso", flag: "🇧🇫" },
  { code: "SN", name: "Sénégal", flag: "🇸🇳" },
  { code: "ML", name: "Mali", flag: "🇲🇱" },
  { code: "NE", name: "Niger", flag: "🇳🇪" },
  { code: "TG", name: "Togo", flag: "🇹🇬" },
  { code: "GN", name: "Guinée", flag: "🇬🇳" },
  { code: "CM", name: "Cameroun", flag: "🇨🇲" },
  { code: "GA", name: "Gabon", flag: "🇬🇦" },
  { code: "CG", name: "Congo-Brazzaville", flag: "🇨🇬" },
  { code: "CD", name: "RD Congo", flag: "🇨🇩" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "BE", name: "Belgique", flag: "🇧🇪" },
  { code: "CH", name: "Suisse", flag: "🇨🇭" },
  { code: "MA", name: "Maroc", flag: "🇲🇦" },
  { code: "DZ", name: "Algérie", flag: "🇩🇿" },
  { code: "TN", name: "Tunisie", flag: "🇹🇳" }
];

const professions = [
  "Psychologue",
  "Psychiatre",
  "Thérapeute",
  "Conseiller"
];

export default function SpecialistProfileSetup() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    full_name: "",
    profession_type: "",
    country: "CI",
    city: "",
    title_fr: "",
    title_en: "",
    bio_fr: "",
    bio_en: "",
    specialties: [],
    session_types: [],
    is_available: true
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (!currentUser) {
          window.location.href = '/#/Home';
          return;
        }
        
        // Check if already completed specialist profile
        const existingTherapists = await base44.entities.Therapist.filter({ user_email: currentUser.email });
        if (existingTherapists.length > 0) {
          window.location.href = '/SpecialistDashboard';
          return;
        }
        
        setUser(currentUser);
        setFormData(prev => ({
          ...prev,
          full_name: currentUser.full_name || ""
        }));
      } catch (error) {
        console.error("Error loading user:", error);
        setErrorMsg("Erreur de connexion. Veuillez vous reconnecter.");
      }
    };
    loadUser();
  }, []);

  const setupProfileMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error("User not found");
      }

      // 1. Update user profile
      await base44.auth.updateMe({
        profile_type: 'specialist',
        country: formData.country,
        profile_completed: true,
        onboarding_completed: true
      });

      // 2. Create therapist profile
      await base44.entities.Therapist.create({
        user_email: user.email,
        full_name: formData.full_name,
        profession_type: formData.profession_type,
        country: formData.country,
        city: formData.city,
        title_fr: formData.title_fr,
        title_en: formData.title_en || formData.title_fr,
        bio_fr: formData.bio_fr,
        bio_en: formData.bio_en || formData.bio_fr,
        specialties: [],
        session_types: formData.session_types,
        is_available: formData.is_available,
        rating: 0,
        total_reviews: 0,
        years_experience: 0,
        total_patients: 0,
        is_verified: false
      });

      // 3. Create user settings (check if exists first)
      const existingSettings = await base44.entities.UserSettings.list();
      if (existingSettings.length === 0) {
        await base44.entities.UserSettings.create({
          language: 'fr',
          onboarding_completed: true
        });
      } else {
        await base44.entities.UserSettings.update(existingSettings[0].id, {
          onboarding_completed: true
        });
      }

      // 4. Create invitation token for patients (secure)
      const tokenResponse = await base44.functions.invoke('generateSecureToken', {
        type: 'patient_invitation',
        length: 12
      });
      
      if (tokenResponse.data?.success) {
        await base44.entities.PatientInvitation.create({
          therapist_email: user.email,
          therapist_name: formData.full_name,
          invitation_token: tokenResponse.data.token,
          created_at: new Date().toISOString()
        });
      }

      return true;
    },
    onSuccess: () => {
      setIsProcessing(false);
      window.location.href = '/#/SpecialistDashboard';
    },
    onError: (error) => {
      console.error('Error setting up profile:', error);
      setErrorMsg(error.message || 'Erreur lors de la configuration du profil');
      setIsProcessing(false);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!acceptedTerms) {
      setErrorMsg('Veuillez accepter les conditions d\'utilisation');
      return;
    }
    if (formData.session_types.length === 0) {
      setErrorMsg('Veuillez sélectionner au moins un type de consultation');
      return;
    }
    setIsProcessing(true);
    setupProfileMutation.mutate();
  };

  const handleSessionTypeToggle = (type) => {
    setFormData(prev => ({
      ...prev,
      session_types: prev.session_types.includes(type)
        ? prev.session_types.filter(t => t !== type)
        : [...prev.session_types, type]
    }));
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
      <Card className="max-w-2xl w-full border-none shadow-2xl">
        <CardHeader className="text-center pb-4">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
            <Stethoscope className="w-10 h-10 text-white" />
          </div>
          <CardTitle className="text-2xl">Configuration professionnelle 👨‍⚕️</CardTitle>
          <p className="text-gray-600 mt-2">
            Créez votre profil de professionnel de santé mentale
          </p>
        </CardHeader>

        <CardContent>
          {errorMsg && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Nom complet *</Label>
                <Input
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Dr. Jean Dupont"
                />
              </div>

              <div>
                <Label>Type de professionnel *</Label>
                <select
                  value={formData.profession_type}
                  onChange={(e) => setFormData({ ...formData, profession_type: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  required
                >
                  <option value="">Sélectionner...</option>
                  {professions.map((prof) => (
                    <option key={prof} value={prof}>
                      {prof}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Pays *</Label>
                <select
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  required
                >
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Ville *</Label>
                <Input
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Abidjan"
                />
              </div>
            </div>

            <div>
              <Label>Titre professionnel (français) *</Label>
              <Input
                required
                value={formData.title_fr}
                onChange={(e) => setFormData({ ...formData, title_fr: e.target.value })}
                placeholder="Psychologue clinicien"
              />
            </div>

            <div>
              <Label>Titre professionnel (anglais)</Label>
              <Input
                value={formData.title_en}
                onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                placeholder="Clinical Psychologist"
              />
            </div>

            <div>
              <Label>Biographie (français) *</Label>
              <Textarea
                required
                value={formData.bio_fr}
                onChange={(e) => setFormData({ ...formData, bio_fr: e.target.value })}
                placeholder="Parlez de votre expérience et approche thérapeutique..."
                rows={4}
              />
            </div>

            <div>
              <Label>Biographie (anglais)</Label>
              <Textarea
                value={formData.bio_en}
                onChange={(e) => setFormData({ ...formData, bio_en: e.target.value })}
                placeholder="Tell about your experience and therapeutic approach..."
                rows={4}
              />
            </div>

            <div>
              <Label>Types de consultations proposées *</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {[
                  { value: 'video', label: 'Vidéo' },
                  { value: 'phone', label: 'Téléphone' },
                  { value: 'chat', label: 'Chat' },
                  { value: 'in_person', label: 'En personne' }
                ].map((type) => (
                  <div
                    key={type.value}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      formData.session_types.includes(type.value)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={formData.session_types.includes(type.value)}
                        onCheckedChange={() => handleSessionTypeToggle(type.value)}
                      />
                      <span className="text-sm font-medium">{type.label}</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-purple-900">
                  <p className="font-semibold mb-1">Votre profil sera configuré avec :</p>
                  <ul className="space-y-1 text-xs">
                    <li>✓ Code d'invitation unique pour vos patients</li>
                    <li>✓ Dashboard professionnel complet</li>
                    <li>✓ Gestion des rendez-vous et patients</li>
                    <li>✓ Messagerie sécurisée</li>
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
                {" "}et confirme être un professionnel de santé mentale qualifié
              </label>
            </div>

            <Button
              type="submit"
              disabled={isProcessing || !acceptedTerms || formData.session_types.length === 0}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:opacity-90 text-white h-12"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Configuration...
                </>
              ) : (
                <>
                  <Stethoscope className="w-4 h-4 mr-2" />
                  Créer mon profil professionnel
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}