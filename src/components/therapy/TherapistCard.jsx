import React from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Video, Phone, MessageCircle, MapPin, Calendar } from "lucide-react";
import { motion } from "framer-motion";

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const translations = {
  fr: {
    bookAppointment: "Prendre RDV",
    yearsExp: "ans d'expérience",
    languages: "Langues",
    from: "À partir de"
  },
  en: {
    bookAppointment: "Book Appointment",
    yearsExp: "years experience",
    languages: "Languages",
    from: "From"
  }
};

export default function TherapistCard({ therapist, onSelect, language }) {
  const t = translations[language];
  const bio = language === "fr" ? therapist.bio_fr : therapist.bio_en;
  const title = language === "fr" ? therapist.title_fr : therapist.title_en;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow h-full flex flex-col">
        <CardContent className="p-6 flex-1">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {therapist.photo_url ? (
                <img 
                  src={therapist.photo_url} 
                  alt={therapist.full_name}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                therapist.full_name.charAt(0)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">
                {therapist.full_name}
              </h3>
              <p className="text-sm text-gray-600 mb-2">{title}</p>
              {therapist.rating && (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-semibold text-gray-900">{therapist.rating.toFixed(1)}</span>
                </div>
              )}
            </div>
          </div>

          {therapist.specialties && therapist.specialties.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {therapist.specialties.slice(0, 3).map((specialty, index) => (
                <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800">
                  {specialty}
                </Badge>
              ))}
            </div>
          )}

          {bio && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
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
            {therapist.price_per_session && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{t.from}</span>
                <span className="text-2xl font-bold text-gray-900">${therapist.price_per_session}</span>
              </div>
            )}
            <Button
              onClick={onSelect}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-90 text-white"
              size="lg"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t.bookAppointment}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}