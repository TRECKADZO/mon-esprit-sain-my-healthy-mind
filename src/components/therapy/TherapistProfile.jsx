import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Star, 
  Video, 
  Phone, 
  MessageCircle, 
  MapPin, 
  Calendar,
  GraduationCap,
  Award,
  BookOpen,
  MessageSquare,
  Play
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    back: "Retour",
    bookAppointment: "Prendre rendez-vous",
    about: "À propos",
    education: "Formation",
    approaches: "Approches",
    testimonials: "Témoignages",
    video: "Vidéo",
    yearsExp: "ans d'expérience",
    languages: "Langues",
    specialties: "Spécialités",
    sessionTypes: "Types de consultation",
    price: "Tarif",
    perSession: "par session",
    certifications: "Certifications",
    noVideo: "Aucune vidéo disponible",
    watchIntro: "Regarder la présentation",
    rating: "Note moyenne"
  },
  en: {
    back: "Back",
    bookAppointment: "Book Appointment",
    about: "About",
    education: "Education",
    approaches: "Approaches",
    testimonials: "Testimonials",
    video: "Video",
    yearsExp: "years of experience",
    languages: "Languages",
    specialties: "Specialties",
    sessionTypes: "Session Types",
    price: "Price",
    perSession: "per session",
    certifications: "Certifications",
    noVideo: "No video available",
    watchIntro: "Watch Introduction",
    rating: "Average Rating"
  }
};

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const sessionLabels = {
  fr: {
    video: "Visio",
    phone: "Téléphone",
    chat: "Chat",
    in_person: "En personne"
  },
  en: {
    video: "Video",
    phone: "Phone",
    chat: "Chat",
    in_person: "In Person"
  }
};

export default function TherapistProfile({ therapist, onBack, onBook, language }) {
  const [activeTab, setActiveTab] = useState("about");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const bio = language === "fr" ? therapist.bio_fr : therapist.bio_en;
  const title = language === "fr" ? therapist.title_fr : therapist.title_en;

  const tabs = [
    { id: "about", label: t.about, icon: BookOpen },
    { id: "education", label: t.education, icon: GraduationCap },
    { id: "approaches", label: t.approaches, icon: Award },
    { id: "testimonials", label: t.testimonials, icon: MessageSquare },
    ...(therapist.video_url ? [{ id: "video", label: t.video, icon: Play }] : [])
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 pb-24 md:pb-8">
      {/* Header sticky natif */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-lg border-b border-gray-100 px-4 py-3 safe-top">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-700 font-medium active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t.back}</span>
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Profile Card - Mobile optimized */}
            <Card className="border-none shadow-lg overflow-hidden">
              <CardContent className="p-4 md:p-8">
                {/* Profile Header - Responsive */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-5">
                  {therapist.photo_url ? (
                    <img 
                      src={therapist.photo_url}
                      alt={therapist.full_name}
                      className="w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover shadow-lg flex-shrink-0"
                    />
                  ) : (
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center text-white text-3xl md:text-4xl font-bold shadow-lg flex-shrink-0">
                      {therapist.full_name.charAt(0)}
                    </div>
                  )}
                  
                  <div className="flex-1 text-center sm:text-left min-w-0">
                    <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-1 truncate">
                      {therapist.full_name}
                    </h1>
                    {title && <p className="text-sm md:text-lg text-gray-600 mb-2 truncate">{title}</p>}
                    <Badge className="mb-2 bg-indigo-100 text-indigo-800 text-xs md:text-sm px-3 py-1">
                      {therapist.profession_type}
                    </Badge>
                    
                    <div className="flex items-center justify-center sm:justify-start gap-3 text-xs md:text-sm text-gray-600 mt-2">
                      {therapist.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="font-semibold">{therapist.rating.toFixed(1)}</span>
                        </div>
                      )}
                      {therapist.years_experience && (
                        <div className="flex items-center gap-1">
                          <Award className="w-4 h-4 text-indigo-500" />
                          <span>{therapist.years_experience} {t.yearsExp}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tabs - Scrollable horizontal sur mobile */}
                <div className="overflow-x-auto -mx-4 px-4 pb-2 no-scrollbar">
                  <div className="flex gap-2 min-w-max">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all active:scale-95 ${
                            isActive
                              ? "bg-indigo-500 text-white shadow-md"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tab Content */}
                <div className="mt-4">
                  {activeTab === "about" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <p className="text-sm md:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                        {bio || "Information non disponible"}
                      </p>

                      {therapist.specialties && therapist.specialties.length > 0 && (
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-2">{t.specialties}</h3>
                          <div className="flex flex-wrap gap-1.5">
                            {therapist.specialties.map((specialty, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {therapist.languages && therapist.languages.length > 0 && (
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1">{t.languages}</h3>
                          <p className="text-sm text-gray-700">{therapist.languages.join(", ")}</p>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === "education" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                    >
                      {therapist.education && therapist.education.length > 0 ? (
                        therapist.education.map((edu, index) => (
                          <div
                            key={index}
                            className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl"
                          >
                            <div className="flex items-start gap-2.5">
                              <GraduationCap className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <div className="min-w-0">
                                <h4 className="font-semibold text-gray-900 text-sm">{edu.degree}</h4>
                                <p className="text-xs text-gray-700 truncate">{edu.institution}</p>
                                {edu.year && (
                                  <p className="text-xs text-gray-500 mt-0.5">{edu.year}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500">Information non disponible</p>
                      )}

                      {therapist.certifications && therapist.certifications.length > 0 && (
                        <div className="mt-4">
                          <h3 className="font-semibold text-gray-900 text-sm mb-2">{t.certifications}</h3>
                          <div className="space-y-1.5">
                            {therapist.certifications.map((cert, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <Award className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                                <span className="text-xs text-gray-700">{cert}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === "approaches" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {therapist.therapeutic_approaches && therapist.therapeutic_approaches.length > 0 ? (
                        <div className="grid grid-cols-1 gap-2">
                          {therapist.therapeutic_approaches.map((approach, index) => (
                            <div
                              key={index}
                              className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100"
                            >
                              <p className="text-sm text-gray-900 font-medium">{approach}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">Information non disponible</p>
                      )}
                    </motion.div>
                  )}

                  {activeTab === "testimonials" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                    >
                      {therapist.testimonials && therapist.testimonials.length > 0 ? (
                        therapist.testimonials.map((testimonial, index) => (
                          <div
                            key={index}
                            className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                                  {testimonial.client_initials}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-900 text-sm">{testimonial.client_initials}</p>
                                  {testimonial.date && (
                                    <p className="text-[10px] text-gray-500">
                                      {format(new Date(testimonial.date), "MMM yyyy", { locale })}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i}
                                    className={`w-3 h-3 ${
                                      i < testimonial.rating 
                                        ? 'text-yellow-500 fill-current' 
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">{testimonial.comment}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500">Aucun témoignage disponible</p>
                      )}
                    </motion.div>
                  )}

                  {activeTab === "video" && therapist.video_url && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="rounded-xl overflow-hidden shadow-lg">
                        <video 
                          controls 
                          className="w-full"
                          poster={therapist.photo_url}
                        >
                          <source src={therapist.video_url} type="video/mp4" />
                          {t.noVideo}
                        </video>
                      </div>
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Prix et booking */}
          <div className="lg:sticky lg:top-20">
            <Card className="border-none shadow-lg">
              <CardContent className="p-4 space-y-4">
                {/* Prix */}
                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl">
                  {therapist.session_prices && Object.keys(therapist.session_prices).length > 0 ? (
                    <>
                      <p className="text-3xl md:text-4xl font-bold text-gray-900">
                        {Math.min(...Object.values(therapist.session_prices).filter(p => p > 0)).toLocaleString('fr-FR')} FCFA
                      </p>
                      <p className="text-xs md:text-sm text-gray-600">{t.perSession}</p>
                    </>
                  ) : (
                    <p className="text-3xl md:text-4xl font-bold text-green-600">✨ Gratuit</p>
                  )}
                </div>

                {/* Types de session */}
                {therapist.session_types && therapist.session_types.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-2">{t.sessionTypes}</h3>
                    <div className="grid grid-cols-2 gap-1.5">
                      {therapist.session_types.map((type) => {
                        const Icon = sessionIcons[type];
                        return (
                          <div key={type} className="p-2.5 bg-gray-50 rounded-xl flex items-center gap-2">
                            <Icon className="w-4 h-4 text-indigo-500" />
                            <span className="text-xs text-gray-700">
                              {sessionLabels[language][type]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Desktop button */}
                <Button
                  onClick={onBook}
                  className="hidden md:flex w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-90 text-white py-5 text-base shadow-lg"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  {t.bookAppointment}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Fixed bottom button - Mobile only */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-white/95 backdrop-blur-lg border-t border-gray-100 md:hidden safe-bottom z-30">
        <Button
          onClick={onBook}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-4 text-base font-semibold shadow-lg active:scale-[0.98] transition-transform"
        >
          <Calendar className="w-5 h-5 mr-2" />
          {t.bookAppointment}
        </Button>
      </div>
    </div>
  );
}