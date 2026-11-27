import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { openExternalUrl } from "@/lib/safeUrl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Video, 
  Headphones, 
  ArrowLeft,
  Clock,
  Star,
  ExternalLink,
  Play,
  Heart,
  Share2,
  Activity,
  FileText,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { useNavigate, useSearchParams } from "react-router-dom";

const translations = {
  fr: {
    backToResources: "Retour",
    readFullArticle: "Lire l'article",
    watchVideo: "Regarder",
    listenAudio: "Écouter",
    openResource: "Ouvrir",
    share: "Partager",
    duration: "Durée",
    minutes: "min",
    difficulty: "Niveau",
    relatedResources: "Ressources similaires",
    resourceNotFound: "Ressource non trouvée",
    difficulties: {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé"
    },
    categories: {
      stress_management: "Gestion du stress",
      anxiety_relief: "Soulagement anxiété",
      depression_support: "Soutien dépression",
      mindfulness: "Pleine conscience",
      breathing_exercises: "Exercices respiration",
      sleep_improvement: "Amélioration sommeil",
      self_care: "Soin de soi",
      crisis_support: "Soutien de crise"
    },
    types: {
      article: "Article",
      video: "Vidéo",
      audio: "Audio",
      exercise: "Exercice",
      meditation: "Méditation"
    }
  },
  en: {
    backToResources: "Back",
    readFullArticle: "Read article",
    watchVideo: "Watch",
    listenAudio: "Listen",
    openResource: "Open",
    share: "Share",
    duration: "Duration",
    minutes: "min",
    difficulty: "Level",
    relatedResources: "Related resources",
    resourceNotFound: "Resource not found",
    difficulties: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced"
    },
    categories: {
      stress_management: "Stress management",
      anxiety_relief: "Anxiety relief",
      depression_support: "Depression support",
      mindfulness: "Mindfulness",
      breathing_exercises: "Breathing exercises",
      sleep_improvement: "Sleep improvement",
      self_care: "Self-care",
      crisis_support: "Crisis support"
    },
    types: {
      article: "Article",
      video: "Video",
      audio: "Audio",
      exercise: "Exercise",
      meditation: "Meditation"
    }
  }
};

const typeIcons = {
  article: FileText,
  video: Video,
  audio: Headphones,
  exercise: Activity,
  meditation: Heart
};

export default function ResourceDetail() {
  const [language, setLanguage] = useState("fr");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const resourceId = searchParams.get("id");

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  // La ressource est chargée directement par son identifiant : plus de dépendance
  // à la liste complète (vide ou pas encore chargée au premier affichage).
  const { data: resource, isLoading: isLoadingResource, isError: isResourceError } = useQuery({
    queryKey: ['resource', resourceId],
    queryFn: () => base44.entities.Resource.get(resourceId),
    enabled: Boolean(resourceId),
    retry: false,
  });

  const { data: resources = [] } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  if (!resourceId || isLoadingResource) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (isResourceError || !resource) {
    return (
      <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 flex items-center justify-center">
        <Card className="border-none shadow-lg max-w-md overflow-hidden">
          <CardContent className="p-8 md:p-12 text-center">
            <BookOpen className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">{t.resourceNotFound}</h2>
            <Button
              onClick={() => navigate('/Resources')}
              className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white h-10 md:h-auto"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t.backToResources}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const title = language === "fr" ? resource.title_fr : resource.title_en;
  const description = language === "fr" ? resource.description_fr : resource.description_en;
  const content = language === "fr" ? resource.content_fr : resource.content_en;
  const Icon = typeIcons[resource.type] || BookOpen;

  const relatedResources = resources
    .filter(r => 
      r.id !== resource.id && 
      (r.category === resource.category || 
       r.tags?.some(tag => resource.tags?.includes(tag)))
    )
    .slice(0, 3);

  const getActionButton = () => {
    if (resource.media_url) {
      switch (resource.type) {
        case 'video':
          return { text: t.watchVideo, icon: Play };
        case 'audio':
          return { text: t.listenAudio, icon: Headphones };
        case 'meditation':
          return { text: t.listenAudio, icon: Play };
        case 'exercise':
          return { text: t.watchVideo, icon: Play };
        default:
          return { text: t.readFullArticle, icon: ExternalLink };
      }
    }
    return null;
  };

  const actionButton = getActionButton();

  return (
    <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate('/Resources')}
          className="mb-4 h-9 text-xs md:text-sm"
          size="sm"
        >
          <ArrowLeft className="w-3 h-3 md:w-4 md:h-4 mr-2" />
          {t.backToResources}
        </Button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-none shadow-lg mb-4 md:mb-6 overflow-hidden">
            {resource.thumbnail_url && (
              <div className="w-full h-48 md:h-96 overflow-hidden">
                <img 
                  src={resource.thumbnail_url}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 mb-3">
                <div className="flex flex-wrap gap-1.5">
                  <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs">
                    <Icon className="w-2.5 h-2.5 mr-1" />
                    {t.types[resource.type]}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {t.categories[resource.category]}
                  </Badge>
                  {resource.difficulty && (
                    <Badge variant="secondary" className="text-xs">
                      {t.difficulties[resource.difficulty]}
                    </Badge>
                  )}
                  {resource.duration_minutes && (
                    <Badge variant="outline" className="text-xs flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {resource.duration_minutes} {t.minutes}
                    </Badge>
                  )}
                </div>
              </div>
              <CardTitle className="text-xl md:text-4xl font-bold text-gray-900 mb-2">
                {title}
              </CardTitle>
              <p className="text-sm md:text-lg text-gray-600">{description}</p>
            </CardHeader>

            <CardContent className="space-y-4 px-3 md:px-6 pb-4 md:pb-6">
              {/* Content */}
              {content && (
                <div className="prose prose-sm md:prose-lg max-w-none">
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-xs md:text-base">
                    {content}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 md:gap-3 pt-4 border-t">
                {actionButton && resource.media_url && (
                  <Button
                    onClick={() => openExternalUrl(resource.media_url)}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white h-11 md:h-12 text-sm md:text-lg active:scale-95"
                  >
                    <actionButton.icon className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                    {actionButton.text}
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: title,
                        text: description,
                        url: window.location.href
                      });
                    }
                  }}
                  className="h-11 md:h-12 text-sm active:scale-95"
                >
                  <Share2 className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                  {t.share}
                </Button>
              </div>

              {/* Tags */}
              {resource.tags && resource.tags.length > 0 && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-2 text-sm md:text-base">Mots-clés</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {resource.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Related Resources */}
          {relatedResources.length > 0 && (
            <Card className="border-none shadow-lg overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base md:text-xl">
                  <Star className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
                  <span className="truncate">{t.relatedResources}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="grid grid-cols-1 gap-3">
                  {relatedResources.map((related, index) => {
                    const relatedTitle = language === "fr" ? related.title_fr : related.title_en;
                    const RelatedIcon = typeIcons[related.type];
                    
                    return (
                      <motion.div
                        key={related.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card 
                          className="border-none shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98 overflow-hidden"
                          onClick={() => navigate(`/ResourceDetail?id=${related.id}`)}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-start gap-2">
                              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                <RelatedIcon className="w-4 h-4 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-xs text-gray-900 line-clamp-2 mb-1">
                                  {relatedTitle}
                                </p>
                                <Badge className="text-xs">{t.types[related.type]}</Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}