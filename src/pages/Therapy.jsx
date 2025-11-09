import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Video, Phone, MessageCircle, MapPin, Calendar } from "lucide-react";
import TherapistCard from "../components/therapy/TherapistCard";
import AppointmentBooking from "../components/therapy/AppointmentBooking";
import MyAppointments from "../components/therapy/MyAppointments";

const translations = {
  fr: {
    title: "Consultations avec des professionnels",
    subtitle: "Prenez rendez-vous avec des psychologues et thérapeutes qualifiés",
    findTherapist: "Trouver un thérapeute",
    myAppointments: "Mes rendez-vous",
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "En personne"
    },
    filterBy: "Filtrer par",
    allSpecialties: "Toutes les spécialités",
    allTypes: "Tous les types",
    noTherapists: "Aucun thérapeute disponible",
    available: "Disponible",
    yearsExp: "ans d'expérience"
  },
  en: {
    title: "Consultations with Professionals",
    subtitle: "Book appointments with qualified psychologists and therapists",
    findTherapist: "Find a Therapist",
    myAppointments: "My Appointments",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In Person"
    },
    filterBy: "Filter by",
    allSpecialties: "All Specialties",
    allTypes: "All Types",
    noTherapists: "No therapists available",
    available: "Available",
    yearsExp: "years of experience"
  }
};

export default function Therapy() {
  const [language, setLanguage] = useState("fr");
  const [selectedTherapist, setSelectedTherapist] = useState(null);
  const [specialtyFilter, setSpecialtyFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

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
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  const allSpecialties = [...new Set(therapists.flatMap(th => th.specialties || []))];
  
  const filteredTherapists = therapists.filter(therapist => {
    if (!therapist.is_available) return false;
    if (specialtyFilter !== "all" && !therapist.specialties?.includes(specialtyFilter)) return false;
    if (typeFilter !== "all" && !therapist.session_types?.includes(typeFilter)) return false;
    return true;
  });

  if (selectedTherapist) {
    return (
      <AppointmentBooking
        therapist={selectedTherapist}
        onBack={() => setSelectedTherapist(null)}
        language={language}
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

        <Tabs defaultValue="find" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-white shadow-lg">
            <TabsTrigger value="find" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white">
              {t.findTherapist}
            </TabsTrigger>
            <TabsTrigger value="appointments" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white">
              {t.myAppointments}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="find" className="space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg">{t.filterBy}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Spécialité</label>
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
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Type de session</label>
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
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTherapists.length > 0 ? (
                filteredTherapists.map((therapist) => (
                  <TherapistCard
                    key={therapist.id}
                    therapist={therapist}
                    onSelect={() => setSelectedTherapist(therapist)}
                    language={language}
                  />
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