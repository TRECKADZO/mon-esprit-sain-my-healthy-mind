import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, MapPin, DollarSign, Star, Video, Phone, MessageCircle, User as UserIcon, Filter, X } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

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

const countries = {
  CI: "Côte d'Ivoire", SN: "Sénégal", CM: "Cameroun", BJ: "Bénin", BF: "Burkina Faso",
  ML: "Mali", GN: "Guinée", TG: "Togo", NE: "Niger", GA: "Gabon",
  CG: "Congo", CD: "RD Congo", FR: "France", CA: "Canada"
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

  const { data: therapists, isLoading } = useQuery({
    queryKey: ['therapists'],
    queryFn: () => base44.entities.Therapist.list(),
    initialData: [],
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
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.search}
              className="pl-12 h-14 text-lg"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="w-full md:w-auto"
          >
            <Filter className="w-4 h-4 mr-2" />
            {t.filters}
          </Button>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 p-4 bg-white rounded-xl shadow-lg"
            >
              <div className="grid md:grid-cols-3 gap-4">
                <Select value={filters.country} onValueChange={(v) => setFilters({ ...filters, country: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder={t.country} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>{t.country}</SelectItem>
                    {Object.entries(countries).map(([code, name]) => (
                      <SelectItem key={code} value={code}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filters.specialty} onValueChange={(v) => setFilters({ ...filters, specialty: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder={t.specialty} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>{t.specialty}</SelectItem>
                    {specialties.map(spec => (
                      <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filters.sessionType} onValueChange={(v) => setFilters({ ...filters, sessionType: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder={t.sessionType} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>{t.sessionType}</SelectItem>
                    {Object.entries(t.sessionTypes).map(([key, value]) => (
                      <SelectItem key={key} value={key}>{value}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4 mt-4">
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  <X className="w-4 h-4 mr-2" />
                  {t.clearFilters}
                </Button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">
            {filteredTherapists.length} {t.results}
          </p>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(t.sortOptions).map(([key, value]) => (
                <SelectItem key={key} value={key}>{value}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4" />
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-3 bg-gray-200 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredTherapists.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-600">{t.noResults}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTherapists.map((therapist) => (
              <motion.div
                key={therapist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="h-full hover:shadow-xl transition-shadow">
                  <CardContent className="p-6">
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
                        <span className="text-xs text-gray-600">{countries[therapist.country]}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-2 mb-3">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-bold">{therapist.rating?.toFixed(1) || "N/A"}</span>
                      <span className="text-xs text-gray-500">({therapist.total_reviews || 0})</span>
                      {therapist.is_verified && (
                        <Badge variant="secondary" className="ml-2">{t.verified}</Badge>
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
                      <Badge className="mb-3 w-full justify-center bg-green-500">{t.available}</Badge>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <Link to={createPageUrl(`TherapistProfile?id=${therapist.id}`)}>
                        <Button variant="outline" size="sm" className="w-full">
                          {t.viewProfile}
                        </Button>
                      </Link>
                      <Link to={createPageUrl(`BookAppointment?therapist=${therapist.id}`)}>
                        <Button size="sm" className="w-full bg-gradient-to-r from-blue-500 to-purple-500">
                          {t.book}
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}