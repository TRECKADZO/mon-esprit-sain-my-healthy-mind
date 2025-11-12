import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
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
  Share2
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    backToResources: "Retour aux ressources",
    readFullArticle: "Lire l'article complet",
    watchVideo: "Regarder la vidéo",
    listenAudio: "Écouter l'audio",
    share: "Partager",
    duration: "Durée",
    minutes: "minutes",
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
    backToResources: "Back to resources",
    readFullArticle: "Read full article",
    watchVideo: "Watch video",
    listenAudio: "Listen to audio",
    share: "Share",
    duration: "Duration",
    minutes: "minutes",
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
  article: BookOpen,
  video: Video,
  audio: Headphones,
  exercise: Heart,
  meditation: Heart
};

export default function ResourceDetail() {
  const [language, setLanguage] = useState("fr");
  const urlParams = new URLSearchParams(window.location.search);
  const resourceId = urlParams.get('id');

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
  const resource = resources.find(r => r.id === resourceId);

  if (!resource) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8 flex items-center justify-center">
        <Card className="border-none shadow-2xl max-w-md">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.resourceNotFound}</h2>
            <Button
              onClick={() => window.location.href = '/Resources'}
              className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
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
        default:
          return { text: t.readFullArticle, icon: ExternalLink };
      }
    }
    return null;
  };

  const actionButton = getActionButton();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => window.location.href = '/Resources'}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.backToResources}
        </Button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-none shadow-2xl mb-6">
            {resource.thumbnail_url && (
              <div className="w-full h-64 md:h-96 overflow-hidden rounded-t-2xl">
                <img 
                  src={resource.thumbnail_url}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <CardHeader>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                      <Icon className="w-3 h-3 mr-1" />
                      {t.types[resource.type]}
                    </Badge>
                    <Badge variant="outline">
                      {t.categories[resource.category]}
                    </Badge>
                    {resource.difficulty && (
                      <Badge variant="secondary">
                        {t.difficulties[resource.difficulty]}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    {title}
                  </CardTitle>
                  <p className="text-lg text-gray-600">{description}</p>
                </div>
              </div>

              {resource.duration_minutes && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{resource.duration_minutes} {t.minutes}</span>
                </div>
              )}
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Content */}
              {content && (
                <div className="prose prose-lg max-w-none">
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-base">
                    {content}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                {actionButton && resource.media_url && (
                  <Button
                    onClick={() => window.open(resource.media_url, '_blank')}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white h-12 text-lg"
                  >
                    <actionButton.icon className="w-5 h-5 mr-2" />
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
                  className="h-12"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  {t.share}
                </Button>
              </div>

              {/* Tags */}
              {resource.tags && resource.tags.length > 0 && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">Mots-clés</h3>
                  <div className="flex flex-wrap gap-2">
                    {resource.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">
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
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  {t.relatedResources}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                          className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer h-full"
                          onClick={() => window.location.href = `/ResourceDetail?id=${related.id}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                <RelatedIcon className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm text-gray-900 line-clamp-2 mb-1">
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