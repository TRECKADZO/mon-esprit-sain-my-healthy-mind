import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Stethoscope, ArrowRight, User } from "lucide-react";

const translations = {
  fr: {
    title: "Finaliser votre profil professionnel",
    subtitle: "Ces informations seront visibles par les patients",
    basicInfo: "Informations de base",
    fullName: "Nom complet",
    fullNamePlaceholder: "Ex: Dr. Sophie Martin",
    profession: "Profession",
    professionSelect: "Sélectionnez votre profession",
    professions: {
      Psychologue: "Psychologue",
      Psychiatre: "Psychiatre",
      Thérapeute: "Thérapeute",
      Conseiller: "Conseiller"
    },
    specialty: "Spécialité",
    specialtyPlaceholder: "Ex: TCC, Psychanalyse, Thérapie de couple...",
    license: "Numéro de licence professionnelle",
    licensePlaceholder: "Votre numéro d'ordre ou de licence",
    bio: "Biographie professionnelle",
    bioPlaceholder: "Parlez de votre parcours, approche thérapeutique, expérience...",
    price: "Tarif par consultation (FCFA)",
    pricePlaceholder: "Ex: 25000",
    continue: "Accéder au tableau de bord",
    completing: "Finalisation...",
    required: "Ce champ est requis"
  },
  en: {
    title: "Complete your professional profile",
    subtitle: "This information will be visible to patients",
    basicInfo: "Basic information",
    fullName: "Full name",
    fullNamePlaceholder: "E.g: Dr. Sophie Martin",
    profession: "Profession",
    professionSelect: "Select your profession",
    professions: {
      Psychologue: "Psychologist",
      Psychiatre: "Psychiatrist",
      Thérapeute: "Therapist",
      Conseiller: "Counselor"
    },
    specialty: "Specialty",
    specialtyPlaceholder: "E.g: CBT, Psychoanalysis, Couple therapy...",
    license: "Professional license number",
    licensePlaceholder: "Your license or registration number",
    bio: "Professional biography",
    bioPlaceholder: "Tell about your background, therapeutic approach, experience...",
    price: "Price per consultation (XOF)",
    pricePlaceholder: "E.g: 25000",
    continue: "Go to dashboard",
    completing: "Completing...",
    required: "This field is required"
  }
};

export default function SpecialistProfileSetup({ open, language = "fr", country }) {
  const [formData, setFormData] = useState({
    fullName: "",
    profession: "",
    specialty: "",
    license: "",
    bio: "",
    price: ""
  });
  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const t = translations[language];

  const completeMutation = useMutation({
    mutationFn: async () => {
      // Update user profile
      await base44.auth.updateMe({ 
        full_name: formData.fullName,
        profession_type: formData.profession,
        specialty: formData.specialty,
        license_number: formData.license,
        bio: formData.bio,
        consultation_price: parseFloat(formData.price),
        profile_completed: true,
        onboarding_completed: true
      });

      // Create therapist profile
      const user = await base44.auth.me();
      await base44.entities.Therapist.create({
        full_name: formData.fullName,
        profession_type: formData.profession,
        country: country || "CI",
        title_fr: `${formData.profession} - ${formData.specialty}`,
        title_en: `${formData.profession} - ${formData.specialty}`,
        bio_fr: formData.bio,
        bio_en: formData.bio,
        specialties: formData.specialty.split(',').map(s => s.trim()),
        price_per_session: parseFloat(formData.price),
        is_available: true,
        session_types: ["video", "phone"],
        languages: [language === "fr" ? "Français" : "English"]
      });

      // Create user settings
      await base44.entities.UserSettings.create({
        language: language
      });
    },
    onSuccess: () => {
      window.location.href = '/Dashboard';
    },
  });

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = t.required;
    if (!formData.profession) newErrors.profession = t.required;
    if (!formData.specialty.trim()) newErrors.specialty = t.required;
    if (!formData.license.trim()) newErrors.license = t.required;
    if (!formData.bio.trim()) newErrors.bio = t.required;
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = t.required;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (validate()) {
      setIsProcessing(true);
      completeMutation.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-3xl font-bold text-center">
            {t.title}
          </DialogTitle>
          <DialogDescription className="text-center text-lg">
            {t.subtitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-6">
          {/* Basic Information Section */}
          <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-gray-900">{t.basicInfo}</h3>
            </div>
            
            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <Label className="text-base font-semibold text-gray-900 mb-2 block">
                  {t.fullName} *
                </Label>
                <Input
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  placeholder={t.fullNamePlaceholder}
                  className={errors.fullName ? "border-red-500" : ""}
                />
                {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
              </div>

              {/* Profession - Now a Select */}
              <div>
                <Label className="text-base font-semibold text-gray-900 mb-2 block">
                  {t.profession} *
                </Label>
                <Select 
                  value={formData.profession} 
                  onValueChange={(value) => setFormData({...formData, profession: value})}
                >
                  <SelectTrigger className={errors.profession ? "border-red-500" : ""}>
                    <SelectValue placeholder={t.professionSelect} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Psychologue">
                      {t.professions.Psychologue}
                    </SelectItem>
                    <SelectItem value="Psychiatre">
                      {t.professions.Psychiatre}
                    </SelectItem>
                    <SelectItem value="Thérapeute">
                      {t.professions.Thérapeute}
                    </SelectItem>
                    <SelectItem value="Conseiller">
                      {t.professions.Conseiller}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.profession && <p className="text-red-500 text-sm mt-1">{errors.profession}</p>}
              </div>
            </div>
          </div>

          {/* Specialty */}
          <div>
            <Label className="text-base font-semibold text-gray-900 mb-2 block">
              {t.specialty} *
            </Label>
            <Input
              value={formData.specialty}
              onChange={(e) => setFormData({...formData, specialty: e.target.value})}
              placeholder={t.specialtyPlaceholder}
              className={errors.specialty ? "border-red-500" : ""}
            />
            {errors.specialty && <p className="text-red-500 text-sm mt-1">{errors.specialty}</p>}
          </div>

          {/* License */}
          <div>
            <Label className="text-base font-semibold text-gray-900 mb-2 block">
              {t.license} *
            </Label>
            <Input
              value={formData.license}
              onChange={(e) => setFormData({...formData, license: e.target.value})}
              placeholder={t.licensePlaceholder}
              className={errors.license ? "border-red-500" : ""}
            />
            {errors.license && <p className="text-red-500 text-sm mt-1">{errors.license}</p>}
          </div>

          {/* Bio */}
          <div>
            <Label className="text-base font-semibold text-gray-900 mb-2 block">
              {t.bio} *
            </Label>
            <Textarea
              value={formData.bio}
              onChange={(e) => setFormData({...formData, bio: e.target.value})}
              placeholder={t.bioPlaceholder}
              className={`min-h-[150px] ${errors.bio ? "border-red-500" : ""}`}
            />
            {errors.bio && <p className="text-red-500 text-sm mt-1">{errors.bio}</p>}
          </div>

          {/* Price */}
          <div>
            <Label className="text-base font-semibold text-gray-900 mb-2 block">
              {t.price} *
            </Label>
            <Input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              placeholder={t.pricePlaceholder}
              className={errors.price ? "border-red-500" : ""}
            />
            {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button
            onClick={handleContinue}
            disabled={isProcessing}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white px-8"
          >
            {isProcessing ? t.completing : t.continue}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}