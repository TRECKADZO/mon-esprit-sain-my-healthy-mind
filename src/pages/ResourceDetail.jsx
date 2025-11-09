import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  ExternalLink, 
  BookOpen, 
  Video, 
  FileText, 
  Headphones,
  Calendar,
  User,
  Share2,
  Bookmark,
  Heart
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    back: "Retour aux ressources",
    publishedOn: "Publié le",
    by: "Par",
    category: "Catégorie",
    type: "Type",
    tags: "Mots-clés",
    share: "Partager",
    bookmark: "Sauvegarder",
    like: "J'aime",
    readMore: "Lire l'article complet",
    watch: "Regarder la vidéo",
    listen: "Écouter",
    download: "Télécharger le PDF",
    visit: "Visiter le site",
    relatedResources: "Ressources similaires",
    noResource: "Ressource non trouvée",
    loading: "Chargement...",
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
    back: "Back to resources",
    publishedOn: "Published on",
    by: "By",
    category: "Category",
    type: "Type",
    tags: "Tags",
    share: "Share",
    bookmark: "Bookmark",
    like: "Like",
    readMore: "Read full article",
    watch: "Watch video",
    listen: "Listen",
    download: "Download PDF",
    visit: "Visit website",
    relatedResources: "Related resources",
    noResource: "Resource not found",
    loading: "Loading...",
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

const typeIcons = {
  article: FileText,
  video: Video,
  audio: Headphones,
  pdf: FileText,
  tool: BookOpen,
  course: BookOpen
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

export default function ResourceDetail() {
  const [language, setLanguage] = useState("fr");
  const [resourceId, setResourceId] = useState(null);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: allResources, isLoading } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setResourceId(id);
  }, []);

  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const resource = allResources.find(r => r.id === resourceId);
  const relatedResources = resource 
    ? allResources.filter(r => r.id !== resource.id && r.category === resource.category).slice(0, 3)
    : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t.noResource}</h1>
          <Button onClick={() => window.history.back()} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>
        </div>
      </div>
    );
  }

  const title = language === "fr" ? resource.title_fr : resource.title_en;
  const description = language === "fr" ? resource.description_fr : resource.description_en;
  const Icon = typeIcons[resource.type] || BookOpen;
  const categoryColor = categoryColors[resource.category] || categoryColors.general;

  const getActionButton = () => {
    const actions = {
      article: { text: t.readMore, icon: ExternalLink },
      video: { text: t.watch, icon: Video },
      audio: { text: t.listen, icon: Headphones },
      pdf: { text: t.download, icon: FileText },
      tool: { text: t.visit, icon: ExternalLink },
      course: { text: t.visit, icon: ExternalLink }
    };

    const action = actions[resource.type] || actions.article;

    return (
      <Button
        size="lg"
        onClick={() => window.open(resource.url, '_blank')}
        className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-90 text-white text-lg px-8 py-6 shadow-xl"
      >
        {action.text}
        {React.createElement(action.icon, { className: "w-5 h-5 ml-2" })}
      </Button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => window.history.back()}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.back}
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-none shadow-2xl overflow-hidden">
            <div className={`h-2 bg-gradient-to-r ${categoryColor}`}></div>
            
            <CardHeader className="space-y-6 p-8 md:p-12">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${categoryColor} rounded-2xl flex items-center justify-center shadow-lg`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <Badge className="mb-2">{t.types[resource.type]}</Badge>
                      <Badge variant="outline">{t.categories[resource.category]}</Badge>
                    </div>
                  </div>
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                    {title}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {t.publishedOn} {format(new Date(resource.created_date), "d MMMM yyyy", { locale })}
                </div>
              </div>

              <p className="text-xl text-gray-700 leading-relaxed">
                {description}
              </p>

              {resource.tags && resource.tags.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3">{t.tags}</p>
                  <div className="flex flex-wrap gap-2">
                    {resource.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-sm">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-6 flex flex-col sm:flex-row gap-4">
                {getActionButton()}
                <div className="flex gap-3">
                  <Button variant="outline" size="lg">
                    <Bookmark className="w-5 h-5" />
                  </Button>
                  <Button variant="outline" size="lg">
                    <Heart className="w-5 h-5" />
                  </Button>
                  <Button variant="outline" size="lg">
                    <Share2 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        </motion.div>

        {relatedResources.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              {t.relatedResources}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedResources.map((related) => {
                const relatedTitle = language === "fr" ? related.title_fr : related.title_en;
                const relatedIcon = typeIcons[related.type] || BookOpen;
                const relatedColor = categoryColors[related.category] || categoryColors.general;

                return (
                  <motion.div
                    key={related.id}
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card 
                      className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer h-full"
                      onClick={() => {
                        const urlParams = new URLSearchParams(window.location.search);
                        urlParams.set('id', related.id);
                        window.location.search = urlParams.toString();
                      }}
                    >
                      <CardHeader>
                        <div className={`w-12 h-12 bg-gradient-to-br ${relatedColor} rounded-xl flex items-center justify-center mb-3 shadow-lg`}>
                          {React.createElement(relatedIcon, { className: "w-6 h-6 text-white" })}
                        </div>
                        <CardTitle className="text-lg font-bold text-gray-900 line-clamp-2">
                          {relatedTitle}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Badge variant="secondary" className="text-xs">
                          {t.categories[related.category]}
                        </Badge>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}