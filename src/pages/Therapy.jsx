import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { COUNTRIES, getCountryName } from "@/lib/countries";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import RefreshButton from "@/components/common/RefreshButton";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  Search,
  MapPin,
  Star,
  Video,
  Phone,
  MessageSquare,
  Home,
  User,
  Award,
  Calendar as CalendarIcon,
  ChevronDown,
  Filter,
  ArrowLeft
} from "lucide-react";

const translations = {
  fr: {
    pageTitle: "Trouver un thérapeute",
    subtitle: "Trouvez le professionnel qui vous correspond",
    search: "Rechercher par nom ou spécialité...",
    filters: "Filtres",
    country: "Pays",
    allCountries: "Tous les pays",
    sessionType: "Type de consultation",
    allTypes: "Tous les types",
    specialty: "Spécialité",
    allSpecialties: "Toutes les spécialités",
    noResults: "Aucun thérapeute trouvé",
    noResultsDesc: "Essayez de modifier vos critères de recherche",
    video: "Vidéo",
    phone: "Téléphone",
    chat: "Chat",
    inPerson: "En personne",
    viewProfile: "Voir le profil",
    bookAppointment: "Prendre rendez-vous",
    yearsExp: "ans d'expérience",
    verified: "Vérifié",
    available: "Disponible",
    from: "À partir de",
    loading: "Chargement...",
    back: "Retour",
    availabilityDay: "Jour souhaité",
    anyDay: "Tous les jours",
    clear: "Effacer",
    availableOn: "Disponible ce jour",
    noOneThatDay: "Aucun spécialiste disponible ce jour pour ce type de consultation",
    validate: "Valider"
  },
  en: {
    pageTitle: "Find a therapist",
    subtitle: "Find the professional that suits you",
    search: "Search by name or specialty...",
    filters: "Filters",
    country: "Country",
    allCountries: "All countries",
    sessionType: "Session type",
    allTypes: "All types",
    specialty: "Specialty",
    allSpecialties: "All specialties",
    noResults: "No therapists found",
    noResultsDesc: "Try modifying your search criteria",
    video: "Video",
    phone: "Phone",
    chat: "Chat",
    inPerson: "In-person",
    viewProfile: "View profile",
    bookAppointment: "Book appointment",
    yearsExp: "years experience",
    verified: "Verified",
    available: "Available",
    from: "From",
    loading: "Loading...",
    back: "Back",
    availabilityDay: "Preferred day",
    anyDay: "Any day",
    clear: "Clear",
    availableOn: "Available that day",
    noOneThatDay: "No specialist available that day for this consultation type",
    validate: "Confirm"
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageSquare,
  in_person: Home
};

export default function Therapy() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("fr");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedSessionType, setSelectedSessionType] = useState("all");

  // Pré-rempli depuis le moteur de triage (paramètres URL)
  const urlParams = new URLSearchParams(window.location.search);
  const fromAssessment = urlParams.get("from_assessment") === "1";
  const triageSpecialty = urlParams.get("specialty") || "";
  const triageSeverity  = urlParams.get("severity") || "";

  const [selectedSpecialty, setSelectedSpecialty] = useState(triageSpecialty || "all");
  const [selectedDate, setSelectedDate] = useState(null);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Load user language
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const settings = await base44.entities.UserSettings.list();
        if (settings && settings[0]?.language) {
          setLanguage(settings[0].language);
        }
      } catch (error) {
        console.error("Error loading language:", error);
      }
    };
    loadLanguage();
  }, []);

  // Fetch therapists
  const { data: therapists = [], isLoading } = useQuery({
    queryKey: ['activeSpecialists'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getActiveSpecialists', {});
      return response.data?.items || [];
    },
  });

  // Disponibilités déclarées par les spécialistes (jour + types autorisés)
  const { data: availability = [] } = useQuery({
    queryKey: ['specialistAvailabilityAll'],
    queryFn: () => base44.entities.SpecialistAvailability.list(),
  });

  // Types de consultation réellement proposés un jour donné
  const typesForDay = (therapist, date) => {
    const day = format(date, "EEEE", { locale: enUS }).toLowerCase();
    const own = availability.filter((a) => a.specialist_email === therapist.user_email);
    const profileTypes = filterVisibleSessionTypes(therapist.session_types || []);
    const configured = own.filter((a) => a.is_active !== false && a.day_of_week === day);

    if (configured.length > 0) {
      return filterVisibleSessionTypes([
        ...new Set(
          configured.flatMap((a) => (a.session_types_allowed?.length ? a.session_types_allowed : profileTypes))
        )
      ]);
    }
    if (own.length > 0) return [];

    const profileDay = (therapist.availability || []).find((d) => (d.day || "").toLowerCase() === day);
    if (profileDay?.slots?.length) return profileTypes;
    if (["monday", "tuesday", "wednesday", "thursday", "friday"].includes(day)) return profileTypes;
    return [];
  };

  const typeLabel = (type) => (type === "in_person" ? t.inPerson : t[type] || type);

  // Extract unique specialties
  const allSpecialties = [...new Set(
    therapists.flatMap(t => t.specialties || [])
  )];

  // Filter therapists
  const filteredTherapists = therapists.filter(therapist => {
    const matchesSearch = 
      searchQuery === "" ||
      therapist.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      therapist.specialties?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCountry = 
      selectedCountry === "all" || 
      therapist.country === selectedCountry;

    const matchesSessionType = 
      selectedSessionType === "all" || 
      therapist.session_types?.includes(selectedSessionType);

    const matchesSpecialty = 
      selectedSpecialty === "all" || 
      therapist.specialties?.includes(selectedSpecialty);

    // Jour choisi : le spécialiste doit être disponible ce jour-là pour le type demandé
    const dayTypes = selectedDate ? typesForDay(therapist, selectedDate) : [];
    const matchesDay =
      !selectedDate ||
      (dayTypes.length > 0 &&
        (selectedSessionType === "all" || dayTypes.includes(selectedSessionType)));

    return matchesSearch && matchesCountry && matchesSessionType && matchesSpecialty && matchesDay;
  });

  const getMinPrice = (therapist) => {
    if (!therapist.session_prices) return null;
    const prices = Object.values(therapist.session_prices).filter(p => p > 0);
    return prices.length > 0 ? Math.min(...prices) : null;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    );
  }

  console.log('Therapists loaded:', therapists.length);
  console.log('Filtered therapists:', filteredTherapists.length);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button 
            onClick={() => window.history.back()}
            className="mb-4 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.back}</span>
          </button>
          
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{t.pageTitle}</h1>
              <p className="text-gray-600">{t.subtitle}</p>
            </div>
            <RefreshButton
              className="ml-auto"
              label={language === "fr" ? "Rafraîchir" : "Refresh"}
            />
          </div>

          {/* Bannière triage — arrivée depuis une évaluation */}
          {fromAssessment && (
            <div className={`mt-3 p-4 rounded-2xl border-2 flex items-center gap-3 ${
              triageSeverity === "severe" || triageSeverity === "moderately_severe"
                ? "bg-red-50 border-red-200"
                : triageSeverity === "moderate"
                ? "bg-amber-50 border-amber-200"
                : "bg-blue-50 border-blue-200"
            }`}>
              <Filter className={`w-5 h-5 flex-shrink-0 ${
                triageSeverity === "severe" || triageSeverity === "moderately_severe"
                  ? "text-red-500"
                  : triageSeverity === "moderate"
                  ? "text-amber-500"
                  : "text-blue-500"
              }`} />
              <p className="text-sm text-gray-700">
                {language === "fr"
                  ? `Résultats filtrés selon votre évaluation${triageSpecialty ? ` · Spécialité : ${triageSpecialty}` : ""}`
                  : `Results filtered based on your assessment${triageSpecialty ? ` · Specialty: ${triageSpecialty}` : ""}`
                }
              </p>
              <button
                onClick={() => { setSelectedSpecialty("all"); window.history.replaceState({}, '', '/Therapy'); }}
                className="ml-auto text-xs text-gray-500 underline hover:text-gray-700"
              >
                {language === "fr" ? "Réinitialiser" : "Reset"}
              </button>
            </div>
          )}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-xl mb-6 p-6">
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{t.country}</span>
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">{t.allCountries}</option>
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {language === "fr" ? country.fr : country.en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Video className="w-4 h-4" />
                <span>{t.sessionType}</span>
              </label>
              <select
                value={selectedSessionType}
                onChange={(e) => setSelectedSessionType(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">{t.allTypes}</option>
                <option value="video">{t.video}</option>
                <option value="in_person">{t.inPerson}</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Award className="w-4 h-4" />
                <span>{t.specialty}</span>
              </label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">{t.allSpecialties}</option>
                {allSpecialties.map((specialty) => (
                  <option key={specialty} value={specialty}>{specialty}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <CalendarIcon className="w-4 h-4" />
                <span>{t.availabilityDay}</span>
              </label>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="w-full p-2 border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between gap-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <span className={selectedDate ? "text-gray-900" : "text-gray-500"}>
                      {selectedDate
                        ? format(selectedDate, "EEE d MMM yyyy", { locale })
                        : t.anyDay}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => setSelectedDate(date || null)}
                    locale={locale}
                    disabled={{ before: new Date() }}
                  />
                  <div className="flex items-center gap-2 border-t border-gray-100 p-2">
                    {selectedDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(null);
                          setDatePickerOpen(false);
                        }}
                        className="px-3 py-2 text-sm text-gray-500 hover:text-gray-800"
                      >
                        {t.clear}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDatePickerOpen(false)}
                      className="ml-auto px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm font-semibold"
                    >
                      {t.validate}
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {selectedDate && filteredTherapists.length === 0 && (
            <p className="mt-3 text-sm text-amber-600">{t.noOneThatDay}</p>
          )}
        </div>

        {/* Results */}
        {filteredTherapists.length === 0 ? (
          <div className="bg-white rounded-xl shadow-xl p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t.noResults}</h3>
            <p className="text-gray-600">{t.noResultsDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredTherapists.map((therapist) => {
              const minPrice = getMinPrice(therapist);
              const dayTypes = selectedDate ? typesForDay(therapist, selectedDate) : [];
              
              return (
                <div key={therapist.id} className="bg-white rounded-xl shadow-xl hover:shadow-2xl transition-all">
                  {/* Header */}
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex items-start gap-4">
                      {therapist.photo_url ? (
                        <img
                          src={therapist.photo_url}
                          alt={therapist.full_name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                          <User className="w-8 h-8 text-white" />
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="text-lg font-bold text-gray-900">
                            {therapist.full_name}
                          </h3>
                          {therapist.is_verified && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                              <Award className="w-3 h-3" />
                              {t.verified}
                            </span>
                          )}
                          {therapist.is_available && (
                            <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                              {t.available}
                            </span>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600">
                          {language === 'fr' ? therapist.title_fr : therapist.title_en}
                        </p>
                        
                        {therapist.rating && (
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{therapist.rating}</span>
                            {therapist.total_reviews > 0 && (
                              <span className="text-xs text-gray-500">
                                ({therapist.total_reviews})
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Location */}
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <MapPin className="w-4 h-4" />
                      <span>{therapist.city}, {getCountryName(therapist.country, language)}</span>
                    </div>

                    {/* Specialties */}
                    {therapist.specialties && therapist.specialties.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {therapist.specialties.slice(0, 3).map((specialty) => (
                          <span key={specialty} className="inline-block px-3 py-1 bg-purple-50 border border-purple-200 text-purple-700 rounded-lg text-sm">
                            {specialty}
                          </span>
                        ))}
                        {therapist.specialties.length > 3 && (
                          <span className="inline-block px-3 py-1 bg-gray-50 border border-gray-200 text-gray-700 rounded-lg text-sm">
                            +{therapist.specialties.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Session Types */}
                    {therapist.session_types && therapist.session_types.length > 0 && (
                      <div className="flex gap-2 mb-4 flex-wrap">
                        {therapist.session_types.map((type) => {
                          const Icon = sessionTypeIcons[type];
                          return (
                            <div
                              key={type}
                              className="flex items-center gap-1 px-2 py-1 bg-blue-50 rounded-lg text-sm text-blue-700"
                            >
                              {Icon && <Icon className="w-4 h-4" />}
                              <span className="text-xs">
                                {t[type] || type}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {selectedDate && dayTypes.length > 0 && (
                      <div className="flex items-center gap-2 mb-3 px-2 py-1.5 bg-green-50 border border-green-200 rounded-lg text-xs text-green-700">
                        <CalendarIcon className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>
                          {t.availableOn} : {dayTypes.map(typeLabel).join(", ")}
                        </span>
                      </div>
                    )}

                    {/* Experience and Price */}
                    <div className="flex items-center justify-between mb-4 text-sm">
                      {therapist.years_experience && (
                        <span className="text-gray-600">
                          {therapist.years_experience} {t.yearsExp}
                        </span>
                      )}
                      {minPrice && (
                        <span className="font-bold text-green-600">
                          {t.from} {minPrice.toLocaleString('fr-FR')} FCFA/séance
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                        onClick={() => navigate(createPageUrl('TherapistProfile') + '?id=' + therapist.id)}
                      >
                        <User className="w-4 h-4" />
                        <span>{t.viewProfile}</span>
                      </button>
                      <button
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                        onClick={() => navigate(createPageUrl('BookAppointment') + '?therapist=' + therapist.id)}
                      >
                        <CalendarIcon className="w-4 h-4" />
                        <span>{t.bookAppointment}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}