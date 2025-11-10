import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Target, Play, CheckCircle, Lock, Clock, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import PathwayDetail from "../components/pathways/PathwayDetail";
import AIPathwayRecommendation from "../components/pathways/AIPathwayRecommendation";

const translations = {
  fr: {
    title: "Parcours Thérapeutiques",
    subtitle: "Guidé par l'IA, adapté à vous",
    recommended: "Recommandé pour vous",
    myPathways: "Mes parcours",
    discover: "Découvrir",
    start: "Commencer",
    continue: "Continuer",
    completed: "Complété",
    inProgress: "En cours",
    notStarted: "Non démarré",
    weeks: "semaines",
    steps: "étapes",
    noPathways: "Aucun parcours actif",
    exploreRecommendations: "Explorer les recommandations"
  },
  en: {
    title: "Therapeutic Pathways",
    subtitle: "AI-guided, tailored to you",
    recommended: "Recommended for you",
    myPathways: "My pathways",
    discover: "Discover",
    start: "Start",
    continue: "Continue",
    completed: "Completed",
    inProgress: "In progress",
    notStarted: "Not started",
    weeks: "weeks",
    steps: "steps",
    noPathways: "No active pathways",
    exploreRecommendations: "Explore recommendations"
  }
};

export default function TherapeuticPathways() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [selectedPathway, setSelectedPathway] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: pathways } = useQuery({
    queryKey: ['therapeuticPathways'],
    queryFn: () => base44.entities.TherapeuticPathway.list('-created_date'),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'paused': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return CheckCircle;
      case 'in_progress': return TrendingUp;
      case 'paused': return Clock;
      default: return Lock;
    }
  };

  if (selectedPathway) {
    return (
      <PathwayDetail
        pathway={selectedPathway}
        language={language}
        onBack={() => setSelectedPathway(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Sparkles className="w-10 h-10 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* AI Recommendations */}
        <div className="mb-8">
          <AIPathwayRecommendation language={language} user={user} />
        </div>

        {/* My Pathways */}
        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">{t.myPathways}</CardTitle>
          </CardHeader>
          <CardContent>
            {pathways.length === 0 ? (
              <div className="text-center py-12">
                <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400 text-lg mb-4">{t.noPathways}</p>
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t.exploreRecommendations}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pathways.map((pathway, index) => {
                  const StatusIcon = getStatusIcon(pathway.status);
                  return (
                    <motion.div
                      key={pathway.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setSelectedPathway(pathway)}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-gray-900 mb-2">{pathway.title}</h3>
                              <p className="text-sm text-gray-600 line-clamp-2 mb-3">{pathway.description}</p>
                            </div>
                            <Badge className={getStatusColor(pathway.status)}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {t[pathway.status.replace('_', '')]}
                            </Badge>
                          </div>

                          <div className="space-y-3 mb-4">
                            <div className="flex flex-wrap gap-1">
                              {pathway.target_goals?.slice(0, 3).map((goal, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">{goal}</Badge>
                              ))}
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-sm text-gray-600">
                                <span>{pathway.current_step}/{pathway.total_steps} {t.steps}</span>
                                <span>{pathway.completion_percentage}%</span>
                              </div>
                              <Progress value={pathway.completion_percentage} className="h-2" />
                            </div>

                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {pathway.estimated_duration_weeks} {t.weeks}
                              </span>
                              <Badge variant="outline" className="text-xs">{pathway.difficulty_level}</Badge>
                            </div>
                          </div>

                          <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                            {pathway.status === 'not_started' && <Play className="w-4 h-4 mr-2" />}
                            {pathway.status === 'not_started' ? t.start : t.continue}
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}