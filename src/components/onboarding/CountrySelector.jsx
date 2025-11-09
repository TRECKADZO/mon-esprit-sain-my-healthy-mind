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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Globe, MapPin } from "lucide-react";

const countries = {
  fr: {
    CI: { name: "Côte d'Ivoire", flag: "🇨🇮" },
    BJ: { name: "Bénin", flag: "🇧🇯" },
    BF: { name: "Burkina Faso", flag: "🇧🇫" },
    GN: { name: "Guinée", flag: "🇬🇳" },
    ML: { name: "Mali", flag: "🇲🇱" },
    NE: { name: "Niger", flag: "🇳🇪" },
    SN: { name: "Sénégal", flag: "🇸🇳" },
    TG: { name: "Togo", flag: "🇹🇬" },
    CM: { name: "Cameroun", flag: "🇨🇲" },
    GA: { name: "Gabon", flag: "🇬🇦" },
    CG: { name: "Congo", flag: "🇨🇬" },
    CD: { name: "RD Congo", flag: "🇨🇩" },
    FR: { name: "France", flag: "🇫🇷" },
    CA: { name: "Canada", flag: "🇨🇦" }
  },
  en: {
    CI: { name: "Côte d'Ivoire", flag: "🇨🇮" },
    BJ: { name: "Benin", flag: "🇧🇯" },
    BF: { name: "Burkina Faso", flag: "🇧🇫" },
    GN: { name: "Guinea", flag: "🇬🇳" },
    ML: { name: "Mali", flag: "🇲🇱" },
    NE: { name: "Niger", flag: "🇳🇪" },
    SN: { name: "Senegal", flag: "🇸🇳" },
    TG: { name: "Togo", flag: "🇹🇬" },
    CM: { name: "Cameroon", flag: "🇨🇲" },
    GA: { name: "Gabon", flag: "🇬🇦" },
    CG: { name: "Congo", flag: "🇨🇬" },
    CD: { name: "DR Congo", flag: "🇨🇩" },
    FR: { name: "France", flag: "🇫🇷" },
    CA: { name: "Canada", flag: "🇨🇦" }
  }
};

const translations = {
  fr: {
    title: "Choisissez votre pays",
    description: "Sélectionnez votre pays de résidence pour voir les spécialistes disponibles près de chez vous",
    confirm: "Confirmer",
    skip: "Passer",
    searching: "Recherche..."
  },
  en: {
    title: "Choose your country",
    description: "Select your country of residence to see specialists available near you",
    confirm: "Confirm",
    skip: "Skip",
    searching: "Searching..."
  }
};

export default function CountrySelector({ open, onComplete, language = "fr" }) {
  const [selectedCountry, setSelectedCountry] = useState("CI");
  const [isSearching, setIsSearching] = useState(false);
  const t = translations[language];
  const countryList = countries[language];

  const updateUserMutation = useMutation({
    mutationFn: async (country) => {
      return base44.auth.updateMe({ 
        country: country,
        onboarding_completed: true
      });
    },
    onSuccess: () => {
      onComplete();
    },
  });

  const handleConfirm = () => {
    setIsSearching(true);
    updateUserMutation.mutate(selectedCountry);
  };

  const handleSkip = () => {
    base44.auth.updateMe({ onboarding_completed: true });
    onComplete();
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Globe className="w-6 h-6 text-blue-500" />
            {t.title}
          </DialogTitle>
          <DialogDescription className="text-base">
            {t.description}
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          <RadioGroup value={selectedCountry} onValueChange={setSelectedCountry}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(countryList).map(([code, country]) => (
                <div
                  key={code}
                  className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer"
                  onClick={() => setSelectedCountry(code)}
                >
                  <RadioGroupItem value={code} id={code} />
                  <Label htmlFor={code} className="flex items-center gap-3 flex-1 cursor-pointer">
                    <span className="text-3xl">{country.flag}</span>
                    <div>
                      <p className="font-medium text-gray-900">{country.name}</p>
                      <p className="text-xs text-gray-500">{code}</p>
                    </div>
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleSkip}
            className="flex-1"
            disabled={isSearching}
          >
            {t.skip}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedCountry || isSearching}
            className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
          >
            {isSearching ? (
              <>
                <MapPin className="w-4 h-4 mr-2 animate-pulse" />
                {t.searching}
              </>
            ) : (
              t.confirm
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}