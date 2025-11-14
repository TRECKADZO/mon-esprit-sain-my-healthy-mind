import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";
import { 
  BookOpen, 
  Video, 
  FileText, 
  Headphones, 
  Search, 
  Heart,
  Brain,
  Shield,
  Smile,
  Activity,
  Moon,
  ArrowRight
} from "lucide-react";
import { PageTransition, ScaleIn, ListItemTransition, PressableCard } from "../components/ui/page-transition";
import { SkeletonCard } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

const translations = {
  fr: {
    title: "Ressources",
    subtitle: "Contenus pour votre bien-être",
    search: "Rechercher...",
    all: "Toutes",
    noResources: "Aucune ressource",
    viewResource: "Voir détails",
    categories: {
      stress_management: "Stress",
      anxiety_relief: "Anxiété",
      depression_support: "Dépression",
      mindfulness: "Mindfulness",
      breathing_exercises: "Respiration",
      sleep_improvement: "Sommeil",
      self_care: "Soin de soi",
      crisis_support: "Urgence"
    },
    types: {
      article: "Article",
      video: "Vidéo",
      audio: "Audio",
      exercise: "Exercice",
      meditation: "Méditation"
    },
    difficulties: {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé"
    },
    minutes: "min"
  },
  en: {
    title: "Resources",
    subtitle: "Content for your wellbeing",
    search: "Search...",
    all: "All",
    noResources: "No resources",
    viewResource: "View details",
    categories: {
      stress_management: "Stress",
      anxiety_relief: "Anxiety",
      depression_support: "Depression",
      mindfulness: "Mindfulness",
      breathing_exercises: "Breathing",
      sleep_improvement: "Sleep",
      self_care: "Self-care",
      crisis_support: "Emergency"
    },
    types: {
      article: "Article",
      video: "Video",
      audio: "Audio",
      exercise: "Exercise",
      meditation: "Meditation"
    },
    difficulties: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced"
    },
    minutes: "min"
  }
};

const categoryIcons = {
  stress_management: Shield,
  anxiety_relief: Brain,
  depression_support: Heart,
  mindfulness: Smile,
  breathing_exercises: Activity,
  sleep_improvement: Moon,
  self_care: Heart,
  crisis_support: Shield
};

const categoryColors = {
  stress_management: "from-orange-500 to-red-500",
  anxiety_relief: "from-blue-500 to-cyan-500",
  depression_support: "from-purple-500 to-pink-500",
  mindfulness: "from-green-500 to-emerald-500",
  breathing_exercises: "from-cyan-500 to-teal-500",
  sleep_improvement: "from-indigo-500 to-purple-500",
  self_care: "from-pink-500 to-rose-500",
  crisis_support: "from-red-500 to-orange-500"
};

const typeIcons = {
  article: FileText,
  video: Video,
  audio: Headphones,
  exercise: Activity,
  meditation: Heart
};

export default function Resources() {
  const [language, setLanguage] = useState("fr");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: resources, refetch: refetchResources, isLoading } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  const filteredResources = resources.filter(resource => {
    const matchesSearch = searchQuery === "" || 
      resource.title_fr?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.title_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description_fr?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const ResourceCard = ({ resource }) => {
    const title = language === "fr" ? resource.title_fr : resource.title_en;
    const description = language === "fr" ? resource.description_fr : resource.description_en;
    const Icon = typeIcons[resource.type] || BookOpen;
    const CategoryIcon = categoryIcons[resource.category] || BookOpen;
    const categoryColor = categoryColors[resource.category] || categoryColors.self_care;

    return (
      <PressableCard
        onPress={() => window.location.href = `${createPageUrl("ResourceDetail")}?id=${resource.id}`}
        className="h-full"
      >
        <Card className="border-none shadow-lg hover:shadow-xl transition-all h-full flex flex-col overflow-hidden card-pressable">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className={`w-10 h-10 bg-gradient-to-br ${categoryColor} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                <CategoryIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col gap-1 items-end flex-shrink-0">
                <Badge variant="outline" className="flex items-center gap-1 text-xs">
                  <Icon className="w-2.5 h-2.5" />
                  {t.types[resource.type]}
                </Badge>
                {resource.duration_minutes && (
                  <Badge variant="secondary" className="text-xs">
                    {resource.duration_minutes} {t.minutes}
                  </Badge>
                )}
              </div>
            </div>
            <CardTitle className="text-base font-bold text-gray-900 mb-2 line-clamp-2">
              {title}
            </CardTitle>
            <div className="flex gap-1.5 flex-wrap">
              <Badge className="text-xs bg-blue-100 text-blue-800">
                {t.categories[resource.category]}
              </Badge>
              {resource.difficulty && (
                <Badge className="text-xs" variant="outline">
                  {t.difficulties[resource.difficulty]}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col px-4 pb-4">
            <p className="text-xs text-gray-600 mb-3 flex-1 line-clamp-3">
              {description}
            </p>
            {resource.tags && resource.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {resource.tags.slice(0, 3).map((tag, index) => (
                  <span key={index} className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <Button
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white h-9 text-xs active:scale-95"
            >
              {t.viewResource}
              <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </PressableCard>
    );
  };

  return (
    <PageTransition variant="fade">
      <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8 safe-bottom">
        <PullToRefresh onRefresh={refetchResources}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-6">
                <h1 className="text-2xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <BookOpen className="w-6 h-6 md:w-10 md:h-10 text-blue-500" />
                  <span className="truncate">{t.title}</span>
                </h1>
                <p className="text-sm md:text-lg text-gray-600 line-clamp-2">{t.subtitle}</p>
              </div>
            </ScaleIn>

            <ScaleIn delay={0.1}>
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder={t.search}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-10 text-sm rounded-xl shadow-md"
                  />
                </div>
              </div>
            </ScaleIn>

            <ScaleIn delay={0.2}>
              <div className="w-full overflow-x-auto pb-2 -mx-3 px-3 mb-4 no-scrollbar">
                <div className="inline-flex gap-1.5 min-w-full">
                  <Button
                    variant={selectedCategory === "all" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("all")}
                    size="sm"
                    className="h-8 text-xs px-3 whitespace-nowrap flex-shrink-0 active:scale-95"
                  >
                    {t.all}
                  </Button>
                  {Object.keys(t.categories).map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category)}
                      size="sm"
                      className="h-8 text-xs px-3 whitespace-nowrap flex-shrink-0 active:scale-95"
                    >
                      {t.categories[category]}
                    </Button>
                  ))}
                </div>
              </div>
            </ScaleIn>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : filteredResources.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                {filteredResources.map((resource, index) => (
                  <ListItemTransition key={resource.id} index={index} delay={0.05}>
                    <ResourceCard resource={resource} />
                  </ListItemTransition>
                ))}
              </div>
            ) : (
              <ScaleIn>
                <Card className="border-none shadow-lg">
                  <CardContent className="p-8 md:p-12 text-center empty-state">
                    <BookOpen className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                    <p className="text-gray-400 text-sm md:text-lg">{t.noResources}</p>
                  </CardContent>
                </Card>
              </ScaleIn>
            )}
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}