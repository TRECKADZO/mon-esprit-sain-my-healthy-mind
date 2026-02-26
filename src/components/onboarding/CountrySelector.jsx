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
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Globe, Search, MapPin, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Dans quel pays exercez-vous ?",
    subtitle: "Cela aidera les patients à vous trouver",
    search: "Rechercher un pays...",
    continue: "Continuer",
    selecting: "Sélection...",
    patientTitle: "Où résidez-vous ?",
    patientSubtitle: "Pour trouver des spécialistes près de vous"
  },
  en: {
    title: "In which country do you practice?",
    subtitle: "This will help patients find you",
    search: "Search for a country...",
    continue: "Continue",
    selecting: "Selecting...",
    patientTitle: "Where do you live?",
    patientSubtitle: "To find specialists near you"
  }
};

const countries = [
  { code: "CI", name_fr: "Côte d'Ivoire", name_en: "Ivory Coast", flag: "🇨🇮" },
  { code: "BJ", name_fr: "Bénin", name_en: "Benin", flag: "🇧🇯" },
  { code: "BF", name_fr: "Burkina Faso", name_en: "Burkina Faso", flag: "🇧🇫" },
  { code: "GN", name_fr: "Guinée", name_en: "Guinea", flag: "🇬🇳" },
  { code: "ML", name_fr: "Mali", name_en: "Mali", flag: "🇲🇱" },
  { code: "NE", name_fr: "Niger", name_en: "Niger", flag: "🇳🇪" },
  { code: "SN", name_fr: "Sénégal", name_en: "Senegal", flag: "🇸🇳" },
  { code: "TG", name_fr: "Togo", name_en: "Togo", flag: "🇹🇬" },
  { code: "CM", name_fr: "Cameroun", name_en: "Cameroon", flag: "🇨🇲" },
  { code: "GA", name_fr: "Gabon", name_en: "Gabon", flag: "🇬🇦" },
  { code: "CG", name_fr: "Congo-Brazzaville", name_en: "Congo-Brazzaville", flag: "🇨🇬" },
  { code: "CD", name_fr: "RD Congo", name_en: "DR Congo", flag: "🇨🇩" },
  { code: "FR", name_fr: "France", name_en: "France", flag: "🇫🇷" },
  { code: "CA", name_fr: "Canada", name_en: "Canada", flag: "🇨🇦" }
];

export default function CountrySelector({ open, language = "fr", profileType, onComplete }) {
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const t = translations[language];

  const updateCountryMutation = useMutation({
    mutationFn: async (countryCode) => {
      console.log('Updating country to:', countryCode, 'for profile type:', profileType);
      
      await base44.auth.updateMe({ 
        country: countryCode
      });

      // Update or create user settings
      const settings = await base44.entities.UserSettings.list();
      if (settings && settings.length > 0) {
        await base44.entities.UserSettings.update(settings[0].id, { 
          emergency_contact_country: countryCode 
        });
      } else {
        await base44.entities.UserSettings.create({ 
          emergency_contact_country: countryCode,
          language: language
        });
      }
      
      return countryCode;
    },
    onSuccess: () => {
      console.log('Country updated successfully, redirecting for profile type:', profileType);
      setIsProcessing(false);
      
      // Redirect based on profile type
      setTimeout(() => {
        if (profileType === 'specialist') {
          window.location.href = '/#/SpecialistProfileSetup';
        } else if (profileType === 'organization') {
          window.location.href = '/#/OrganizationSignup';
        } else if (profileType === 'patient') {
          window.location.href = '/#/PatientProfileSetup';
        } else if (onComplete) {
          onComplete(selectedCountry?.code);
        } else {
          window.location.href = '/#/Dashboard';
        }
      }, 300);
    },
    onError: (error) => {
      console.error('Error updating country:', error);
      setIsProcessing(false);
      alert(language === 'fr' 
        ? 'Erreur lors de la sélection du pays. Veuillez réessayer.' 
        : 'Error selecting country. Please try again.');
    }
  });

  const handleContinue = () => {
    if (selectedCountry) {
      setIsProcessing(true);
      updateCountryMutation.mutate(selectedCountry.code);
    }
  };

  const filteredCountries = countries.filter(country => {
    const name = language === "fr" ? country.name_fr : country.name_en;
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const isSpecialist = profileType === "specialist";

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-3xl font-bold text-center">
            {isSpecialist ? t.title : t.patientTitle}
          </DialogTitle>
          <DialogDescription className="text-center text-lg">
            {isSpecialist ? t.subtitle : t.patientSubtitle}
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Countries Grid */}
          <div className="overflow-y-auto max-h-[400px] pr-2">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {filteredCountries.map((country, index) => {
                const isSelected = selectedCountry?.code === country.code;
                const name = language === "fr" ? country.name_fr : country.name_en;

                return (
                  <motion.div
                    key={country.code}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.03 }}
                  >
                    <Card
                      className={`cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? "ring-4 ring-green-500 shadow-lg bg-green-50"
                          : "hover:shadow-md hover:bg-gray-50"
                      }`}
                      onClick={() => setSelectedCountry(country)}
                    >
                      <CardContent className="p-4 text-center">
                        <div className="text-4xl mb-2">{country.flag}</div>
                        <p className={`text-sm font-semibold ${isSelected ? "text-green-700" : "text-gray-700"}`}>
                          {name}
                        </p>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="mt-2"
                          >
                            <MapPin className="w-4 h-4 text-green-600 mx-auto" />
                          </motion.div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button
            onClick={handleContinue}
            disabled={!selectedCountry || isProcessing}
            size="lg"
            className="bg-gradient-to-r from-green-500 to-blue-500 hover:opacity-90 text-white px-12"
          >
            {isProcessing ? t.selecting : t.continue}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}