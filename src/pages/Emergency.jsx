import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  Shield
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Aide d'Urgence",
    subtitle: "Ressources et numéros d'urgence disponibles 24/7",
    selectCountry: "Sélectionnez votre pays",
    emergency: "🚨 Urgence Immédiate",
    crisis: "💬 Ligne de Crise",
    support: "🤝 Soutien",
    available: "Disponible",
    call: "Appeler",
    chat: "Tchatter",
    website: "Site Web",
    importantNote: "Note Importante",
    noteText: "Si vous êtes en danger immédiat, appelez les services d'urgence de votre pays (police, pompiers, ambulance) ou rendez-vous aux urgences de l'hôpital le plus proche.",
    confidential: "Confidentiel et gratuit",
    languages: "Langues",
    services: "Services",
    hours24: "24h/24, 7j/7",
    businessHours: "Heures d'ouverture",
    description: "Description"
  },
  en: {
    title: "Emergency Help",
    subtitle: "24/7 emergency resources and hotlines",
    selectCountry: "Select your country",
    emergency: "🚨 Immediate Emergency",
    crisis: "💬 Crisis Line",
    support: "🤝 Support",
    available: "Available",
    call: "Call",
    chat: "Chat",
    website: "Website",
    importantNote: "Important Note",
    noteText: "If you are in immediate danger, call your country's emergency services (police, fire, ambulance) or go to the nearest hospital emergency room.",
    confidential: "Confidential and free",
    languages: "Languages",
    services: "Services",
    hours24: "24/7",
    businessHours: "Business hours",
    description: "Description"
  }
};

const emergencyContacts = {
  CI: { // Côte d'Ivoire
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
  BJ: { // Bénin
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
  BF: { // Burkina Faso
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
  SN: { // Sénégal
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
  ML: { // Mali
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
  FR: { // France
    name: "France",
    flag: "🇫🇷",
    contacts: [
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
        website: "https://sos-amitie.com"
      },
      {
        name: "Fil Santé Jeunes",
        type: "support",
        phone: "0 800 235 236",
        hours: "9h-23h tous les jours",
        description: "Écoute pour les jeunes (12-25 ans)",
        languages: ["Français"],
        website: "https://filsantejeunes.com",
        chat: true
      },
      {
        name: "3114 - Numéro National de Prévention du Suicide",
        type: "emergency",
        phone: "3114",
        hours: "24/7",
        description: "Prévention du suicide",
        languages: ["Français"],
        website: "https://3114.fr"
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
  CA: { // Canada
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
        chat: true
      },
      {
        name: "Jeunesse, J'écoute",
        type: "support",
        phone: "1-800-668-6868",
        hours: "24/7",
        description: "Soutien pour les jeunes (jusqu'à 29 ans)",
        languages: ["Français", "English"],
        website: "https://jeunessejecoute.ca",
        chat: true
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
  CM: { // Cameroun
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
        languages: ["Français"]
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
  const [userCountry, setUserCountry] = useState(null);
  const t = translations[language];

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
    if (settings && settings[0]?.emergency_contact_country) {
      setUserCountry(settings[0].emergency_contact_country);
      setSelectedCountry(settings[0].emergency_contact_country);
    }
  }, [settings]);

  const currentContacts = selectedCountry && emergencyContacts[selectedCountry];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2 md:mb-3 flex items-center gap-2 md:gap-3">
            <AlertTriangle className="w-8 h-8 md:w-12 md:h-12 text-red-500" />
            {t.title}
          </h1>
          <p className="text-base md:text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Important Note */}
        <Card className="border-l-4 border-red-500 bg-red-50 mb-6 md:mb-8">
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

        {/* Country Selection */}
        <Card className="border-none shadow-xl mb-6 md:mb-8">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-500" />
              {t.selectCountry}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {Object.entries(emergencyContacts).map(([code, data]) => (
                <motion.button
                  key={code}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCountry(code)}
                  className={`p-3 md:p-4 rounded-xl border-2 transition-all ${
                    selectedCountry === code
                      ? 'border-blue-500 bg-blue-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="text-2xl md:text-3xl mb-2">{data.flag}</div>
                  <p className="text-xs md:text-sm font-semibold text-gray-900">{data.name}</p>
                  {userCountry === code && (
                    <Badge className="mt-2 bg-green-500 text-white text-xs">
                      <MapPin className="w-2 h-2 mr-1" />
                      Votre pays
                    </Badge>
                  )}
                </motion.button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contacts */}
        {currentContacts && (
          <div className="space-y-4 md:space-y-6">
            <div className="flex items-center gap-2 md:gap-3 mb-4">
              <div className="text-3xl md:text-4xl">{currentContacts.flag}</div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{currentContacts.name}</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              {currentContacts.contacts.map((contact, idx) => {
                const Icon = typeIcons[contact.type];
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow h-full">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`w-10 h-10 md:w-12 md:h-12 ${typeColors[contact.type]} rounded-full flex items-center justify-center`}>
                                <Icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                              </div>
                              <Badge className={`${typeColors[contact.type]} text-white text-xs`}>
                                {contact.type === 'emergency' ? t.emergency : contact.type === 'crisis' ? t.crisis : t.support}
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
                          href={`tel:${contact.phone}`}
                          className="flex items-center gap-3 p-3 md:p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl hover:shadow-md transition-shadow group"
                        >
                          <Phone className="w-5 h-5 md:w-6 md:h-6 text-blue-600 group-hover:scale-110 transition-transform" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-600 mb-1">{t.call}</p>
                            <p className="text-base md:text-lg font-bold text-blue-600">{contact.phone}</p>
                          </div>
                        </a>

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

                        {/* Chat Available */}
                        {contact.chat && (
                          <Badge className="bg-purple-100 text-purple-800 text-xs">
                            <MessageCircle className="w-3 h-3 mr-1" />
                            {t.chat} {t.available.toLowerCase()}
                          </Badge>
                        )}

                        <div className="pt-2 border-t">
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            {t.confidential}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* No Country Selected */}
        {!currentContacts && (
          <Card className="border-none shadow-xl">
            <CardContent className="p-8 md:p-12 text-center">
              <Globe className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-base md:text-lg text-gray-400">{t.selectCountry}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}