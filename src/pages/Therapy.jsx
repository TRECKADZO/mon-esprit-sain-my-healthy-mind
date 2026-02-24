import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar, Brain, Stethoscope, Heart, Users, Sparkles, Search, X, Globe, Languages } from "lucide-react";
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
    country: "Pays",
    allCountries: "Tous les pays",
    language: "Langue",
    allLanguages: "Toutes les langues",
    searchPlaceholder: "Rechercher par nom...",
    clearFilters: "Effacer les filtres",
    noTherapists: "Aucun spécialiste disponible",
    available: "Disponible",
    yearsExp: "ans d'expérience",
    professionals: "professionnels disponibles",
    quickBooking: "Réservation rapide",
    sortBy: "Trier par",
    relevance: "Pertinence",
    availability: "Disponibilité",
    experience: "Expérience",
    price: "Prix"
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
    country: "Country",
    allCountries: "All Countries",
    language: "Language",
    allLanguages: "All Languages",
    searchPlaceholder: "Search by name...",
    clearFilters: "Clear filters",
    noTherapists: "No specialists available",
    available: "Available",
    yearsExp: "years of experience",
    professionals: "professionals available",
    quickBooking: "Quick Booking",
    sortBy: "Sort by",
    relevance: "Relevance",
    availability: "Availability",
    experience: "Experience",
    price: "Price"
  }
};

const countries = {
  CI: { name_fr: "Côte d'Ivoire", name_en: "Ivory Coast", flag: "🇨🇮" },
  BJ: { name_fr: "Bénin", name_en: "Benin", flag: "🇧🇯" },
  BF: { name_fr: "Burkina Faso", name_en: "Burkina Faso", flag: "🇧🇫" },
  GN: { name_fr: "Guinée", name_en: "Guinea", flag: "🇬🇳" },
  ML: { name_fr: "Mali", name_en: "Mali", flag: "🇲🇱" },
  NE: { name_fr: "Niger", name_en: "Niger", flag: "🇳🇪" },
  SN: { name_fr: "Sénégal", name_en: "Senegal", flag: "🇸🇳" },
  TG: { name_fr: "Togo", name_en: "Togo", flag: "🇹🇬" },
  CM: { name_fr: "Cameroun", name_en: "Cameroon", flag: "🇨🇲" },
  GA: { name_fr: "Gabon", name_en: "Gabon", flag: "🇬🇦" },
  CG: { name_fr: "Congo-Brazzaville", name_en: "Congo-Brazzaville", flag: "🇨🇬" },
  CD: { name_fr: "RD Congo", name_en: "DR Congo", flag: "🇨🇩" },
  FR: { name_fr: "France", name_en: "France", flag: "🇫🇷" },
  CA: { name_fr: "Canada", name_en: "Canada", flag: "🇨🇦" }
};

export default function Therapy() {
  const [language, setLanguage] = useState("fr");
  const [selectedTherapist, setSelectedTherapist] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showCountrySelector, setShowCountrySelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [filters, setFilters] = useState({
    profession: "all",
    specialty: "all",
    sessionType: "all",
    country: "all",
    language: "all"
  });
  const [preselectedDate, setPreselectedDate] = useState(null);
  const [preselectedTime, setPreselectedTime] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: therapists, refetch: refetchTherapists, isLoading: loadingTherapists, error: therapistsError } = useQuery({
    queryKey: ['therapists'],
    queryFn: async () => {
      try {
        return await base44.entities.Therapist.list();
      } catch (err) {
        console.error("Error loading therapists:", err);
        setError(err.message);
        return [];
      }
    },
    initialData: [],
  });

  const { data: sessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.TherapySession.list('-session_date'),
    initialData: [],
  });

  const { data: availabilities } = useQuery({
    queryKey: ['availabilities'],
    queryFn: () => base44.entities.SpecialistAvailability.list(),
    initialData: [],
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        
        if (!currentUser.country) {
          setShowCountrySelector(true);
        }
      } catch (error) {
        console.error("Error loading user:", error);
        setError("Erreur de chargement. Veuillez vous reconnecter.");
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

  const allSpecialties = useMemo(() => 
    [...new Set(therapists.flatMap(th => th.specialties || []))],
    [therapists]
  );

  const allLanguages = useMemo(() => 
    [...new Set(therapists.flatMap(th => th.languages || []))],
    [therapists]
  );

  const allCountriesInList = useMemo(() => 
    [...new Set(therapists.map(th => th.country).filter(Boolean))],
    [therapists]
  );

  const filteredAndSortedTherapists = useMemo(() => {
    let filtered = therapists.filter(therapist => {
      if (!therapist.is_available) return false;
      
      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = therapist.full_name?.toLowerCase().includes(query);
        const matchesSpecialty = therapist.specialties?.some(s => s.toLowerCase().includes(query));
        if (!matchesName && !matchesSpecialty) return false;
      }

      // Filters
      if (filters.profession !== "all" && therapist.profession_type !== filters.profession) return false;
      if (filters.specialty !== "all" && !therapist.specialties?.includes(filters.specialty)) return false;
      if (filters.sessionType !== "all" && !therapist.session_types?.includes(filters.sessionType)) return false;
      if (filters.country !== "all" && therapist.country !== filters.country) return false;
      if (filters.language !== "all" && !therapist.languages?.includes(filters.language)) return false;

      return true;
    });

    // Calculate relevance score for each therapist
    filtered = filtered.map(therapist => {
      let score = 0;
      
      // Match with user's country
      if (user?.country && therapist.country === user.country) score += 10;
      
      // Has availability slots
      const hasAvailability = availabilities.some(a => 
        a.specialist_email === therapist.created_by && a.is_active
      );
      if (hasAvailability) score += 5;
      
      // Years of experience
      if (therapist.years_experience) score += therapist.years_experience * 0.5;
      
      // Rating
      if (therapist.rating) score += therapist.rating;

      return { ...therapist, relevanceScore: score };
    });

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === "relevance") {
        return b.relevanceScore - a.relevanceScore;
      } else if (sortBy === "availability") {
        const aHasAvail = availabilities.some(av => 
          av.specialist_email === a.created_by && av.is_active
        );
        const bHasAvail = availabilities.some(av => 
          av.specialist_email === b.created_by && av.is_active
        );
        return bHasAvail - aHasAvail;
      } else if (sortBy === "experience") {
        return (b.years_experience || 0) - (a.years_experience || 0);
      } else if (sortBy === "price") {
        return (a.price_per_session || 0) - (b.price_per_session || 0);
      }
      return 0;
    });

    return filtered;
  }, [therapists, searchQuery, filters, sortBy, user, availabilities]);

  const professionCounts = useMemo(() => ({
    "Psychologue": therapists.filter(t => t.profession_type === "Psychologue" && t.is_available).length,
    "Psychiatre": therapists.filter(t => t.profession_type === "Psychiatre" && t.is_available).length,
    "Thérapeute": therapists.filter(t => t.profession_type === "Thérapeute" && t.is_available).length,
    "Conseiller": therapists.filter(t => t.profession_type === "Conseiller" && t.is_available).length
  }), [therapists]);

  const handleQuickBooking = (therapist, date, time) => {
    setPreselectedDate(date);
    setPreselectedTime(time);
    setSelectedTherapist(therapist);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setFilters({
      profession: "all",
      specialty: "all",
      sessionType: "all",
      country: "all",
      language: "all"
    });
    setSortBy("relevance");
  };

  const hasActiveFilters = searchQuery || 
    filters.profession !== "all" || 
    filters.specialty !== "all" || 
    filters.sessionType !== "all" || 
    filters.country !== "all" || 
    filters.language !== "all";

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {language === 'fr' ? 'Erreur de chargement' : 'Loading Error'}
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button 
              onClick={() => window.location.reload()}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
            >
              {language === 'fr' ? 'Réessayer' : 'Retry'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
            setShowProfile(false);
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

              <TabsContent value="browse" className="space-y-6">
                <ScaleIn>
                  <Card className="border-none shadow-xl overflow-hidden">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center justify-between">
                        <span>{t.filterBy}</span>
                        {hasActiveFilters && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            className="text-sm"
                          >
                            <X className="w-4 h-4 mr-1" />
                            {t.clearFilters}
                          </Button>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Search Bar */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          type="text"
                          placeholder={t.searchPlaceholder}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 pr-10"
                        />
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Filters Grid */}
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

                      {/* Additional Filters */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-1">
                            <Globe className="w-4 h-4" />
                            {t.country}
                          </label>
                          <select
                            value={filters.country}
                            onChange={(e) => setFilters(prev => ({ ...prev, country: e.target.value }))}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="all">{t.allCountries}</option>
                            {allCountriesInList.map(code => (
                              <option key={code} value={code}>
                                {countries[code]?.flag} {language === "fr" ? countries[code]?.name_fr : countries[code]?.name_en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-1">
                            <Languages className="w-4 h-4" />
                            {t.language}
                          </label>
                          <select
                            value={filters.language}
                            onChange={(e) => setFilters(prev => ({ ...prev, language: e.target.value }))}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="all">{t.allLanguages}</option>
                            {allLanguages.map(lang => (
                              <option key={lang} value={lang}>{lang}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">{t.sortBy}</label>
                          <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="relevance">{t.relevance}</option>
                            <option value="availability">{t.availability}</option>
                            <option value="experience">{t.experience}</option>
                            <option value="price">{t.price}</option>
                          </select>
                        </div>
                      </div>

                      <p className="text-sm text-gray-500 mt-4">
                        {filteredAndSortedTherapists.length} {t.professionals}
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
                    {filteredAndSortedTherapists.length > 0 ? (
                      filteredAndSortedTherapists.map((therapist, index) => (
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