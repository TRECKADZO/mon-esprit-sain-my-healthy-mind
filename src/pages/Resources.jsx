import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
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
  ArrowRight,
  Plus,
  Sparkles,
  GraduationCap,
  Award,
  Users,
  TrendingUp,
  RefreshCw
} from "lucide-react";
import { PageTransition, ScaleIn, ListItemTransition, PressableCard } from "../components/ui/page-transition";
import { SkeletonCard } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import ResourceRecommendations from "../components/resources/ResourceRecommendations";
import ResourceContributor from "../components/resources/ResourceContributor";

const translations = {
  fr: {
    title: "Ressources",
    subtitle: "Contenus validés pour votre bien-être",
    search: "Rechercher...",
    all: "Toutes",
    noResources: "Aucune ressource",
    viewResource: "Voir détails",
    contribute: "Contribuer",
    recommendations: "Pour vous",
    library: "Bibliothèque",
    featured: "À la une",
    scientificBacked: "Validé scientifiquement",
    endorsedBy: "Approuvé par",
    contributors: "Contributeurs",
    categories: {
      stress_management: "Stress",
      anxiety_relief: "Anxiété",
      depression_support: "Dépression",
      mindfulness: "Mindfulness",
      breathing_exercises: "Respiration",
      sleep_improvement: "Sommeil",
      self_care: "Soin de soi",
      crisis_support: "Urgence",
      trauma_healing: "Trauma",
      emotional_regulation: "Émotions",
      cognitive_therapy: "TCC",
      relationships: "Relations"
    },
    types: {
      article: "Article",
      video: "Vidéo",
      audio: "Audio",
      exercise: "Exercice",
      meditation: "Méditation",
      guide: "Guide",
      infographic: "Infographie"
    },
    difficulties: {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé"
    },
    minutes: "min",
    refresh: "Rafraîchir",
    loading: "Chargement des ressources...",
    tabs: {
      recommended: "Pour vous",
      all: "Tout",
      featured: "À la une"
    }
  },
  en: {
    title: "Resources",
    subtitle: "Validated content for your wellbeing",
    search: "Search...",
    all: "All",
    noResources: "No resources",
    viewResource: "View details",
    contribute: "Contribute",
    recommendations: "For you",
    library: "Library",
    featured: "Featured",
    scientificBacked: "Scientifically validated",
    endorsedBy: "Endorsed by",
    contributors: "Contributors",
    categories: {
      stress_management: "Stress",
      anxiety_relief: "Anxiety",
      depression_support: "Depression",
      mindfulness: "Mindfulness",
      breathing_exercises: "Breathing",
      sleep_improvement: "Sleep",
      self_care: "Self-care",
      crisis_support: "Emergency",
      trauma_healing: "Trauma",
      emotional_regulation: "Emotions",
      cognitive_therapy: "CBT",
      relationships: "Relationships"
    },
    types: {
      article: "Article",
      video: "Video",
      audio: "Audio",
      exercise: "Exercise",
      meditation: "Meditation",
      guide: "Guide",
      infographic: "Infographic"
    },
    difficulties: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced"
    },
    minutes: "min",
    refresh: "Refresh",
    loading: "Loading resources...",
    tabs: {
      recommended: "For you",
      all: "All",
      featured: "Featured"
    }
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
  crisis_support: Shield,
  trauma_healing: Shield,
  emotional_regulation: Heart,
  cognitive_therapy: Brain,
  relationships: Users
};

const categoryColors = {
  stress_management: "from-orange-500 to-red-500",
  anxiety_relief: "from-blue-500 to-cyan-500",
  depression_support: "from-purple-500 to-pink-500",
  mindfulness: "from-green-500 to-emerald-500",
  breathing_exercises: "from-cyan-500 to-teal-500",
  sleep_improvement: "from-indigo-500 to-purple-500",
  self_care: "from-pink-500 to-rose-500",
  crisis_support: "from-red-500 to-orange-500",
  trauma_healing: "from-violet-500 to-purple-500",
  emotional_regulation: "from-rose-500 to-pink-500",
  cognitive_therapy: "from-sky-500 to-blue-500",
  relationships: "from-amber-500 to-orange-500"
};

const typeIcons = {
  article: FileText,
  video: Video,
  audio: Headphones,
  exercise: Activity,
  meditation: Heart,
  guide: BookOpen,
  infographic: TrendingUp
};

export default function Resources() {
  const [language, setLanguage] = useState("fr");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeTab, setActiveTab] = useState("recommended");
  const [showContributor, setShowContributor] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: resources = [], refetch: refetchResources, isLoading, isFetching } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (e) {}
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const isSpecialist = user?.profile_type === 'specialist';

  const t = translations[language];

  const approvedResources = resources.filter(r => r.status !== 'rejected' && r.status !== 'pending');
  const featuredResources = approvedResources.filter(r => r.is_featured);
  
  const filteredResources = approvedResources.filter(resource => {
    const matchesSearch = searchQuery === "" || 
      resource.title_fr?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.title_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description_fr?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory;
    
    if (activeTab === "featured") {
      return matchesSearch && matchesCategory && resource.is_featured;
    }
    
    return matchesSearch && matchesCategory;
  });

  const ResourceCard = ({ resource }) => {
    const title = language === "fr" ? resource.title_fr : resource.title_en;
    const description = language === "fr" ? resource.description_fr : resource.description_en;
    const Icon = typeIcons[resource.type] || BookOpen;
    const CategoryIcon = categoryIcons[resource.category] || BookOpen;
    const categoryColor = categoryColors[resource.category] || categoryColors.self_care;
    const hasScientificBacking = resource.scientific_references?.length > 0 || resource.endorsed_by?.length > 0;

    return (
      <PressableCard
        onPress={() => navigate(`/ResourceDetail?id=${resource.id}`)}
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
                  {t.types[resource.type] || resource.type}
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
              {resource.is_featured && (
                <Sparkles className="w-4 h-4 inline ml-1 text-amber-500" />
              )}
            </CardTitle>
            <div className="flex gap-1.5 flex-wrap">
              <Badge className="text-xs bg-blue-100 text-blue-800">
                {t.categories[resource.category] || resource.category}
              </Badge>
              {resource.difficulty && (
                <Badge className="text-xs" variant="outline">
                  {t.difficulties[resource.difficulty]}
                </Badge>
              )}
              {hasScientificBacking && (
                <Badge className="text-xs bg-green-100 text-green-700 flex items-center gap-0.5">
                  <GraduationCap className="w-2.5 h-2.5" />
                  {t.scientificBacked}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col px-4 pb-4">
            <p className="text-xs text-gray-600 mb-3 flex-1 line-clamp-3" style={{ userSelect: 'auto', WebkitUserSelect: 'auto' }}>
              {description}
            </p>
            
            {resource.endorsed_by?.length > 0 && (
              <div className="flex items-center gap-1 mb-2 text-xs text-gray-500">
                <Award className="w-3 h-3" />
                {resource.endorsed_by.slice(0, 2).join(", ")}
              </div>
            )}
            
            {resource.expert_author?.name && (
              <div className="flex items-center gap-1 mb-2 text-xs text-gray-500">
                <Users className="w-3 h-3" />
                {resource.expert_author.name}
              </div>
            )}
            
            {resource.tags && resource.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {resource.tags.slice(0, 3).map((tag, index) => (
                  <span key={index} className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded-full">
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
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h1 className="text-2xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <BookOpen className="w-6 h-6 md:w-10 md:h-10 text-blue-500" />
                    <span className="truncate">{t.title}</span>
                  </h1>
                  <p className="text-sm md:text-lg text-gray-600 line-clamp-2">{t.subtitle}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetchResources()}
                    disabled={isFetching}
                    className="bg-white/80"
                    title={t.refresh}
                  >
                    <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
                    <span className="hidden md:inline ml-1">{t.refresh}</span>
                  </Button>
                  {isSpecialist && (
                    <Button
                      onClick={() => setShowContributor(true)}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      {t.contribute}
                    </Button>
                  )}
                </div>
              </div>
            </ScaleIn>

            {/* Tabs */}
            <ScaleIn delay={0.1}>
              <div className="flex gap-2 mb-4">
                {['recommended', 'all', 'featured'].map(tab => (
                  <Button
                    key={tab}
                    variant={activeTab === tab ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setActiveTab(tab)}
                    className={`h-9 text-xs ${activeTab === tab ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : ''}`}
                  >
                    {tab === 'recommended' && <Sparkles className="w-3 h-3 mr-1" />}
                    {tab === 'featured' && <Award className="w-3 h-3 mr-1" />}
                    {t.tabs[tab]}
                  </Button>
                ))}
              </div>
            </ScaleIn>

            {/* Recommendations Tab */}
            {activeTab === 'recommended' && (
              <ScaleIn delay={0.15}>
                <div className="mb-6">
                  <ResourceRecommendations language={language} />
                </div>
              </ScaleIn>
            )}

            <ScaleIn delay={0.2}>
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

            <ScaleIn delay={0.25}>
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

        {/* Contributor Dialog */}
        <Dialog open={showContributor} onOpenChange={setShowContributor}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <ResourceContributor
              language={language}
              user={user}
              onClose={() => setShowContributor(false)}
              onSuccess={() => {
                setShowContributor(false);
                refetchResources();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}