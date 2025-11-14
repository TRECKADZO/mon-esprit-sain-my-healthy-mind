
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Brain, Stethoscope, Heart, Users, Sparkles } from "lucide-react";
import TherapistCard from "../components/therapy/TherapistCard";
import AppointmentBooking from "../components/therapy/AppointmentBooking";
import MyAppointments from "../components/therapy/MyAppointments";
import SmartMatching from "../components/therapy/SmartMatching";
import TherapistAvailability from "../components/therapy/TherapistAvailability";
import TherapistProfile from "../components/therapy/TherapistProfile";
import CountrySelector from "../components/onboarding/CountrySelector";
import { fr, enUS } from "date-fns/locale";
import { PageTransition, ScaleIn, ListItemTransition } from "../components/ui/page-transition";
import { SkeletonCard } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

const professionIcons = {
  "Psychologue": Brain,
  "Psychiatre": Stethoscope,
  "Thérapeute": Heart,
  "Conseiller": Users
};

const translations = {
  fr: {
    title: "Consultations avec des professionnels",
    subtitle: "Prenez rendez-vous avec des psychologues et thérapeutes qualifiés",
    aiRecommendations: "Recommandations IA",
    browse: "Parcourir",
    myAppointments: "Mes rendez-vous",
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "En personne"
    },
    filterBy: "Filtrer par",
    professionType: "Type de professionnel",
    allProfessions: "Tous les professionnels",
    specialty: "Spécialité",
    allSpecialties: "Toutes les spécialités",
    sessionType: "Type de session",
    allTypes: "Tous les types",
    noTherapists: "Aucun spécialiste disponible",
    available: "Disponible",
    yearsExp: "ans d'expérience",
    professionals: "professionnels disponibles",
    quickBooking: "Réservation rapide"
  },
  en: {
    title: "Consultations with Professionals",
    subtitle: "Book appointments with qualified psychologists and therapists",
    aiRecommendations: "AI Recommendations",
    browse: "Browse",
    myAppointments: "My Appointments",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In Person"
    },
    filterBy: "Filter by",
    professionType: "Professional Type",
    allProfessions: "All Professionals",
    specialty: "Specialty",
    allSpecialties: "All Specialties",
    sessionType: "Session Type",
    allTypes: "All Types",
    noTherapists: "No specialists available",
    available: "Available",
    yearsExp: "years of experience",
    professionals: "professionals available",
    quickBooking: "Quick Booking"
  }
};

export default function Therapy() {
  const [language, setLanguage] = useState("fr");
  const [selectedTherapist, setSelectedTherapist] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showCountrySelector, setShowCountrySelector] = useState(false);
  const [filters, setFilters] = useState({
    profession: "all",
    specialty: "all",
    sessionType: "all"
  });
  const [preselectedDate, setPreselectedDate] = useState(null);
  const [preselectedTime, setPreselectedTime] = useState(null);
  const [user, setUser] = useState(null);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: therapists, refetch: refetchTherapists, isLoading: loadingTherapists } = useQuery({
    queryKey: ['therapists'],
    queryFn: () => base44.entities.Therapist.list(),
    initialData: [],
  });

  const { data: sessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.TherapySession.list('-session_date'),
    initialData: [],
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        
        // Show country selector if user hasn't selected a country
        if (!currentUser.country) {
          setShowCountrySelector(true);
        }
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const allSpecialties = [...new Set(therapists.flatMap(th => th.specialties || []))];
  
  const filteredTherapists = therapists.filter(therapist => {
    if (!therapist.is_available) return false;
    
    // Filter by user's country
    if (user?.country && therapist.country !== user.country) return false;
    
    if (filters.profession !== "all" && therapist.profession_type !== filters.profession) return false;
    if (filters.specialty !== "all" && !therapist.specialties?.includes(filters.specialty)) return false;
    if (filters.sessionType !== "all" && !therapist.session_types?.includes(filters.sessionType)) return false;
    return true;
  });

  const professionCounts = {
    "Psychologue": therapists.filter(t => t.profession_type === "Psychologue" && t.is_available).length,
    "Psychiatre": therapists.filter(t => t.profession_type === "Psychiatre" && t.is_available).length,
    "Thérapeute": therapists.filter(t => t.profession_type === "Thérapeute" && t.is_available).length,
    "Conseiller": therapists.filter(t => t.profession_type === "Conseiller" && t.is_available).length
  };

  const handleQuickBooking = (therapist, date, time) => {
    setPreselectedDate(date);
    setPreselectedTime(time);
    setSelectedTherapist(therapist);
  };

  if (showCountrySelector) {
    return (
      <CountrySelector
        open={showCountrySelector}
        onComplete={() => {
          setShowCountrySelector(false);
          window.location.reload();
        }}
        language={language}
      />
    );
  }

  // Handle TherapistProfile and AppointmentBooking based on selectedTherapist and showProfile
  if (selectedTherapist) {
    if (showProfile) {
      return (
        <TherapistProfile
          therapist={selectedTherapist}
          onBack={() => {
            setSelectedTherapist(null);
            setShowProfile(false);
          }}
          onBook={() => {
            setShowProfile(false); // Hide profile, proceed to booking
          }}
          language={language}
        />
      );
    } else {
      return (
        <AppointmentBooking
          therapist={selectedTherapist}
          onBack={() => {
            setSelectedTherapist(null);
            setPreselectedDate(null);
            setPreselectedTime(null);
          }}
          language={language}
          preselectedDate={preselectedDate}
          preselectedTime={preselectedTime}
        />
      );
    }
  }

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={refetchTherapists}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                  {t.title}
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {loadingTherapists ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                Object.entries(professionCounts).map(([profession, count], index) => {
                  const Icon = professionIcons[profession];
                  return (
                    <ScaleIn key={profession} delay={index * 0.1}>
                      <Card 
                        className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer card-pressable overflow-hidden"
                        onClick={() => setFilters(prev => ({ ...prev, profession }))}
                      >
                        <CardContent className="p-4 md:p-6 text-center">
                          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <Icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                          </div>
                          <p className="font-bold text-xl md:text-2xl text-gray-900 mb-1">{count}</p>
                          <p className="text-xs md:text-sm text-gray-600">{profession}s</p>
                        </CardContent>
                      </Card>
                    </ScaleIn>
                  );
                })
              )}
            </div>

            <Tabs defaultValue="ai" className="space-y-6">
              <TabsList className="grid w-full max-w-2xl grid-cols-3 bg-white shadow-lg rounded-xl">
                <TabsTrigger 
                  value="ai"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t.aiRecommendations}
                </TabsTrigger>
                <TabsTrigger 
                  value="browse"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white rounded-lg"
                >
                  {t.browse}
                </TabsTrigger>
                <TabsTrigger 
                  value="appointments"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white rounded-lg"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  {t.myAppointments}
                </TabsTrigger>
              </TabsList>

              {/* AI Recommendations Tab */}
              <TabsContent value="ai">
                <SmartMatching
                  language={language}
                  user={user}
                  onSelectTherapist={(therapist) => {
                    setSelectedTherapist(therapist);
                    setShowProfile(true);
                  }}
                />
              </TabsContent>

              {/* Browse Tab */}
              <TabsContent value="browse" className="space-y-6">
                <ScaleIn>
                  <Card className="border-none shadow-xl overflow-hidden">
                    <CardHeader>
                      <CardTitle className="text-lg">{t.filterBy}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">{t.professionType}</label>
                          <select
                            value={filters.profession}
                            onChange={(e) => setFilters(prev => ({ ...prev, profession: e.target.value }))}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="all">{t.allProfessions}</option>
                            <option value="Psychologue">Psychologue</option>
                            <option value="Psychiatre">Psychiatre</option>
                            <option value="Thérapeute">Thérapeute</option>
                            <option value="Conseiller">Conseiller</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">{t.specialty}</label>
                          <select
                            value={filters.specialty}
                            onChange={(e) => setFilters(prev => ({ ...prev, specialty: e.target.value }))}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="all">{t.allSpecialties}</option>
                            {allSpecialties.map(specialty => (
                              <option key={specialty} value={specialty}>{specialty}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">{t.sessionType}</label>
                          <select
                            value={filters.sessionType}
                            onChange={(e) => setFilters(prev => ({ ...prev, sessionType: e.target.value }))}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="all">{t.allTypes}</option>
                            <option value="video">{t.sessionTypes.video}</option>
                            <option value="phone">{t.sessionTypes.phone}</option>
                            <option value="chat">{t.sessionTypes.chat}</option>
                            <option value="in_person">{t.sessionTypes.in_person}</option>
                          </select>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mt-4">
                        {filteredTherapists.length} {t.professionals}
                      </p>
                    </CardContent>
                  </Card>
                </ScaleIn>

                {loadingTherapists ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {filteredTherapists.length > 0 ? (
                      filteredTherapists.map((therapist, index) => (
                        <ListItemTransition key={therapist.id} index={index}>
                          <div className="space-y-4">
                            <TherapistCard
                              therapist={therapist}
                              onSelect={() => setSelectedTherapist(therapist)}
                              onViewProfile={() => {
                                setSelectedTherapist(therapist);
                                setShowProfile(true);
                              }}
                              language={language}
                            />
                            <TherapistAvailability
                              therapist={therapist}
                              onSelectSlot={(date, time) => handleQuickBooking(therapist, date, time)}
                              language={language}
                              locale={locale}
                            />
                          </div>
                        </ListItemTransition>
                      ))
                    ) : (
                      <ScaleIn>
                        <div className="col-span-full text-center py-12 empty-state">
                          <p className="text-gray-400 text-lg">{t.noTherapists}</p>
                        </div>
                      </ScaleIn>
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Appointments Tab */}
              <TabsContent value="appointments">
                <MyAppointments sessions={sessions} language={language} />
              </TabsContent>
            </Tabs>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}
