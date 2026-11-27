import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { isSessionTypeVisible } from "@/lib/sessionTypes";
import {
  MIN_CONSULTATION_PRICE,
  MAX_CONSULTATION_PRICE,
  PRICE_RANGE_LABEL,
  isPriceInRange
} from "@/lib/consultationPricing";
import CredentialsCard from "@/components/practice/CredentialsCard";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Save, 
  CheckCircle, 
  AlertCircle,
  Award,
  Briefcase,
  DollarSign,
  Video,
  Phone,
  MessageCircle,
  MapPin
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    basicInfo: "Informations de base",
    fullName: "Nom complet",
    profession: "Profession",
    specialties: "Spécialités",
    titleFr: "Titre (Français)",
    titleEn: "Titre (Anglais)",
    bioFr: "Biographie (Français)",
    bioEn: "Biographie (Anglais)",
    experience: "Années d'expérience",
    pricing: "Tarification",
    sessionTypes: "Types de consultation",
    availability: "Disponibilité",
    available: "Disponible",
    unavailable: "Indisponible",
    saveChanges: "Enregistrer",
    saved: "✓ Modifications enregistrées",
    error: "Erreur lors de l'enregistrement",
    city: "Ville",
    addSpecialty: "Ajouter",
    sessionTypeLabels: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    },
    priceByType: "Prix par type de consultation",
    priceRange: `Fourchette imposée : ${PRICE_RANGE_LABEL} par consultation, tous types confondus.`,
    priceOutOfRange: `Le tarif doit être compris entre ${PRICE_RANGE_LABEL}.`,
    fcfa: "FCFA"
  },
  en: {
    basicInfo: "Basic Information",
    fullName: "Full name",
    profession: "Profession",
    specialties: "Specialties",
    titleFr: "Title (French)",
    titleEn: "Title (English)",
    bioFr: "Biography (French)",
    bioEn: "Biography (English)",
    experience: "Years of experience",
    pricing: "Pricing",
    sessionTypes: "Consultation types",
    availability: "Availability",
    available: "Available",
    unavailable: "Unavailable",
    saveChanges: "Save changes",
    saved: "✓ Changes saved",
    error: "Error saving",
    city: "City",
    addSpecialty: "Add",
    sessionTypeLabels: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In person"
    },
    priceByType: "Price by consultation type",
    priceRange: `Allowed range: ${PRICE_RANGE_LABEL} per consultation, for every type.`,
    priceOutOfRange: `The price must be between ${PRICE_RANGE_LABEL}.`,
    fcfa: "XOF"
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

export default function ProfileManagement({ therapist, user, language = "fr" }) {
  const [formData, setFormData] = useState({
    full_name: "",
    profession_type: "",
    title_fr: "",
    title_en: "",
    bio_fr: "",
    bio_en: "",
    specialties: [],
    years_experience: 0,
    session_prices: {
      video: "",
      phone: "",
      chat: "",
      in_person: ""
    },
    session_types: [],
    is_available: true,
    city: "",
    diploma_url: "",
    license_url: "",
    license_number: ""
  });
  const [saveStatus, setSaveStatus] = useState(null);
  const [priceError, setPriceError] = useState("");
  const [newSpecialty, setNewSpecialty] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];

  useEffect(() => {
    if (therapist) {
      try {
        setFormData({
          full_name: therapist.full_name || "",
          profession_type: therapist.profession_type || "",
          title_fr: therapist.title_fr || "",
          title_en: therapist.title_en || "",
          bio_fr: therapist.bio_fr || "",
          bio_en: therapist.bio_en || "",
          specialties: Array.isArray(therapist.specialties) ? therapist.specialties : [],
          years_experience: Number(therapist.years_experience) || 0,
          session_prices: {
            video: therapist.session_prices?.video ?? "",
            phone: therapist.session_prices?.phone ?? "",
            chat: therapist.session_prices?.chat ?? "",
            in_person: therapist.session_prices?.in_person ?? ""
          },
          session_types: Array.isArray(therapist.session_types) ? therapist.session_types : [],
          is_available: therapist.is_available !== false,
          city: therapist.city || "",
          diploma_url: therapist.diploma_url || "",
          license_url: therapist.license_url || "",
          license_number: therapist.license_number || ""
        });
      } catch (error) {
        console.error("Erreur lors du chargement du profil:", error);
      }
    }
  }, [therapist]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => {
      if (!therapist?.id) {
        throw new Error("Profil thérapeute non trouvé");
      }

      const processedData = {
        ...data,
        session_prices: {
          video: parseFloat(data.session_prices.video) || 0,
          phone: parseFloat(data.session_prices.phone) || 0,
          chat: parseFloat(data.session_prices.chat) || 0,
          in_person: parseFloat(data.session_prices.in_person) || 0
        }
      };

      return await base44.entities.Therapist.update(therapist.id, processedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapist'] });
      setSaveStatus('success');
      setTimeout(() => {
        setSaveStatus(null);
      }, 2000);
    },
    onError: (error) => {
      console.error("Error saving profile:", error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const activeTypes = Array.isArray(formData.session_types) ? formData.session_types : [];
    const hasInvalidPrice = activeTypes.some((type) => {
      const raw = formData.session_prices[type];
      if (raw === "" || raw === null || raw === undefined) return false;
      return !isPriceInRange(raw);
    });
    if (hasInvalidPrice) {
      setPriceError(t.priceOutOfRange);
      return;
    }
    setPriceError("");
    updateProfileMutation.mutate(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSessionPriceChange = (sessionType, value) => {
    setPriceError("");
    setFormData(prev => ({
      ...prev,
      session_prices: {
        ...prev.session_prices,
        [sessionType]: value
      }
    }));
  };

  const addSpecialty = () => {
    if (newSpecialty && newSpecialty.trim()) {
      setFormData(prev => ({
        ...prev,
        specialties: [...(Array.isArray(prev.specialties) ? prev.specialties : []), newSpecialty.trim()]
      }));
      setNewSpecialty("");
    }
  };

  const removeSpecialty = (index) => {
    setFormData(prev => ({
      ...prev,
      specialties: Array.isArray(prev.specialties) ? prev.specialties.filter((_, i) => i !== index) : []
    }));
  };

  const toggleSessionType = (type) => {
    setFormData(prev => {
      const currentTypes = Array.isArray(prev.session_types) ? prev.session_types : [];
      return {
        ...prev,
        session_types: currentTypes.includes(type)
          ? currentTypes.filter(t => t !== type)
          : [...currentTypes, type]
      };
    });
  };

  if (!therapist) {
    return null;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Save Status */}
      <AnimatePresence>
        {saveStatus && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className={`border-none ${saveStatus === 'success' ? 'bg-green-50' : 'bg-red-50'}`}>
              <CardContent className="p-4 flex items-center gap-3">
                {saveStatus === 'success' ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <p className="text-green-800 font-medium">{t.saved}</p>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <p className="text-red-800 font-medium">{t.error}</p>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" />
              {t.basicInfo}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>{t.fullName}</Label>
              <Input
                value={formData.full_name}
                onChange={(e) => handleChange('full_name', e.target.value)}
                placeholder="Dr. Jean Dupont"
              />
            </div>

            <div>
              <Label>{t.profession}</Label>
              <Input
                value={formData.profession_type}
                onChange={(e) => handleChange('profession_type', e.target.value)}
                placeholder="Psychologue"
              />
            </div>

            <div>
              <Label>{t.titleFr}</Label>
              <Input
                value={formData.title_fr}
                onChange={(e) => handleChange('title_fr', e.target.value)}
                placeholder="Psychologue clinicien"
              />
            </div>

            <div>
              <Label>{t.titleEn}</Label>
              <Input
                value={formData.title_en}
                onChange={(e) => handleChange('title_en', e.target.value)}
                placeholder="Clinical Psychologist"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t.city}</Label>
                <Input
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  placeholder="Abidjan"
                />
              </div>
              <div>
                <Label>{t.experience}</Label>
                <Input
                  type="number"
                  value={formData.years_experience}
                  onChange={(e) => handleChange('years_experience', parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            <div>
              <Label>{t.availability}</Label>
              <div className="flex gap-2 mt-2">
                <Button
                  type="button"
                  onClick={() => handleChange('is_available', true)}
                  variant={formData.is_available ? "default" : "outline"}
                  className={formData.is_available ? "bg-green-500 hover:bg-green-600" : ""}
                >
                  {t.available}
                </Button>
                <Button
                  type="button"
                  onClick={() => handleChange('is_available', false)}
                  variant={!formData.is_available ? "default" : "outline"}
                  className={!formData.is_available ? "bg-red-500 hover:bg-red-600" : ""}
                >
                  {t.unavailable}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Specialties & Session Types */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-500" />
              {t.specialties} & {t.sessionTypes}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>{t.specialties}</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                  placeholder="Anxiété, Dépression..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSpecialty();
                    }
                  }}
                />
                <Button type="button" onClick={addSpecialty} size="sm">
                  {t.addSpecialty}
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(formData.specialties) && formData.specialties.map((specialty, index) => (
                  <Badge 
                    key={index}
                    className="bg-purple-100 text-purple-800 cursor-pointer hover:bg-purple-200"
                    onClick={() => removeSpecialty(index)}
                  >
                    {specialty} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label>{t.sessionTypes}</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {Object.keys(sessionTypeIcons).filter(isSessionTypeVisible).map(type => {
                  const Icon = sessionTypeIcons[type];
                  const currentTypes = Array.isArray(formData.session_types) ? formData.session_types : [];
                  const isSelected = currentTypes.includes(type);
                  return (
                    <Button
                      key={type}
                      type="button"
                      onClick={() => toggleSessionType(type)}
                      variant={isSelected ? "default" : "outline"}
                      className={`justify-start ${isSelected ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : ''}`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {t.sessionTypeLabels[type]}
                    </Button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing by Session Type */}
        <Card className="border-none shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              {t.priceByType}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{t.priceRange}</p>
          </CardHeader>
          <CardContent>
            {priceError && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{priceError}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.keys(sessionTypeIcons).filter(isSessionTypeVisible).map(type => {
                const Icon = sessionTypeIcons[type];
                const currentTypes = Array.isArray(formData.session_types) ? formData.session_types : [];
                const isActive = currentTypes.includes(type);
                
                return (
                  <div 
                    key={type}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isActive 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 bg-gray-50 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        isActive 
                          ? 'bg-gradient-to-br from-blue-500 to-purple-500' 
                          : 'bg-gray-300'
                      }`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-semibold text-gray-900">
                        {t.sessionTypeLabels[type]}
                      </span>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-gray-600 mb-1 block">
                        Prix ({t.fcfa})
                      </Label>
                      <Input
                        type="number"
                        min={MIN_CONSULTATION_PRICE}
                        max={MAX_CONSULTATION_PRICE}
                        step="500"
                        value={formData.session_prices[type]}
                        onChange={(e) => handleSessionPriceChange(type, e.target.value)}
                        placeholder="25000"
                        disabled={!isActive}
                        className="text-lg font-bold"
                      />
                      {formData.session_prices[type] !== "" && !isPriceInRange(formData.session_prices[type]) && (
                        <p className="text-xs text-red-600 mt-1">{t.priceOutOfRange}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <CredentialsCard
          formData={formData}
          onChange={(fields) => setFormData((prev) => ({ ...prev, ...fields }))}
          language={language}
        />

        {/* Biography */}
        <Card className="border-none shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-orange-500" />
              Biographie
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>{t.bioFr}</Label>
              <Textarea
                value={formData.bio_fr}
                onChange={(e) => handleChange('bio_fr', e.target.value)}
                placeholder="Décrivez votre parcours..."
                rows={4}
              />
            </div>

            <div>
              <Label>{t.bioEn}</Label>
              <Textarea
                value={formData.bio_en}
                onChange={(e) => handleChange('bio_en', e.target.value)}
                placeholder="Describe your background..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={updateProfileMutation.isPending}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white px-8 py-6 text-lg shadow-xl"
        >
          <Save className="w-5 h-5 mr-2" />
          {t.saveChanges}
        </Button>
      </div>
    </form>
  );
}