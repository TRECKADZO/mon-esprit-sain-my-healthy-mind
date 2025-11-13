import React from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Video, Phone, MessageCircle, MapPin, Calendar, Brain, Stethoscope, Heart, Users } from "lucide-react";
import { motion } from "framer-motion";

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const professionIcons = {
  "Psychologue": Brain,
  "Psychiatre": Stethoscope,
  "Thérapeute": Heart,
  "Conseiller": Users
};

const professionColors = {
  "Psychologue": "from-blue-400 to-blue-500",
  "Psychiatre": "from-purple-400 to-purple-500",
  "Thérapeute": "from-pink-400 to-pink-500",
  "Conseiller": "from-green-400 to-green-500"
};

const translations = {
  fr: {
    bookAppointment: "Prendre RDV",
    viewProfile: "Voir le profil",
    yearsExp: "ans d'expérience",
    languages: "Langues",
    from: "À partir de",
    testimonials: "témoignages",
    fcfa: "FCFA",
    session: "/séance"
  },
  en: {
    bookAppointment: "Book Appointment",
    viewProfile: "View Profile",
    yearsExp: "years experience",
    languages: "Languages",
    from: "From",
    testimonials: "testimonials",
    fcfa: "FCFA",
    session: "/session"
  }
};

export default function TherapistCard({ therapist, onSelect, onViewProfile, language }) {
  const t = translations[language];
  const bio = language === "fr" ? therapist.bio_fr : therapist.bio_en;
  const title = language === "fr" ? therapist.title_fr : therapist.title_en;
  const ProfessionIcon = professionIcons[therapist.profession_type] || Brain;
  const professionColor = professionColors[therapist.profession_type] || "from-blue-400 to-indigo-500";

  // Get the lowest price from session_prices or fall back to price_per_session
  const getLowestPrice = () => {
    if (therapist.session_prices) {
      const prices = Object.values(therapist.session_prices).filter(p => p > 0);
      if (prices.length > 0) {
        return Math.min(...prices);
      }
    }
    return therapist.price_per_session || null;
  };

  const lowestPrice = getLowestPrice();

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow h-full flex flex-col">
        <CardContent className="p-6 flex-1">
          <div className="flex items-start gap-4 mb-4">
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${professionColor} flex items-center justify-center text-white flex-shrink-0 shadow-lg`}>
              {therapist.photo_url ? (
                <img 
                  src={therapist.photo_url} 
                  alt={therapist.full_name}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                <ProfessionIcon className="w-10 h-10" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">
                {therapist.full_name}
              </h3>
              <Badge variant="secondary" className="mb-2 bg-indigo-100 text-indigo-800">
                {therapist.profession_type}
              </Badge>
              <p className="text-sm text-gray-600 mb-2">{title}</p>
              <div className="flex items-center gap-3">
                {therapist.rating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-semibold text-gray-900">{therapist.rating.toFixed(1)}</span>
                  </div>
                )}
                {therapist.testimonials && therapist.testimonials.length > 0 && (
                  <span className="text-xs text-gray-500">
                    ({therapist.testimonials.length} {t.testimonials})
                  </span>
                )}
              </div>
            </div>
          </div>

          {therapist.specialties && therapist.specialties.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {therapist.specialties.slice(0, 3).map((specialty, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {specialty}
                </Badge>
              ))}
              {therapist.specialties.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{therapist.specialties.length - 3}
                </Badge>
              )}
            </div>
          )}

          {bio && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
              {bio}
            </p>
          )}

          <div className="space-y-2">
            {therapist.years_experience && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{therapist.years_experience} {t.yearsExp}</span>
              </div>
            )}

            {therapist.languages && therapist.languages.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="font-semibold">{t.languages}:</span>
                <span>{therapist.languages.join(", ")}</span>
              </div>
            )}

            {therapist.session_types && therapist.session_types.length > 0 && (
              <div className="flex gap-2 mt-3">
                {therapist.session_types.map((type) => {
                  const Icon = sessionIcons[type];
                  return Icon ? (
                    <div key={type} className="p-2 bg-gray-100 rounded-lg" title={type}>
                      <Icon className="w-4 h-4 text-gray-600" />
                    </div>
                  ) : null;
                })}
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-6 pt-0">
          <div className="w-full space-y-3">
            {lowestPrice && lowestPrice > 0 && (
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                <span className="text-sm font-medium text-gray-700">{t.from}</span>
                <div className="text-right">
                  <span className="text-2xl font-bold text-gray-900">{lowestPrice.toLocaleString()}</span>
                  <span className="text-sm text-gray-600 ml-1">{t.fcfa}</span>
                  <p className="text-xs text-gray-500">{t.session}</p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={onViewProfile}
                variant="outline"
                className="w-full"
              >
                {t.viewProfile}
              </Button>
              <Button
                onClick={onSelect}
                className={`w-full bg-gradient-to-r ${professionColor} hover:opacity-90 text-white shadow-lg`}
              >
                <Calendar className="w-4 h-4 mr-2" />
                {t.bookAppointment}
              </Button>
            </div>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}