import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createPageUrl } from "@/utils";
import { 
  BookOpen, 
  Video, 
  FileText, 
  Headphones, 
  Search, 
  ExternalLink,
  Heart,
  Brain,
  Shield,
  Smile,
  Users,
  Briefcase,
  Star,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Ressources",
    subtitle: "Outils et contenus pour votre bien-être mental",
    search: "Rechercher des ressources...",
    all: "Toutes",
    featured: "À la une",
    noResources: "Aucune ressource trouvée",
    readMore: "En savoir plus",
    visit: "Visiter",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      sleep: "Sommeil",
      relationships: "Relations",
      work: "Travail",
      self_care: "Soin de soi",
      crisis: "Crise",
      general: "Général"
    },
    types: {
      article: "Article",
      video: "Vidéo",
      audio: "Audio",
      pdf: "Document PDF",
      tool: "Outil",
      course: "Cours"
    }
  },
  en: {
    title: "Resources",
    subtitle: "Tools and content for your mental wellness",
    search: "Search resources...",
    all: "All",
    featured: "Featured",
    noResources: "No resources found",
    readMore: "Learn more",
    visit: "Visit",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      sleep: "Sleep",
      relationships: "Relationships",
      work: "Work",
      self_care: "Self-care",
      crisis: "Crisis",
      general: "General"
    },
    types: {
      article: "Article",
      video: "Video",
      audio: "Audio",
      pdf: "PDF Document",
      tool: "Tool",
      course: "Course"
    }
  }
};

const categoryIcons = {
  anxiety: Brain,
  depression: Heart,
  stress: Shield,
  sleep: Smile,
  relationships: Users,
  work: Briefcase,
  self_care: Heart,
  crisis: Shield,
  general: BookOpen
};

const categoryColors = {
  anxiety: "from-purple-400 to-purple-500",
  depression: "from-blue-400 to-blue-500",
  stress: "from-orange-400 to-orange-500",
  sleep: "from-indigo-400 to-indigo-500",
  relationships: "from-pink-400 to-pink-500",
  work: "from-cyan-400 to-cyan-500",
  self_care: "from-green-400 to-green-500",
  crisis: "from-red-400 to-red-500",
  general: "from-gray-400 to-gray-500"
};

const typeIcons = {
  article: FileText,
  video: Video,
  audio: Headphones,
  pdf: FileText,
  tool: BookOpen,
  course: BookOpen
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

  const { data: resources } = useQuery({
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
      resource.description_en?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const featuredResources = filteredResources.filter(r => r.is_featured);

  const ResourceCard = ({ resource }) => {
    const title = language === "fr" ? resource.title_fr : resource.title_en;
    const description = language === "fr" ? resource.description_fr : resource.description_en;
    const Icon = typeIcons[resource.type] || BookOpen;
    const CategoryIcon = categoryIcons[resource.category] || BookOpen;
    const categoryColor = categoryColors[resource.category] || categoryColors.general;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="border-none shadow-lg hover:shadow-2xl transition-all h-full flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between mb-3">
              <div className={`w-12 h-12 bg-gradient-to-br ${categoryColor} rounded-xl flex items-center justify-center shadow-lg`}>
                <CategoryIcon className="w-6 h-6 text-white" />
              </div>
              {resource.is_featured && (
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
                  <Star className="w-3 h-3 mr-1" />
                  {t.featured}
                </Badge>
              )}
            </div>
            <CardTitle className="text-xl font-bold text-gray-900 mb-2">
              {title}
            </CardTitle>
            <div className="flex gap-2 flex-wrap">
              <Badge variant="outline" className="flex items-center gap-1">
                <Icon className="w-3 h-3" />
                {t.types[resource.type]}
              </Badge>
              <Badge variant="secondary">
                {t.categories[resource.category]}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <p className="text-gray-600 mb-4 flex-1 line-clamp-3">
              {description}
            </p>
            {resource.tags && resource.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {resource.tags.slice(0, 3).map((tag, index) => (
                  <span key={index} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <Button
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-90 text-white"
              onClick={() => {
                window.location.href = `${createPageUrl("ResourceDetail")}?id=${resource.id}`;
              }}
            >
              {t.readMore}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>
        </div>

        <Tabs defaultValue="all" className="mb-6" onValueChange={setSelectedCategory}>
          <TabsList className="flex flex-wrap h-auto gap-2 bg-white shadow-lg p-3">
            <TabsTrigger value="all" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white">
              {t.all}
            </TabsTrigger>
            {Object.keys(t.categories).map((category) => (
              <TabsTrigger 
                key={category} 
                value={category}
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white"
              >
                {t.categories[category]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {featuredResources.length > 0 && selectedCategory === "all" && searchQuery === "" && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-500" />
              {t.featured}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredResources.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.length > 0 ? (
            filteredResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">{t.noResources}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}