import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User as UserIcon,
  MapPin,
  Star,
  Video,
  Phone,
  MessageCircle,
  Calendar,
  Award,
  Briefcase,
  CheckCircle,
  Globe,
  DollarSign,
  Shield,
  Clock,
  Users,
  ArrowLeft
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ReviewSection from "@/components/therapist/ReviewSection";

const translations = {
  fr: {
    about: "À propos",
    reviews: "Avis",
    availability: "Disponibilités",
    contact: "Contacter",
    book: "Réserver",
    yearsExp: "ans d'expérience",
    patients: "patients suivis",
    responseTime: "Temps de réponse",
    languages: "Langues",
    specialties: "Spécialités",
    approaches: "Approches",
    education: "Formation",
    certifications: "Certifications",
    pricing: "Tarifs",
    insurance: "Assurances acceptées",
    verified: "Vérifié",
    available: "Disponible",
    notFound: "Profil introuvable",
    notFoundDesc: "Ce profil de spécialiste n'est plus disponible.",
    backToDirectory: "Retour aux spécialistes",
    loading: "Chargement du profil...",
    sessionType: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "En personne"
    }
  },
  en: {
    about: "About",
    reviews: "Reviews",
    availability: "Availability",
    contact: "Contact",
    book: "Book",
    yearsExp: "years experience",
    patients: "patients treated",
    responseTime: "Response time",
    languages: "Languages",
    specialties: "Specialties",
    approaches: "Approaches",
    education: "Education",
    certifications: "Certifications",
    pricing: "Pricing",
    insurance: "Accepted Insurance",
    verified: "Verified",
    available: "Available",
    notFound: "Profile not found",
    notFoundDesc: "This specialist profile is no longer available.",
    backToDirectory: "Back to specialists",
    loading: "Loading profile...",
    sessionType: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In Person"
    }
  }
};

export default function TherapistProfile() {
  const [language, setLanguage] = useState("fr");
  const therapistId = new URLSearchParams(window.location.search).get('id');
  const t = translations[language];

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  // Le profil est lu depuis la même source que l'annuaire : un spécialiste
  // affiché dans la liste s'ouvre donc toujours ici.
  const { data: therapist, isLoading } = useQuery({
    queryKey: ['therapist', therapistId],
    queryFn: async () => {
      const response = await base44.functions.invoke('getActiveSpecialists', {});
      const items = response.data?.items || [];
      return items.find(item => item.id === therapistId) || null;
    },
    enabled: !!therapistId,
  });

  useEffect(() => {
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  if (!therapistId || (!isLoading && !therapist)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-xl">
          <CardContent className="p-8 text-center">
            <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">{t.notFound}</h1>
            <p className="text-gray-600 mb-6">{t.notFoundDesc}</p>
            <Link to="/Therapy">
              <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-500">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.backToDirectory}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!therapist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <p className="text-gray-600">{t.loading}</p>
      </div>
    );
  }

  const bio = language === 'fr' ? therapist.bio_fr : therapist.bio_en;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 pb-24">
      <div className="max-w-5xl mx-auto">
        {/* Header Card */}
        <Card className="mb-6 border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {therapist.photo_url ? (
                <img
                  src={therapist.photo_url}
                  alt={therapist.full_name}
                  className="w-32 h-32 rounded-2xl object-cover mx-auto md:mx-0"
                />
              ) : (
                <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto md:mx-0">
                  <UserIcon className="w-16 h-16 text-white" />
                </div>
              )}

              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{therapist.full_name}</h1>
                  {therapist.is_verified && (
                    <Badge className="bg-blue-500">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      {t.verified}
                    </Badge>
                  )}
                </div>
                <p className="text-xl text-gray-600 mb-3">{therapist.profession_type}</p>
                
                <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{therapist.city}, {therapist.country}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-bold">{therapist.rating ? Number(therapist.rating).toFixed(1) : "N/A"}</span>
                    <span className="text-sm text-gray-500">({therapist.total_reviews || 0})</span>
                  </div>
                  {therapist.is_available && (
                    <Badge className="bg-green-500">{t.available}</Badge>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-gray-50 rounded-xl">
                    <Briefcase className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{therapist.years_experience || 0}</p>
                    <p className="text-xs text-gray-600">{t.yearsExp}</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-xl">
                    <Users className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{therapist.total_patients || 0}+</p>
                    <p className="text-xs text-gray-600">{t.patients}</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-xl">
                    <Clock className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{therapist.response_time || "24h"}</p>
                    <p className="text-xs text-gray-600">{t.responseTime}</p>
                  </div>
                </div>

                <div className="flex gap-3 justify-center md:justify-start">
                  <Link to={createPageUrl('BookAppointment') + '?therapist=' + therapist.id}>
                    <Button className="bg-gradient-to-r from-blue-500 to-purple-500">
                      <Calendar className="w-4 h-4 mr-2" />
                      {t.book}
                    </Button>
                  </Link>
                  <Button variant="outline">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {t.contact}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="about">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="about">{t.about}</TabsTrigger>
            <TabsTrigger value="reviews">{t.reviews}</TabsTrigger>
            <TabsTrigger value="availability">{t.availability}</TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="space-y-4">
            {/* Bio */}
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{bio}</p>
              </CardContent>
            </Card>

            {/* Specialties */}
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-600" />
                  {t.specialties}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {therapist.specialties?.map(spec => (
                    <Badge key={spec} variant="secondary">{spec}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Approaches */}
            {therapist.therapeutic_approaches?.length > 0 && (
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-600" />
                    {t.approaches}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {therapist.therapeutic_approaches.map(approach => (
                      <li key={approach} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>{approach}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Languages */}
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-green-600" />
                  {t.languages}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {therapist.languages?.map(lang => (
                    <Badge key={lang}>{lang}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  {t.pricing}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(therapist.session_prices || {}).map(([type, price]) => {
                    if (!price) return null;
                    const Icon = type === 'video' ? Video : type === 'phone' ? Phone : MessageCircle;
                    return (
                      <div key={type} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <Icon className="w-5 h-5 text-blue-600" />
                          <span className="font-medium">{t.sessionType[type]}</span>
                        </div>
                        <span className="text-lg font-bold text-green-600">{price.toLocaleString()} FCFA</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Insurance */}
            {therapist.accepts_insurance && (
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-600" />
                    {t.insurance}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {therapist.insurance_providers?.map(ins => (
                      <Badge key={ins} variant="outline">{ins}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="reviews">
            <ReviewSection therapistId={therapist.id} therapistEmail={therapist.user_email} language={language} />
          </TabsContent>

          <TabsContent value="availability">
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <p className="text-gray-600">Calendrier de disponibilités à venir...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}