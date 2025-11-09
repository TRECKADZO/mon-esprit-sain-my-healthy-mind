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
  const [videoPlaying, setVideoPlaying] = useState(false);
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const bio = language === "fr" ? therapist.bio_fr : therapist.bio_en;
  const title = language === "fr" ? therapist.title_fr : therapist.title_en;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.back}
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-xl">
              <CardContent className="p-8">
                <div className="flex items-start gap-6 mb-6">
                  {therapist.photo_url ? (
                    <img 
                      src={therapist.photo_url}
                      alt={therapist.full_name}
                      className="w-32 h-32 rounded-2xl object-cover shadow-lg"
                    />
                  ) : (
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                      {therapist.full_name.charAt(0)}
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {therapist.full_name}
                    </h1>
                    <p className="text-lg text-gray-600 mb-3">{title}</p>
                    <Badge className="mb-3 bg-indigo-100 text-indigo-800 text-base px-4 py-1">
                      {therapist.profession_type}
                    </Badge>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      {therapist.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="font-semibold">{therapist.rating.toFixed(1)}</span>
                        </div>
                      )}
                      {therapist.years_experience && (
                        <div className="flex items-center gap-1">
                          <Award className="w-4 h-4" />
                          <span>{therapist.years_experience} {t.yearsExp}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <Tabs defaultValue="about" className="w-full">
                  <TabsList className="grid w-full grid-cols-4 lg:grid-cols-5">
                    <TabsTrigger value="about">
                      <BookOpen className="w-4 h-4 mr-2" />
                      {t.about}
                    </TabsTrigger>
                    <TabsTrigger value="education">
                      <GraduationCap className="w-4 h-4 mr-2" />
                      {t.education}
                    </TabsTrigger>
                    <TabsTrigger value="approaches">
                      <Award className="w-4 h-4 mr-2" />
                      {t.approaches}
                    </TabsTrigger>
                    <TabsTrigger value="testimonials">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      {t.testimonials}
                    </TabsTrigger>
                    {therapist.video_url && (
                      <TabsTrigger value="video">
                        <Play className="w-4 h-4 mr-2" />
                        {t.video}
                      </TabsTrigger>
                    )}
                  </TabsList>

                  <TabsContent value="about" className="mt-6">
                    <div className="prose prose-gray max-w-none">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {bio || "Information non disponible"}
                      </p>
                    </div>

                    {therapist.specialties && therapist.specialties.length > 0 && (
                      <div className="mt-6">
                        <h3 className="font-semibold text-gray-900 mb-3">{t.specialties}</h3>
                        <div className="flex flex-wrap gap-2">
                          {therapist.specialties.map((specialty, index) => (
                            <Badge key={index} variant="outline" className="text-sm">
                              {specialty}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {therapist.languages && therapist.languages.length > 0 && (
                      <div className="mt-4">
                        <h3 className="font-semibold text-gray-900 mb-2">{t.languages}</h3>
                        <p className="text-gray-700">{therapist.languages.join(", ")}</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="education" className="mt-6">
                    {therapist.education && therapist.education.length > 0 ? (
                      <div className="space-y-4">
                        {therapist.education.map((edu, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl"
                          >
                            <div className="flex items-start gap-3">
                              <GraduationCap className="w-5 h-5 text-blue-600 mt-1" />
                              <div>
                                <h4 className="font-semibold text-gray-900">{edu.degree}</h4>
                                <p className="text-gray-700">{edu.institution}</p>
                                {edu.year && (
                                  <p className="text-sm text-gray-500 mt-1">{edu.year}</p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">Information non disponible</p>
                    )}

                    {therapist.certifications && therapist.certifications.length > 0 && (
                      <div className="mt-6">
                        <h3 className="font-semibold text-gray-900 mb-3">{t.certifications}</h3>
                        <div className="space-y-2">
                          {therapist.certifications.map((cert, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <Award className="w-4 h-4 text-indigo-600" />
                              <span className="text-gray-700">{cert}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="approaches" className="mt-6">
                    {therapist.therapeutic_approaches && therapist.therapeutic_approaches.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {therapist.therapeutic_approaches.map((approach, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100"
                          >
                            <p className="text-gray-900 font-medium">{approach}</p>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">Information non disponible</p>
                    )}
                  </TabsContent>

                  <TabsContent value="testimonials" className="mt-6">
                    {therapist.testimonials && therapist.testimonials.length > 0 ? (
                      <div className="space-y-4">
                        {therapist.testimonials.map((testimonial, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                                  {testimonial.client_initials}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-900">{testimonial.client_initials}</p>
                                  {testimonial.date && (
                                    <p className="text-xs text-gray-500">
                                      {format(new Date(testimonial.date), "MMM yyyy", { locale })}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < testimonial.rating 
                                        ? 'text-yellow-500 fill-current' 
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{testimonial.comment}</p>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">Aucun témoignage disponible</p>
                    )}
                  </TabsContent>

                  {therapist.video_url && (
                    <TabsContent value="video" className="mt-6">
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
                    </TabsContent>
                  )}
                </Tabs>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="border-none shadow-xl sticky top-8">
              <CardHeader>
                <CardTitle>{t.price}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl">
                  <p className="text-4xl font-bold text-gray-900 mb-1">
                    ${therapist.price_per_session}
                  </p>
                  <p className="text-sm text-gray-600">{t.perSession}</p>
                </div>

                {therapist.session_types && therapist.session_types.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">{t.sessionTypes}</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {therapist.session_types.map((type) => {
                        const Icon = sessionIcons[type];
                        return (
                          <div key={type} className="p-3 bg-gray-50 rounded-lg flex items-center gap-2">
                            <Icon className="w-4 h-4 text-gray-600" />
                            <span className="text-sm text-gray-700">
                              {sessionLabels[language][type]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <Button
                  onClick={onBook}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-90 text-white py-6 text-lg shadow-lg"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  {t.bookAppointment}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}