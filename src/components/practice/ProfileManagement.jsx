import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Save, 
  CheckCircle, 
  AlertCircle,
  Star,
  Award,
  Briefcase,
  MapPin,
  DollarSign,
  Video,
  Phone,
  MessageCircle,
  Building
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    pageTitle: "Profil Professionnel",
    subtitle: "Gérez vos informations professionnelles",
    basicInfo: "Informations de base",
    fullName: "Nom complet",
    profession: "Profession",
    specialties: "Spécialités",
    professionalTitle: "Titre",
    titleFr: "Titre (Français)",
    titleEn: "Titre (Anglais)",
    bioFr: "Biographie (Français)",
    bioEn: "Biographie (Anglais)",
    education: "Formation",
    certifications: "Certifications",
    experience: "Années d'expérience",
    pricing: "Tarification",
    pricePerSession: "Prix par session",
    sessionTypes: "Types de consultation",
    availability: "Disponibilité",
    available: "Disponible",
    unavailable: "Indisponible",
    saveChanges: "Enregistrer",
    saved: "Modifications enregistrées",
    error: "Erreur lors de l'enregistrement",
    country: "Pays",
    city: "Ville",
    addSpecialty: "Ajouter une spécialité",
    addCertification: "Ajouter une certification",
    addEducation: "Ajouter une formation",
    sessionTypeLabels: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    },
    priceByType: "Prix par type de consultation",
    fcfa: "FCFA"
  },
  en: {
    pageTitle: "Professional Profile",
    subtitle: "Manage your professional information",
    basicInfo: "Basic Information",
    fullName: "Full name",
    profession: "Profession",
    specialties: "Specialties",
    professionalTitle: "Title",
    titleFr: "Title (French)",
    titleEn: "Title (English)",
    bioFr: "Biography (French)",
    bioEn: "Biography (English)",
    education: "Education",
    certifications: "Certifications",
    experience: "Years of experience",
    pricing: "Pricing",
    pricePerSession: "Price per session",
    sessionTypes: "Consultation types",
    availability: "Availability",
    available: "Available",
    unavailable: "Unavailable",
    saveChanges: "Save changes",
    saved: "Changes saved",
    error: "Error saving",
    country: "Country",
    city: "City",
    addSpecialty: "Add specialty",
    addCertification: "Add certification",
    addEducation: "Add education",
    sessionTypeLabels: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In person"
    },
    priceByType: "Price by consultation type",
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
    certifications: [],
    education: [],
    years_experience: 0,
    price_per_session: 0,
    session_prices: {
      video: "",
      phone: "",
      chat: "",
      in_person: ""
    },
    session_types: [],
    is_available: true,
    city: "",
    country: ""
  });
  const [saveStatus, setSaveStatus] = useState(null);
  const [newSpecialty, setNewSpecialty] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];

  useEffect(() => {
    if (therapist) {
      setFormData({
        full_name: therapist.full_name || "",
        profession_type: therapist.profession_type || "",
        title_fr: therapist.title_fr || "",
        title_en: therapist.title_en || "",
        bio_fr: therapist.bio_fr || "",
        bio_en: therapist.bio_en || "",
        specialties: therapist.specialties || [],
        certifications: therapist.certifications || [],
        education: therapist.education || [],
        years_experience: therapist.years_experience || 0,
        price_per_session: therapist.price_per_session || 0,
        session_prices: {
          video: therapist.session_prices?.video || "",
          phone: therapist.session_prices?.phone || "",
          chat: therapist.session_prices?.chat || "",
          in_person: therapist.session_prices?.in_person || ""
        },
        session_types: therapist.session_types || [],
        is_available: therapist.is_available !== false,
        city: therapist.city || "",
        country: therapist.country || user?.country || "CI"
      });
    }
  }, [therapist, user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => {
      // Convert empty strings to 0 for session prices
      const processedData = {
        ...data,
        user_email: user?.email, // CRITICAL: Add user_email
        session_prices: {
          video: parseFloat(data.session_prices.video) || 0,
          phone: parseFloat(data.session_prices.phone) || 0,
          chat: parseFloat(data.session_prices.chat) || 0,
          in_person: parseFloat(data.session_prices.in_person) || 0
        }
      };

      if (therapist) {
        return await base44.entities.Therapist.update(therapist.id, processedData);
      } else {
        return await base44.entities.Therapist.create(processedData);
      }
    },
    onSuccess: (updatedTherapist) => {
      // Revalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['therapist'] });
      queryClient.invalidateQueries({ queryKey: ['therapists'] });
      queryClient.invalidateQueries({ queryKey: ['therapistProfile'] });
      
      // Force refetch of therapist data
      queryClient.refetchQueries({ 
        queryKey: ['therapist', user?.email],
        exact: true 
      });

      setSaveStatus('success');
      setTimeout(() => {
        setSaveStatus(null);
        // Redirect to reload the page with updated profile
        window.location.reload();
      }, 1500);
    },
    onError: (error) => {
      console.error("Error saving profile:", error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSessionPriceChange = (sessionType, value) => {
    setFormData(prev => ({
      ...prev,
      session_prices: {
        ...prev.session_prices,
        [sessionType]: value
      }
    }));
  };

  const addSpecialty = () => {
    if (newSpecialty.trim()) {
      setFormData(prev => ({
        ...prev,
        specialties: [...(prev.specialties || []), newSpecialty.trim()]
      }));
      setNewSpecialty("");
    }
  };

  const removeSpecialty = (index) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index)
    }));
  };

  const toggleSessionType = (type) => {
    setFormData(prev => ({
      ...prev,
      session_types: prev.session_types.includes(type)
        ? prev.session_types.filter(t => t !== type)
        : [...prev.session_types, type]
    }));
  };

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Basic Information */}
        <Card className="border-none shadow-lg md:shadow-xl">
          <CardHeader className="pb-3 md:pb-6">
            <CardTitle className="flex items-center gap-2 text-base md:text-lg">
              <User className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
              {t.basicInfo}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 md:space-y-4">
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
                placeholder="Psychologue, Psychiatre..."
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
                  onChange={(e) => handleChange('years_experience', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-2">
                <Building className="w-4 h-4" />
                {t.availability}
              </Label>
              <div className="flex items-center gap-4 mt-2">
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
        <Card className="border-none shadow-lg md:shadow-xl">
          <CardHeader className="pb-3 md:pb-6">
            <CardTitle className="flex items-center gap-2 text-base md:text-lg">
              <Award className="w-4 h-4 md:w-5 md:h-5 text-purple-500" />
              {t.specialties} & {t.sessionTypes}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 md:space-y-4">
            <div>
              <Label>{t.specialties}</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                  placeholder="Anxiété, Dépression..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialty())}
                />
                <Button type="button" onClick={addSpecialty}>
                  +
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.specialties?.map((specialty, index) => (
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
              <Label className="text-sm md:text-base">{t.sessionTypes}</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {Object.keys(sessionTypeIcons).map(type => {
                  const Icon = sessionTypeIcons[type];
                  const isSelected = formData.session_types?.includes(type);
                  return (
                    <Button
                      key={type}
                      type="button"
                      onClick={() => toggleSessionType(type)}
                      variant={isSelected ? "default" : "outline"}
                      className={`justify-start text-xs md:text-sm py-5 md:py-2 ${isSelected ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : ''}`}
                    >
                      <Icon className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                      <span className="truncate">{t.sessionTypeLabels[type]}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing by Session Type */}
        <Card className="border-none shadow-lg md:shadow-xl lg:col-span-2">
          <CardHeader className="pb-3 md:pb-6">
            <CardTitle className="flex items-center gap-2 text-base md:text-lg">
              <DollarSign className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
              {t.priceByType}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {Object.keys(sessionTypeIcons).map(type => {
                const Icon = sessionTypeIcons[type];
                const isActive = formData.session_types?.includes(type);
                
                return (
                  <div 
                    key={type}
                    className={`p-3 md:p-4 rounded-xl border-2 transition-all ${
                      isActive 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 bg-gray-50 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2 md:mb-3">
                      <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center ${
                        isActive 
                          ? 'bg-gradient-to-br from-blue-500 to-purple-500' 
                          : 'bg-gray-300'
                      }`}>
                        <Icon className="w-4 h-4 md:w-5 md:h-5 text-white" />
                      </div>
                      <span className="font-semibold text-sm md:text-base text-gray-900">
                        {t.sessionTypeLabels[type]}
                      </span>
                    </div>
                    
                    <div>
                      <Label className="text-[10px] md:text-xs text-gray-600 mb-1 block">
                        Prix ({t.fcfa})
                      </Label>
                      <Input
                        type="number"
                        value={formData.session_prices[type]}
                        onChange={(e) => handleSessionPriceChange(type, e.target.value)}
                        placeholder="25000"
                        disabled={!isActive}
                        className={`text-base md:text-lg font-bold ${!isActive ? 'cursor-not-allowed' : ''}`}
                      />
                    </div>

                    {!isActive && (
                      <p className="text-[10px] md:text-xs text-gray-500 mt-2 italic hidden md:block">
                        Activez ce type de consultation pour définir le prix
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <p className="text-sm text-blue-800">
                💡 <strong>Astuce:</strong> Vous pouvez définir des prix différents pour chaque type de consultation. 
                Activez d'abord le type de consultation souhaité ci-dessus, puis définissez son prix.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Biography */}
        <Card className="border-none shadow-lg md:shadow-xl lg:col-span-2">
          <CardHeader className="pb-3 md:pb-6">
            <CardTitle className="flex items-center gap-2 text-base md:text-lg">
              <Briefcase className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
              Biographie
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 md:space-y-4">
            <div>
              <Label>{t.bioFr}</Label>
              <Textarea
                value={formData.bio_fr}
                onChange={(e) => handleChange('bio_fr', e.target.value)}
                placeholder="Décrivez votre parcours, votre approche thérapeutique..."
                rows={4}
              />
            </div>

            <div>
              <Label>{t.bioEn}</Label>
              <Textarea
                value={formData.bio_en}
                onChange={(e) => handleChange('bio_en', e.target.value)}
                placeholder="Describe your background, therapeutic approach..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end sticky bottom-20 md:bottom-0 md:static z-[90] bg-gradient-to-t from-white via-white to-transparent pt-6 -mx-4 px-4 md:mx-0 md:px-0 md:bg-none md:pt-0">
        <Button
          type="submit"
          disabled={updateProfileMutation.isPending}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white px-6 py-5 md:px-8 md:py-6 text-base md:text-lg shadow-2xl w-full md:w-auto"
        >
          <Save className="w-4 h-4 md:w-5 md:h-5 mr-2" />
          {t.saveChanges}
        </Button>
      </div>
    </form>
  );
}