import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  Users as UsersIcon, 
  Mail, 
  MapPin, 
  Calendar,
  ArrowUpDown,
  User,
  Stethoscope,
  X
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { PageTransition } from "@/components/ui/page-transition";

const translations = {
  fr: {
    title: "Gestion des Utilisateurs",
    search: "Rechercher par nom ou email...",
    filters: "Filtres",
    profileType: "Type de profil",
    country: "Pays",
    allTypes: "Tous les types",
    allCountries: "Tous les pays",
    patient: "Patient",
    specialist: "Spécialiste",
    sortBy: "Trier par",
    name: "Nom",
    createdDate: "Date de création",
    ascending: "Croissant",
    descending: "Décroissant",
    clearFilters: "Effacer les filtres",
    results: "résultats",
    noResults: "Aucun utilisateur trouvé",
    loading: "Chargement...",
    memberSince: "Membre depuis"
  },
  en: {
    title: "User Management",
    search: "Search by name or email...",
    filters: "Filters",
    profileType: "Profile type",
    country: "Country",
    allTypes: "All types",
    allCountries: "All countries",
    patient: "Patient",
    specialist: "Specialist",
    sortBy: "Sort by",
    name: "Name",
    createdDate: "Creation date",
    ascending: "Ascending",
    descending: "Descending",
    clearFilters: "Clear filters",
    results: "results",
    noResults: "No users found",
    loading: "Loading...",
    memberSince: "Member since"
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

export default function UserManagement() {
  const [language, setLanguage] = useState("fr");
  const [searchQuery, setSearchQuery] = useState("");
  const [profileTypeFilter, setProfileTypeFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_date");
  const [sortOrder, setSortOrder] = useState("desc");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
  });

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    enabled: !!users.length,
  });

  const filteredAndSortedUsers = useMemo(() => {
    let filtered = [...users];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(user => 
        user.full_name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query)
      );
    }

    // Profile type filter
    if (profileTypeFilter !== "all") {
      filtered = filtered.filter(user => user.profile_type === profileTypeFilter);
    }

    // Country filter
    if (countryFilter !== "all") {
      filtered = filtered.filter(user => user.country === countryFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === "name") {
        comparison = (a.full_name || "").localeCompare(b.full_name || "");
      } else if (sortBy === "created_date") {
        comparison = new Date(a.created_date) - new Date(b.created_date);
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [users, searchQuery, profileTypeFilter, countryFilter, sortBy, sortOrder]);

  const clearFilters = () => {
    setSearchQuery("");
    setProfileTypeFilter("all");
    setCountryFilter("all");
    setSortBy("created_date");
    setSortOrder("desc");
  };

  const hasActiveFilters = searchQuery || profileTypeFilter !== "all" || countryFilter !== "all";

  const uniqueCountries = useMemo(() => {
    const countrySet = new Set(users.map(u => u.country).filter(Boolean));
    return Array.from(countrySet).sort();
  }, [users]);

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                <UsersIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{t.title}</h1>
                <p className="text-sm text-gray-600">
                  {filteredAndSortedUsers.length} {t.results}
                </p>
              </div>
            </div>
          </div>

          {/* Filters Card */}
          <Card className="mb-6 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder={t.search}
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

                {/* Filters Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {/* Profile Type */}
                  <Select value={profileTypeFilter} onValueChange={setProfileTypeFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.profileType} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.allTypes}</SelectItem>
                      <SelectItem value="patient">{t.patient}</SelectItem>
                      <SelectItem value="specialist">{t.specialist}</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Country */}
                  <Select value={countryFilter} onValueChange={setCountryFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.country} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.allCountries}</SelectItem>
                      {uniqueCountries.map(code => (
                        <SelectItem key={code} value={code}>
                          {countries[code]?.flag} {language === "fr" ? countries[code]?.name_fr : countries[code]?.name_en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Sort By */}
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.sortBy} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">{t.name}</SelectItem>
                      <SelectItem value="created_date">{t.createdDate}</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Sort Order */}
                  <Select value={sortOrder} onValueChange={setSortOrder}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">{t.ascending}</SelectItem>
                      <SelectItem value="desc">{t.descending}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Clear Filters Button */}
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="w-full md:w-auto"
                  >
                    <X className="w-4 h-4 mr-2" />
                    {t.clearFilters}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Users List */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-3 w-2/3" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredAndSortedUsers.length === 0 ? (
            <Card className="shadow-lg">
              <CardContent className="p-12 text-center">
                <UsersIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">{t.noResults}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedUsers.map((user, index) => {
                const country = countries[user.country];
                const isSpecialist = user.profile_type === "specialist";

                return (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="shadow-md hover:shadow-xl transition-all duration-300">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            isSpecialist 
                              ? "bg-gradient-to-br from-purple-400 to-pink-500" 
                              : "bg-gradient-to-br from-blue-400 to-cyan-500"
                          } shadow-lg`}>
                            {isSpecialist ? (
                              <Stethoscope className="w-6 h-6 text-white" />
                            ) : (
                              <User className="w-6 h-6 text-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 truncate">
                              {user.full_name || "Sans nom"}
                            </h3>
                            <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{user.email}</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge variant={isSpecialist ? "default" : "secondary"}>
                              {isSpecialist ? t.specialist : t.patient}
                            </Badge>
                            {user.role === "admin" && (
                              <Badge className="bg-yellow-500 text-white">Admin</Badge>
                            )}
                          </div>

                          {country && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>{country.flag} {language === "fr" ? country.name_fr : country.name_en}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t">
                            <Calendar className="w-3 h-3" />
                            <span>
                              {t.memberSince} {format(new Date(user.created_date), "dd MMM yyyy", { locale })}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}