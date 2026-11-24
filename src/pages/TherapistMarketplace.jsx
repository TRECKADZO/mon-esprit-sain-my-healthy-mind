import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, MapPin, DollarSign, Star, Video, Phone, MessageCircle, User as UserIcon, Filter, X, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { COUNTRIES, getCountryName } from "@/lib/countries";

const translations = {
  fr: {
    title: "Trouvez votre thérapeute",
    subtitle: "Des professionnels qualifiés pour vous accompagner",
    search: "Rechercher par nom, spécialité...",
    filters: "Filtres",
    clearFilters: "Effacer",
    country: "Pays",
    specialty: "Spécialité",
    sessionType: "Type de consultation",
    priceRange: "Gamme de prix",
    insurance: "Accepte assurances",
    availability: "Disponible",
    sortBy: "Trier par",
    verified: "Vérifié",
    available: "Disponible",
    from: "À partir de",
    perSession: "/séance",
    viewProfile: "Voir le profil",
    book: "Réserver",
    results: "résultats",
    noResults: "Aucun thérapeute trouvé",
    sessionTypes: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "En personne"
    },
    sortOptions: {
      rating: "Meilleure note",
      experience: "Plus d'expérience",
      price_low: "Prix croissant",
      price_high: "Prix décroissant"
    }
  },
  en: {
    title: "Find Your Therapist",
    subtitle: "Qualified professionals to support you",
    search: "Search by name, specialty...",
    filters: "Filters",
    clearFilters: "Clear",
    country: "Country",
    specialty: "Specialty",
    sessionType: "Session Type",
    priceRange: "Price Range",
    insurance: "Accepts Insurance",
    availability: "Available",
    sortBy: "Sort by",
    verified: "Verified",
    available: "Available",
    from: "From",
    perSession: "/session",
    viewProfile: "View Profile",
    book: "Book",
    results: "results",
    noResults: "No therapists found",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In Person"
    },
    sortOptions: {
      rating: "Top Rated",
      experience: "Most Experienced",
      price_low: "Price: Low to High",
      price_high: "Price: High to Low"
    }
  }
};

const specialties = [
  "Anxiété", "Dépression", "Stress", "Trauma", "Relations", "Famille",
  "Addiction", "Troubles alimentaires", "Sommeil", "Burnout"
];

export default function TherapistMarketplace() {
  const [language, setLanguage] = useState("fr");
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    country: "",
    specialty: "",
    sessionType: "",
    insurance: false,
    availableOnly: false,
    priceMin: 0,
    priceMax: 1000
  });
  const [sortBy, setSortBy] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);
  const t = translations[language];

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: therapists = [], isLoading } = useQuery({
    queryKey: ['activeSpecialists'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getActiveSpecialists', {});
      return response.data?.items || [];
    },
  });

  useEffect(() => {
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  // Filter and sort therapists
  const filteredTherapists = therapists.filter(therapist => {
    // Search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const nameMatch = therapist.full_name?.toLowerCase().includes(searchLower);
      const specialtyMatch = therapist.specialties?.some(s => s.toLowerCase().includes(searchLower));
      if (!nameMatch && !specialtyMatch) return false;
    }

    // Country filter
    if (filters.country && therapist.country !== filters.country) return false;

    // Specialty filter
    if (filters.specialty && !therapist.specialties?.includes(filters.specialty)) return false;

    // Session type filter
    if (filters.sessionType && !therapist.session_types?.includes(filters.sessionType)) return false;

    // Insurance filter
    if (filters.insurance && !therapist.accepts_insurance) return false;

    // Availability filter
    if (filters.availableOnly && !therapist.is_available) return false;

    // Price filter
    const minPrice = Math.min(...Object.values(therapist.session_prices || { video: 0 }));
    if (minPrice < filters.priceMin || minPrice > filters.priceMax) return false;

    return true;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'experience':
        return (b.years_experience || 0) - (a.years_experience || 0);
      case 'price_low':
        return Math.min(...Object.values(a.session_prices || { video: 999 })) - 
               Math.min(...Object.values(b.session_prices || { video: 999 }));
      case 'price_high':
        return Math.min(...Object.values(b.session_prices || { video: 0 })) - 
               Math.min(...Object.values(a.session_prices || { video: 0 }));
      default:
        return 0;
    }
  });

  const clearFilters = () => {
    setFilters({
      country: "",
      specialty: "",
      sessionType: "",
      insurance: false,
      availableOnly: false,
      priceMin: 0,
      priceMax: 1000
    });
  };

  const getMinPrice = (therapist) => {
    const prices = Object.values(therapist.session_prices || {}).filter(p => p > 0);
    return prices.length > 0 ? Math.min(...prices) : 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{t.title}</h1>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.search}
              className="w-full pl-12 pr-4 h-14 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Filter className="w-4 h-4" />
            {t.filters}
          </button>

          {showFilters && (
            <div className="mt-4 p-4 bg-white rounded-xl shadow-lg">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.country}</label>
                  <select
                    value={filters.country}
                    onChange={(e) => setFilters({ ...filters, country: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{t.country}</option>
                    {COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {language === "fr" ? country.fr : country.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.specialty}</label>
                  <select
                    value={filters.specialty}
                    onChange={(e) => setFilters({ ...filters, specialty: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{t.specialty}</option>
                    {specialties.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.sessionType}</label>
                  <select
                    value={filters.sessionType}
                    onChange={(e) => setFilters({ ...filters, sessionType: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{t.sessionType}</option>
                    {Object.entries(t.sessionTypes).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-4 mt-4">
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  {t.clearFilters}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">
            {filteredTherapists.length} {t.results}
          </p>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-48 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {Object.entries(t.sortOptions).map(([key, value]) => (
              <option key={key} value={key}>{value}</option>
            ))}
          </select>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl shadow-lg animate-pulse p-6">
                <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4" />
                <div className="h-4 bg-gray-200 rounded mb-2" />
                <div className="h-3 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredTherapists.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <p className="text-gray-600">{t.noResults}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTherapists.map((therapist) => (
              <div key={therapist.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow p-6 h-full">
                <div className="text-center mb-4">
                  {therapist.photo_url ? (
                    <img
                      src={therapist.photo_url}
                      alt={therapist.full_name}
                      className="w-20 h-20 rounded-full mx-auto mb-3 object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <UserIcon className="w-10 h-10 text-white" />
                    </div>
                  )}
                  <h3 className="font-bold text-lg text-gray-900">{therapist.full_name}</h3>
                  <p className="text-sm text-gray-600">{therapist.profession_type}</p>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <MapPin className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-600">{getCountryName(therapist.country, language)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mb-3">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-bold">{therapist.rating?.toFixed(1) || "N/A"}</span>
                  <span className="text-xs text-gray-500">({therapist.total_reviews || 0})</span>
                  {therapist.is_verified && (
                    <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">{t.verified}</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 justify-center mb-4">
                  {therapist.session_types?.map(type => {
                    const Icon = type === 'video' ? Video : type === 'phone' ? Phone : MessageCircle;
                    return (
                      <div key={type} className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-full">
                        <Icon className="w-3 h-3 text-gray-600" />
                        <span className="text-xs text-gray-600">{t.sessionTypes[type]}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-center gap-2 mb-4">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="font-bold text-green-600">{t.from} {getMinPrice(therapist)}€{t.perSession}</span>
                </div>

                {therapist.is_available && (
                  <div className="mb-3 w-full text-center px-3 py-1 bg-green-500 text-white rounded-lg text-sm font-medium">{t.available}</div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <Link to={createPageUrl(`TherapistProfile?id=${therapist.id}`)}>
                    <button className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                      {t.viewProfile}
                    </button>
                  </Link>
                  <Link to={createPageUrl(`BookAppointment?therapist=${therapist.id}`)}>
                    <button className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium">
                      {t.book}
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}