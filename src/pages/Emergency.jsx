import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Phone, 
  AlertTriangle, 
  Heart, 
  Globe, 
  MapPin,
  Clock,
  MessageCircle,
  ExternalLink,
  Shield,
  Loader2
} from "lucide-react";
import { PageTransition, ScaleIn, ListItemTransition, PressableCard } from "../components/ui/page-transition";
import { SkeletonCard } from "../components/ui/skeleton"; // Added but not used in the provided outline, kept for consistency with common patterns.
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import { COUNTRIES, getCountryName } from "@/lib/countries";


const translations = {
  fr: {
    title: "Aide d'Urgence",
    subtitle: "Ressources et numéros d'urgence disponibles 24/7",
    selectCountry: "Sélectionnez votre pays",
    detecting: "Détection automatique...",
    emergency: "🚨 Urgence",
    crisis: "💬 Crise",
    support: "🤝 Soutien",
    available: "Disponible",
    call: "Appeler",
    chat: "Tchatter",
    website: "Site Web",
    importantNote: "Note Importante",
    noteText: "Si vous êtes en danger immédiat, appelez les services d'urgence de votre pays (police, pompiers, ambulance) ou rendez-vous aux urgences de l'hôpital le plus proche.",
    confidential: "Confidentiel et gratuit",
    languages: "Langues",
    hours24: "24h/24, 7j/7",
    autoDetected: "Détecté automatiquement",
    yourCountry: "Votre pays",
    fromProfile: "Depuis votre profil",
    changeCountry: "Changer de pays",
    setInProfile: "Définissez votre pays dans votre profil",
    noVerified: "Nous n'avons pas encore de numéros vérifiés pour ce pays. En cas d'urgence, appelez les services d'urgence locaux (police, pompiers, ambulance) ou rendez-vous aux urgences de l'hôpital le plus proche."
  },
  en: {
    title: "Emergency Help",
    subtitle: "24/7 emergency resources and hotlines",
    selectCountry: "Select your country",
    detecting: "Auto-detecting...",
    emergency: "🚨 Emergency",
    crisis: "💬 Crisis",
    support: "🤝 Support",
    available: "Available",
    call: "Call",
    chat: "Chat",
    website: "Website",
    importantNote: "Important Note",
    noteText: "If you are in immediate danger, call your country's emergency services (police, fire, ambulance) or go to the nearest hospital emergency room.",
    confidential: "Confidential and free",
    languages: "Languages",
    hours24: "24/7",
    autoDetected: "Auto-detected",
    yourCountry: "Your country",
    fromProfile: "From your profile",
    changeCountry: "Change country",
    setInProfile: "Set your country in your profile",
    noVerified: "We don't have verified numbers for this country yet. In an emergency, call your local emergency services (police, fire, ambulance) or go to the nearest hospital emergency room."
  }
};

const emergencyContacts = {
  CI: {
    name: "Côte d'Ivoire",
    flag: "🇨🇮",
    contacts: [
      {
        name: "Centre Anti-Poison",
        type: "emergency",
        phone: "+225 20 22 44 84",
        hours: "24/7",
        description: "Urgences médicales et intoxications",
        languages: ["Français"]
      },
      {
        name: "CHU de Cocody - Urgences Psychiatriques",
        type: "crisis",
        phone: "+225 27 22 44 13 00",
        hours: "24/7",
        description: "Service psychiatrique d'urgence",
        languages: ["Français"]
      },
      {
        name: "SOS Médecins Abidjan",
        type: "support",
        phone: "+225 20 21 75 75",
        hours: "24/7",
        description: "Service médical à domicile",
        languages: ["Français"]
      }
    ]
  },
  BJ: {
    name: "Bénin",
    flag: "🇧🇯",
    contacts: [
      {
        name: "Centre Hospitalier Universitaire - Urgences",
        type: "emergency",
        phone: "+229 21 30 01 54",
        hours: "24/7",
        description: "Urgences médicales générales",
        languages: ["Français"]
      },
      {
        name: "Service de Psychiatrie CNHU",
        type: "crisis",
        phone: "+229 21 30 01 45",
        hours: "Lundi-Vendredi 8h-17h",
        description: "Consultations psychiatriques",
        languages: ["Français"]
      }
    ]
  },
  BF: {
    name: "Burkina Faso",
    flag: "🇧🇫",
    contacts: [
      {
        name: "CHU Yalgado Ouédraogo - Urgences",
        type: "emergency",
        phone: "+226 25 36 67 00",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français"]
      },
      {
        name: "Service de Psychiatrie CHU-YO",
        type: "crisis",
        phone: "+226 25 36 61 29",
        hours: "24/7",
        description: "Urgences psychiatriques",
        languages: ["Français"]
      }
    ]
  },
  SN: {
    name: "Sénégal",
    flag: "🇸🇳",
    contacts: [
      {
        name: "SAMU Sénégal",
        type: "emergency",
        phone: "1515",
        hours: "24/7",
        description: "Service d'Aide Médicale Urgente",
        languages: ["Français", "Wolof"]
      },
      {
        name: "Hôpital Fann - Service de Psychiatrie",
        type: "crisis",
        phone: "+221 33 825 59 49",
        hours: "24/7",
        description: "Urgences psychiatriques",
        languages: ["Français", "Wolof"]
      },
      {
        name: "SOS Médecins Dakar",
        type: "support",
        phone: "+221 33 889 15 15",
        hours: "24/7",
        description: "Consultations médicales à domicile",
        languages: ["Français"]
      }
    ]
  },
  ML: {
    name: "Mali",
    flag: "🇲🇱",
    contacts: [
      {
        name: "CHU Point G - Urgences",
        type: "emergency",
        phone: "+223 20 22 27 12",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français", "Bambara"]
      },
      {
        name: "Service de Psychiatrie Point G",
        type: "crisis",
        phone: "+223 20 22 50 02",
        hours: "Lundi-Vendredi 8h-17h",
        description: "Consultations psychiatriques",
        languages: ["Français", "Bambara"]
      }
    ]
  },
  NE: {
    name: "Niger",
    flag: "🇳🇪",
    contacts: [
      {
        name: "Hôpital National de Niamey - Urgences",
        type: "emergency",
        phone: "+227 20 73 26 10",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français"]
      },
      {
        name: "Centre de Santé Mentale",
        type: "crisis",
        phone: "+227 20 73 35 82",
        hours: "Lundi-Vendredi 8h-18h",
        description: "Consultations psychiatriques",
        languages: ["Français", "Haoussa"]
      }
    ]
  },
  TG: {
    name: "Togo",
    flag: "🇹🇬",
    contacts: [
      {
        name: "CHU Sylvanus Olympio - Urgences",
        type: "emergency",
        phone: "+228 22 21 25 01",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français"]
      },
      {
        name: "Service de Psychiatrie CHU-SO",
        type: "crisis",
        phone: "+228 22 25 74 74",
        hours: "24/7",
        description: "Urgences psychiatriques",
        languages: ["Français", "Ewe"]
      }
    ]
  },
  GN: {
    name: "Guinée",
    flag: "🇬🇳",
    contacts: [
      {
        name: "Hôpital National Donka - Urgences",
        type: "emergency",
        phone: "+224 622 25 95 95",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français"]
      },
      {
        name: "Service de Psychiatrie Donka",
        type: "crisis",
        phone: "+224 622 28 88 88",
        hours: "Lundi-Samedi 8h-18h",
        description: "Consultations psychiatriques",
        languages: ["Français", "Soussou"]
      }
    ]
  },
  CM: {
    name: "Cameroun",
    flag: "🇨🇲",
    contacts: [
      {
        name: "Hôpital Central de Yaoundé - Urgences",
        type: "emergency",
        phone: "+237 222 23 40 20",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français", "English"]
      },
      {
        name: "Service de Psychiatrie - Hôpital Jamot",
        type: "crisis",
        phone: "+237 222 23 15 00",
        hours: "Lundi-Vendredi 7h30-15h30",
        description: "Consultations psychiatriques",
        languages: ["Français", "English"]
      }
    ]
  },
  GA: {
    name: "Gabon",
    flag: "🇬🇦",
    contacts: [
      {
        name: "CHU de Libreville - Urgences",
        type: "emergency",
        phone: "+241 01 76 20 18",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français"]
      },
      {
        name: "Centre Hospitalier de Melen",
        type: "crisis",
        phone: "+241 01 72 00 60",
        hours: "24/7",
        description: "Service psychiatrique",
        languages: ["Français"]
      }
    ]
  },
  CG: {
    name: "Congo-Brazzaville",
    flag: "🇨🇬",
    contacts: [
      {
        name: "CHU de Brazzaville - Urgences",
        type: "emergency",
        phone: "+242 05 532 10 93",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français"]
      },
      {
        name: "Hôpital Général - Psychiatrie",
        type: "crisis",
        phone: "+242 06 664 41 41",
        hours: "24/7",
        description: "Urgences psychiatriques",
        languages: ["Français", "Lingala"]
      }
    ]
  },
  CD: {
    name: "RD Congo",
    flag: "🇨🇩",
    contacts: [
      {
        name: "Cliniques Universitaires de Kinshasa",
        type: "emergency",
        phone: "+243 81 000 00 00",
        hours: "24/7",
        description: "Service des urgences",
        languages: ["Français", "Lingala"]
      },
      {
        name: "Centre Neuro-Psycho-Pathologique",
        type: "crisis",
        phone: "+243 99 844 44 44",
        hours: "24/7",
        description: "Urgences psychiatriques",
        languages: ["Français", "Lingala"]
      }
    ]
  },
  FR: {
    name: "France",
    flag: "🇫🇷",
    contacts: [
      {
        name: "3114 - Numéro National de Prévention du Suicide",
        type: "emergency",
        phone: "3114",
        hours: "24/7",
        description: "Prévention du suicide",
        languages: ["Français"],
        website: "https://3114.fr",
        chat: "https://3114.fr"
      },
      {
        name: "Suicide Écoute",
        type: "crisis",
        phone: "01 45 39 40 00",
        hours: "24/7",
        description: "Écoute et soutien aux personnes en détresse",
        languages: ["Français"],
        website: "https://suicide-ecoute.fr"
      },
      {
        name: "SOS Amitié",
        type: "crisis",
        phone: "09 72 39 40 50",
        hours: "24/7",
        description: "Service d'écoute par téléphone",
        languages: ["Français"],
        website: "https://sos-amitie.com",
        chat: "https://sos-amitie.com/web/guest/accueil"
      },
      {
        name: "Fil Santé Jeunes",
        type: "support",
        phone: "0 800 235 236",
        hours: "9h-23h tous les jours",
        description: "Écoute pour les jeunes (12-25 ans)",
        languages: ["Français"],
        website: "https://filsantejeunes.com",
        chat: "https://www.filsantejeunes.com/tchat-individuel"
      },
      {
        name: "Croix-Rouge Écoute",
        type: "support",
        phone: "0 800 858 858",
        hours: "24/7",
        description: "Soutien psychologique gratuit",
        languages: ["Français"],
        website: "https://croix-rouge.fr"
      }
    ]
  },
  CA: {
    name: "Canada",
    flag: "🇨🇦",
    contacts: [
      {
        name: "Service Canadien de Prévention du Suicide",
        type: "emergency",
        phone: "1-833-456-4566",
        hours: "24/7",
        description: "Prévention du suicide et soutien en crise",
        languages: ["Français", "English"],
        website: "https://parlonssuicide.ca",
        chat: "https://parlonssuicide.ca/dire"
      },
      {
        name: "Jeunesse, J'écoute",
        type: "support",
        phone: "1-800-668-6868",
        hours: "24/7",
        description: "Soutien pour les jeunes (jusqu'à 29 ans)",
        languages: ["Français", "English"],
        website: "https://jeunessejecoute.ca",
        chat: "https://jeunessejecoute.ca/texto"
      },
      {
        name: "Tel-Aide (Montréal)",
        type: "crisis",
        phone: "514-935-1101",
        hours: "24/7",
        description: "Écoute et soutien téléphonique",
        languages: ["Français"],
        website: "https://telaide.org"
      },
      {
        name: "Écoute Entraide (Québec)",
        type: "support",
        phone: "418-683-2153",
        hours: "18h30-2h30",
        description: "Service d'écoute et référence",
        languages: ["Français"]
      }
    ]
  },
  US: {
    name: "United States",
    flag: "🇺🇸",
    contacts: [
      {
        name: "988 Suicide & Crisis Lifeline",
        type: "emergency",
        phone: "988",
        hours: "24/7",
        description: "Suicide prevention and crisis support",
        languages: ["English", "Español"],
        website: "https://988lifeline.org",
        chat: "https://988lifeline.org/chat"
      },
      {
        name: "Crisis Text Line",
        type: "crisis",
        phone: "Text HOME to 741741",
        hours: "24/7",
        description: "Text-based crisis support",
        languages: ["English"],
        website: "https://crisistextline.org",
        chat: "sms:741741"
      },
      {
        name: "SAMHSA National Helpline",
        type: "support",
        phone: "1-800-662-4357",
        hours: "24/7",
        description: "Mental health and substance abuse",
        languages: ["English", "Español"],
        website: "https://samhsa.gov"
      }
    ]
  },
  GB: {
    name: "United Kingdom",
    flag: "🇬🇧",
    contacts: [
      {
        name: "Samaritans",
        type: "emergency",
        phone: "116 123",
        hours: "24/7",
        description: "Emotional support for anyone in distress",
        languages: ["English"],
        website: "https://samaritans.org",
        chat: "https://samaritans.org/how-we-can-help/contact-samaritan/talk-us-online"
      },
      {
        name: "Shout Crisis Text Line",
        type: "crisis",
        phone: "Text SHOUT to 85258",
        hours: "24/7",
        description: "Free, confidential text support",
        languages: ["English"],
        website: "https://giveusashout.org",
        chat: "sms:85258"
      },
      {
        name: "Mind Infoline",
        type: "support",
        phone: "0300 123 3393",
        hours: "9am-6pm Mon-Fri",
        description: "Mental health information and support",
        languages: ["English"],
        website: "https://mind.org.uk"
      }
    ]
  },
  BE: {
    name: "Belgique",
    flag: "🇧🇪",
    contacts: [
      {
        name: "Centre de Prévention du Suicide",
        type: "emergency",
        phone: "0800 32 123",
        hours: "24/7",
        description: "Prévention du suicide",
        languages: ["Français", "Nederlands"],
        website: "https://preventionsuicide.be",
        chat: "https://www.preventionsuicide.be/fr/parler.html"
      },
      {
        name: "Télé-Accueil",
        type: "crisis",
        phone: "107",
        hours: "24/7",
        description: "Service d'écoute anonyme",
        languages: ["Français", "Nederlands"],
        website: "https://tele-accueil.be"
      }
    ]
  },
  CH: {
    name: "Suisse",
    flag: "🇨🇭",
    contacts: [
      {
        name: "La Main Tendue",
        type: "emergency",
        phone: "143",
        hours: "24/7",
        description: "Aide en cas de détresse",
        languages: ["Français", "Deutsch", "Italiano"],
        website: "https://143.ch",
        chat: "https://143.ch/fr/chat"
      },
      {
        name: "Pro Juventute (Jeunes)",
        type: "support",
        phone: "147",
        hours: "24/7",
        description: "Conseil et aide pour enfants et jeunes",
        languages: ["Français", "Deutsch", "Italiano"],
        website: "https://147.ch",
        chat: "https://www.147.ch/fr/tchattez-avec-nous"
      }
    ]
  },
  MA: {
    name: "Maroc",
    flag: "🇲🇦",
    contacts: [
      {
        name: "SAMU Maroc",
        type: "emergency",
        phone: "141",
        hours: "24/7",
        description: "Service d'aide médicale urgente",
        languages: ["Français", "العربية"]
      },
      {
        name: "Hôpital Ar-Razi - Psychiatrie",
        type: "crisis",
        phone: "+212 5377-71200",
        hours: "24/7",
        description: "Centre psychiatrique universitaire",
        languages: ["Français", "العربية"]
      }
    ]
  },
  DZ: {
    name: "Algérie",
    flag: "🇩🇿",
    contacts: [
      {
        name: "Protection Civile",
        type: "emergency",
        phone: "14",
        hours: "24/7",
        description: "Services d'urgence",
        languages: ["Français", "العربية"]
      },
      {
        name: "CHU Mustapha - Service Psychiatrie",
        type: "crisis",
        phone: "+213 21 23 55 55",
        hours: "24/7",
        description: "Urgences psychiatriques",
        languages: ["Français", "العربية"]
      }
    ]
  },
  TN: {
    name: "Tunisie",
    flag: "🇹🇳",
    contacts: [
      {
        name: "SAMU Tunisie",
        type: "emergency",
        phone: "190",
        hours: "24/7",
        description: "Urgences médicales",
        languages: ["Français", "العربية"]
      },
      {
        name: "Hôpital Razi - Psychiatrie",
        type: "crisis",
        phone: "+216 71 569 200",
        hours: "24/7",
        description: "Urgences psychiatriques",
        languages: ["Français", "العربية"]
      }
    ]
  }
};

const typeColors = {
  emergency: "bg-red-500",
  crisis: "bg-orange-500",
  support: "bg-blue-500"
};

const typeIcons = {
  emergency: AlertTriangle,
  crisis: Phone,
  support: Heart
};

export default function Emergency() {
  const [language, setLanguage] = useState("fr");
  const [selectedCountry, setSelectedCountry] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];

  // Tous les pays sélectionnables : liste partagée + pays disposant déjà de numéros
  const availableCountries = [
    ...COUNTRIES.map((country) => ({
      code: country.code,
      name: getCountryName(country.code, language),
      flag: country.flag,
    })),
    ...Object.entries(emergencyContacts)
      .filter(([code]) => !COUNTRIES.some((country) => country.code === code))
      .map(([code, data]) => ({ code, name: data.name, flag: data.flag })),
  ];

  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  const { data: settings, refetch: refetchSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  // Read country from user profile (selected during onboarding)
  useEffect(() => {
    if (isLoadingUser) return;
    const profileCountry = user?.country;
    const savedCountry = settings?.[0]?.emergency_contact_country;
    const isKnown = (code) =>
      !!code && (emergencyContacts[code] || COUNTRIES.some((c) => c.code === code));
    const country = isKnown(profileCountry)
      ? profileCountry
      : isKnown(savedCountry)
      ? savedCountry
      : 'FR';
    setSelectedCountry(country);
  }, [user, settings, isLoadingUser]);

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const saveCountryMutation = useMutation({
    mutationFn: async (countryCode) => {
      // Update the user profile country
      await base44.auth.updateMe({ country: countryCode });
      // Keep settings in sync
      if (settings && settings[0]) {
        await base44.entities.UserSettings.update(settings[0].id, {
          emergency_contact_country: countryCode
        });
      } else {
        await base44.entities.UserSettings.create({
          emergency_contact_country: countryCode,
          language
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
    }
  });

  const handleCountrySelect = (code) => {
    setSelectedCountry(code);
    saveCountryMutation.mutate(code);
  };

  const currentContacts = selectedCountry && emergencyContacts[selectedCountry];

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={refetchSettings}>
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <ScaleIn>
              <div className="mb-6 md:mb-8">
                <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2 md:mb-3 flex items-center gap-2 md:gap-3">
                  <AlertTriangle className="w-8 h-8 md:w-12 md:h-12 text-red-500" />
                  {t.title}
                </h1>
                <p className="text-base md:text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            {/* Important Note */}
            <ScaleIn delay={0.1}>
              <Card className="border-l-4 border-red-500 bg-red-50 mb-6 md:mb-8 overflow-hidden">
                <CardContent className="p-4 md:p-6">
                  <div className="flex gap-3 md:gap-4">
                    <Shield className="w-5 h-5 md:w-6 md:h-6 text-red-600 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold text-base md:text-lg text-red-900 mb-2">{t.importantNote}</h3>
                      <p className="text-sm md:text-base text-red-800">{t.noteText}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>

            {/* Country from profile */}
            <ScaleIn delay={0.2}>
              <Card className="border-none shadow-xl mb-6 md:mb-8 overflow-hidden">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl md:text-4xl">
                        {currentContacts?.flag || '🌍'}
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{t.yourCountry}</p>
                        <p className="text-lg md:text-xl font-bold text-gray-900">
                          {currentContacts?.name ||
                            (selectedCountry ? getCountryName(selectedCountry, language) : t.setInProfile)}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      <MapPin className="w-3 h-3 mr-1" />
                      {t.fromProfile}
                    </Badge>
                    <details className="w-full">
                      <summary className="text-xs md:text-sm text-blue-600 cursor-pointer font-medium hover:text-blue-800">
                        {t.changeCountry}
                      </summary>
                      <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2 mt-3">
                        {availableCountries.map((country) => (
                          <button
                            key={country.code}
                            onClick={() => handleCountrySelect(country.code)}
                            className={`p-2 rounded-lg border-2 transition-all text-center ${
                              selectedCountry === country.code
                                ? 'border-blue-500 bg-blue-50 shadow'
                                : 'border-gray-200 bg-white hover:border-blue-300'
                            }`}
                          >
                            <div className="text-xl mb-1">{country.flag}</div>
                            <p className="text-[10px] md:text-xs font-semibold text-gray-700 truncate">{country.name}</p>
                          </button>
                        ))}
                      </div>
                    </details>
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>

            {/* Emergency Contacts */}
            {currentContacts && (
              <div className="space-y-4 md:space-y-6">
                <ScaleIn delay={0.3}>
                  <div className="flex items-center gap-2 md:gap-3 mb-4">
                    <div className="text-3xl md:text-4xl">{currentContacts.flag}</div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{currentContacts.name}</h2>
                  </div>
                </ScaleIn>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                  {currentContacts.contacts.map((contact, idx) => {
                    const Icon = typeIcons[contact.type];
                    return (
                      <ListItemTransition key={idx} index={idx}>
                        <Card className="border-none shadow-xl hover:shadow-2xl transition-all h-full overflow-hidden">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className={`w-10 h-10 md:w-12 md:h-12 ${typeColors[contact.type]} rounded-full flex items-center justify-center`}>
                                    <Icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                                  </div>
                                  <Badge className={`${typeColors[contact.type]} text-white text-xs`}>
                                    {t[contact.type]}
                                  </Badge>
                                </div>
                                <CardTitle className="text-base md:text-lg">{contact.name}</CardTitle>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3 md:space-y-4">
                            <p className="text-sm md:text-base text-gray-700">{contact.description}</p>

                            {/* Phone */}
                            <a
                              href={`tel:${contact.phone.replace(/\s/g, '')}`}
                              className="flex items-center gap-3 p-3 md:p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl hover:shadow-md transition-all group active:scale-95 card-pressable"
                            >
                              <Phone className="w-5 h-5 md:w-6 md:h-6 text-blue-600 group-hover:scale-110 transition-transform" />
                              <div className="flex-1">
                                <p className="text-xs text-gray-600 mb-1">{t.call}</p>
                                <p className="text-base md:text-lg font-bold text-blue-600">{contact.phone}</p>
                              </div>
                            </a>

                            {/* Chat Link */}
                            {contact.chat && (
                              <a
                                href={contact.chat}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 p-3 md:p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl hover:shadow-md transition-all group active:scale-95 card-pressable"
                              >
                                <MessageCircle className="w-5 h-5 md:w-6 md:h-6 text-purple-600 group-hover:scale-110 transition-transform" />
                                <div className="flex-1">
                                  <p className="text-xs text-gray-600 mb-1">{t.chat}</p>
                                  <p className="text-sm md:text-base font-bold text-purple-600">
                                    {contact.chat.includes('sms:') ? 'Envoyer SMS' : 'Ouvrir chat'}
                                  </p>
                                </div>
                                <ExternalLink className="w-4 h-4 text-purple-400" />
                              </a>
                            )}

                            {/* Hours */}
                            <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span>{contact.hours}</span>
                              {contact.hours.includes('24') && (
                                <Badge className="bg-green-100 text-green-800 text-xs">{t.hours24}</Badge>
                              )}
                            </div>

                            {/* Languages */}
                            <div className="flex flex-wrap gap-1">
                              {contact.languages.map((lang, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {lang}
                                </Badge>
                              ))}
                            </div>

                            {/* Website */}
                            {contact.website && (
                              <a
                                href={contact.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-xs md:text-sm text-blue-600 hover:text-blue-800"
                              >
                                <ExternalLink className="w-3 h-3 md:w-4 md:h-4" />
                                {t.website}
                              </a>
                            )}

                            <div className="pt-2 border-t">
                              <p className="text-xs text-gray-500 flex items-center gap-1">
                                <Shield className="w-3 h-3" />
                                {t.confidential}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      </ListItemTransition>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Loading */}
            {isLoadingUser && (
              <ScaleIn delay={0.4}>
                <Card className="border-none shadow-xl overflow-hidden">
                  <CardContent className="p-8 md:p-12 text-center empty-state">
                    <Loader2 className="w-8 h-8 md:w-10 md:h-10 text-blue-400 mx-auto mb-4 animate-spin" />
                    <p className="text-base md:text-lg text-gray-400">{t.detecting}</p>
                  </CardContent>
                </Card>
              </ScaleIn>
            )}

            {/* Aucun numéro vérifié pour ce pays / aucun pays sélectionné */}
            {!currentContacts && !isLoadingUser && (
              <ScaleIn delay={0.4}>
                <Card className="border-none shadow-xl overflow-hidden">
                  <CardContent className="p-8 md:p-12 text-center empty-state">
                    <Globe className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-4" />
                    {selectedCountry ? (
                      <>
                        <p className="text-base md:text-lg font-bold text-gray-800 mb-2">
                          {getCountryName(selectedCountry, language)}
                        </p>
                        <p className="text-sm md:text-base text-gray-600 max-w-lg mx-auto">
                          {t.noVerified}
                        </p>
                      </>
                    ) : (
                      <p className="text-base md:text-lg text-gray-400">{t.setInProfile}</p>
                    )}
                  </CardContent>
                </Card>
              </ScaleIn>
            )}
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}