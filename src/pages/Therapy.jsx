
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Video, Phone, MessageCircle, MapPin, Calendar, Brain, Stethoscope, Heart, Users, Sparkles } from "lucide-react";
import TherapistCard from "../components/therapy/TherapistCard";
import AppointmentBooking from "../components/therapy/AppointmentBooking";
import MyAppointments from "../components/therapy/MyAppointments";
import SmartMatching from "../components/therapy/SmartMatching";
import TherapistAvailability from "../components/therapy/TherapistAvailability";
import TherapistProfile from "../components/therapy/TherapistProfile";
import CountrySelector from "../components/onboarding/CountrySelector"; // New import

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
    smartMatch: "Recommandations IA",
    findTherapist: "Parcourir",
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
    smartMatch: "AI Recommendations",
    findTherapist: "Browse",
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
  const [viewingProfile, setViewingProfile] = useState(null);
  const [professionFilter, setProfessionFilter] = useState("all");
  const [specialtyFilter, setSpecialtyFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [preselectedDate, setPreselectedDate] = useState(null);
  const [preselectedTime, setPreselectedTime] = useState(null);
  const [user, setUser] = useState(null); // New state variable
  const [showCountrySelector, setShowCountrySelector] = useState(false); // New state variable

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: therapists } = useQuery({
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
  }, []); // Empty dependency array means this runs once on mount

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  const allSpecialties = [...new Set(therapists.flatMap(th => th.specialties || []))];
  
  const filteredTherapists = therapists.filter(therapist => {
    if (!therapist.is_available) return false;
    
    // Filter by user's country
    if (user?.country && therapist.country !== user.country) return false; // New filter condition
    
    if (professionFilter !== "all" && therapist.profession_type !== professionFilter) return false;
    if (specialtyFilter !== "all" && !therapist.specialties?.includes(specialtyFilter)) return false;
    if (typeFilter !== "all" && !therapist.session_types?.includes(typeFilter)) return false;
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

  if (showCountrySelector) { // Conditional render for CountrySelector
    return (
      <CountrySelector
        open={showCountrySelector}
        onComplete={() => {
          setShowCountrySelector(false);
          window.location.reload(); // Reload the page to refetch user with country
        }}
        language={language}
      />
    );
  }

  if (viewingProfile) {
    return (
      <TherapistProfile
        therapist={viewingProfile}
        onBack={() => setViewingProfile(null)}
        onBook={() => {
          setSelectedTherapist(viewingProfile);
          setViewingProfile(null);
        }}
        language={language}
      />
    );
  }

  if (selectedTherapist) {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Object.entries(professionCounts).map(([profession, count]) => {
            const Icon = professionIcons[profession];
            return (
              <Card key={profession} className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setProfessionFilter(profession)}>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="font-bold text-2xl text-gray-900 mb-1">{count}</p>
                  <p className="text-sm text-gray-600">{profession}s</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Tabs defaultValue="smart" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-3 bg-white shadow-lg">
            <TabsTrigger value="smart" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white">
              <Sparkles className="w-4 h-4 mr-2" />
              {t.smartMatch}
            </TabsTrigger>
            <TabsTrigger value="browse" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white">
              {t.findTherapist}
            </TabsTrigger>
            <TabsTrigger value="appointments" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white">
              <Calendar className="w-4 h-4 mr-2" />
              {t.myAppointments}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="smart" className="space-y-6">
            <SmartMatching 
              therapists={filteredTherapists} 
              onSelectTherapist={setSelectedTherapist}
              language={language}
            />
          </TabsContent>

          <TabsContent value="browse" className="space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg">{t.filterBy}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">{t.professionType}</label>
                    <select
                      value={professionFilter}
                      onChange={(e) => setProfessionFilter(e.target.value)}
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
                      value={specialtyFilter}
                      onChange={(e) => setSpecialtyFilter(e.target.value)}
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
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredTherapists.length > 0 ? (
                filteredTherapists.map((therapist) => (
                  <div key={therapist.id} className="space-y-4">
                    <TherapistCard
                      therapist={therapist}
                      onSelect={() => setSelectedTherapist(therapist)}
                      onViewProfile={() => setViewingProfile(therapist)}
                      language={language}
                    />
                    <TherapistAvailability
                      therapist={therapist}
                      onSelectSlot={(date, time) => handleQuickBooking(therapist, date, time)}
                      language={language}
                    />
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-400 text-lg">{t.noTherapists}</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="appointments">
            <MyAppointments sessions={sessions} language={language} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
