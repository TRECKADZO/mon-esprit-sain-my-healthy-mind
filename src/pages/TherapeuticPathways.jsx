import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Sparkles, Target, Play, CheckCircle, Lock, Clock, 
  TrendingUp, BookOpen, Zap, Heart, Brain, Moon,
  Coffee, Dumbbell, Users, ArrowLeft, ChevronRight,
  Award, Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- Custom Components (PLACEHOLDERS for full functionality as requested) ---
// These components provide animations and interactivity as implied by the outline.
// A real application would likely have these defined in separate files.

/**
 * PageTransition component for animating page entries and exits.
 * Uses framer-motion for smooth transitions.
 * @param {object} props - Component props.
 * @param {React.ReactNode} props.children - The content to be animated.
 * @param {'fade' | 'slideUp'} [props.variant='fade'] - The type of animation.
 */
const PageTransition = ({ children, variant = "fade" }) => {
  const variants = {
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 }
    },
    slideUp: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: 20 }
    }
  };
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants[variant]}
        transition={{ duration: 0.3 }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

/**
 * PullToRefresh component. This is a simplified placeholder.
 * A real pull-to-refresh would involve touch/scroll listeners and state management for refresh indicators.
 * For the purpose of providing a functional file, it just renders children and passes the onRefresh prop.
 * @param {object} props - Component props.
 * @param {React.ReactNode} props.children - The content to be wrapped.
 * @param {function} props.onRefresh - Function to call when refresh is triggered.
 */
const PullToRefresh = ({ children, onRefresh }) => {
  // In a real implementation, you'd add touch/scroll event listeners
  // to detect a "pull down" gesture and trigger `onRefresh`.
  // For this placeholder, it just renders children.
  return (
    <div className="relative">
      {children}
      {/* Example: <button onClick={onRefresh}>Manual Refresh (for placeholder)</button> */}
    </div>
  );
};

/**
 * ScaleIn component for animating elements to scale into view.
 * @param {object} props - Component props.
 * @param {React.ReactNode} props.children - The content to be animated.
 * @param {number} [props.delay=0] - Delay before the animation starts.
 */
const ScaleIn = ({ children, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

/**
 * ListItemTransition component for animating list items.
 * @param {object} props - Component props.
 * @param {React.ReactNode} props.children - The list item content.
 * @param {number} props.index - The index of the item for staggered animations.
 */
const ListItemTransition = ({ children, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 + 0.3, duration: 0.4, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

/**
 * PressableCard component for adding press animations and an onClick handler to cards.
 * @param {object} props - Component props.
 * @param {React.ReactNode} props.children - The card content.
 * @param {function} props.onPress - Function to call on press/click.
 */
const PressableCard = ({ children, onPress }) => {
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onPress}
      className="cursor-pointer"
    >
      {children}
    </motion.div>
  );
};
// --- End Custom Components ---

const translations = {
  fr: {
    title: "Parcours Thérapeutiques",
    subtitle: "Programmes guidés pour atteindre vos objectifs",
    recommended: "Recommandé pour vous",
    myPathways: "Mes parcours",
    allPathways: "Tous les parcours",
    discover: "Découvrir",
    start: "Commencer",
    continue: "Continuer",
    completed: "Complété",
    inProgress: "En cours",
    notStarted: "Non démarré",
    paused: "En pause",
    weeks: "semaines",
    steps: "étapes",
    modules: "modules",
    exercises: "exercices",
    noPathways: "Aucun parcours actif",
    exploreRecommendations: "Explorer les parcours",
    viewDetails: "Voir les détails",
    difficulty: {
      beginner: "Débutant",
      intermediate: "Intermédiaire", 
      advanced: "Avancé"
    },
    categories: {
      stress: "Gestion du stress",
      sleep: "Amélioration du sommeil",
      anxiety: "Anxiété",
      depression: "Dépression",
      confidence: "Confiance en soi",
      relationships: "Relations",
      productivity: "Productivité",
      mindfulness: "Pleine conscience"
    },
    pathwayTypes: {
      education: "Éducatif",
      practice: "Pratique",
      mixed: "Mixte"
    }
  },
  en: {
    title: "Therapeutic Pathways",
    subtitle: "Guided programs to achieve your goals",
    recommended: "Recommended for you",
    myPathways: "My pathways",
    allPathways: "All pathways",
    discover: "Discover",
    start: "Start",
    continue: "Continue",
    completed: "Completed",
    inProgress: "In progress",
    notStarted: "Not started",
    paused: "Paused",
    weeks: "weeks",
    steps: "steps",
    modules: "modules",
    exercises: "exercises",
    noPathways: "No active pathways",
    exploreRecommendations: "Explore pathways",
    viewDetails: "View details",
    difficulty: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced"
    },
    categories: {
      stress: "Stress management",
      sleep: "Sleep improvement",
      anxiety: "Anxiety",
      depression: "Depression",
      confidence: "Self-confidence",
      relationships: "Relationships",
      productivity: "Productivity",
      mindfulness: "Mindfulness"
    },
    pathwayTypes: {
      education: "Educational",
      practice: "Practice",
      mixed: "Mixed"
    }
  }
};

// Parcours prédéfinis avec contenu complet
const predefinedPathways = [
  {
    id: "stress-management",
    title_fr: "Maîtrise du Stress",
    title_en: "Stress Mastery",
    description_fr: "Apprenez à gérer votre stress au quotidien avec des techniques éprouvées",
    description_en: "Learn to manage your daily stress with proven techniques",
    category: "stress",
    difficulty: "beginner",
    duration_weeks: 4,
    total_modules: 8,
    total_exercises: 16,
    icon: Zap,
    gradient: "from-orange-400 to-red-500",
    modules: [
      {
        title_fr: "Comprendre le stress",
        title_en: "Understanding stress",
        type: "education",
        duration: 15
      },
      {
        title_fr: "Respiration consciente",
        title_en: "Conscious breathing",
        type: "practice", 
        duration: 10
      },
      {
        title_fr: "Gestion des pensées",
        title_en: "Thought management",
        type: "education",
        duration: 20
      },
      {
        title_fr: "Méditation guidée",
        title_en: "Guided meditation",
        type: "practice",
        duration: 15
      }
    ]
  },
  {
    id: "sleep-improvement",
    title_fr: "Sommeil Réparateur",
    title_en: "Restorative Sleep",
    description_fr: "Améliorez la qualité de votre sommeil avec un programme sur mesure",
    description_en: "Improve your sleep quality with a tailored program",
    category: "sleep",
    difficulty: "beginner",
    duration_weeks: 3,
    total_modules: 6,
    total_exercises: 12,
    icon: Moon,
    gradient: "from-indigo-400 to-purple-500",
    modules: [
      {
        title_fr: "Hygiène du sommeil",
        title_en: "Sleep hygiene",
        type: "education",
        duration: 15
      },
      {
        title_fr: "Routine du soir",
        title_en: "Evening routine",
        type: "practice",
        duration: 10
      }
    ]
  },
  {
    id: "mindfulness-basics",
    title_fr: "Pleine Conscience",
    title_en: "Mindfulness Basics",
    description_fr: "Découvrez la pleine conscience et ses bienfaits sur votre bien-être",
    description_en: "Discover mindfulness and its benefits for your well-being",
    category: "mindfulness",
    difficulty: "beginner",
    duration_weeks: 6,
    total_modules: 12,
    total_exercises: 24,
    icon: Brain,
    gradient: "from-purple-400 to-pink-500",
    modules: []
  },
  {
    id: "confidence-building",
    title_fr: "Confiance en Soi",
    title_en: "Building Confidence",
    description_fr: "Développez votre confiance et votre estime de soi progressivement",
    description_en: "Gradually develop your confidence and self-esteem",
    category: "confidence",
    difficulty: "intermediate",
    duration_weeks: 8,
    total_modules: 10,
    total_exercises: 20,
    icon: Award,
    gradient: "from-yellow-400 to-orange-500",
    modules: []
  },
  {
    id: "anxiety-management",
    title_fr: "Gérer l'Anxiété",
    title_en: "Managing Anxiety",
    description_fr: "Techniques pratiques pour réduire l'anxiété au quotidien",
    description_en: "Practical techniques to reduce daily anxiety",
    category: "anxiety",
    difficulty: "intermediate",
    duration_weeks: 6,
    total_modules: 9,
    total_exercises: 18,
    icon: Heart,
    gradient: "from-pink-400 to-rose-500",
    modules: []
  },
  {
    id: "productivity-focus",
    title_fr: "Productivité & Focus",
    title_en: "Productivity & Focus",
    description_fr: "Améliorez votre concentration et votre efficacité",
    description_en: "Improve your concentration and efficiency",
    category: "productivity",
    difficulty: "beginner",
    duration_weeks: 4,
    total_modules: 8,
    total_exercises: 16,
    icon: Target,
    gradient: "from-blue-400 to-cyan-500",
    modules: []
  }
];

export default function TherapeuticPathways() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const pathwayId = searchParams.get("pathway");
  const selectedPathway = pathwayId ? predefinedPathways.find(p => p.id === pathwayId) : null;
  const [filter, setFilter] = useState("all");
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

  const { data: userPathways } = useQuery({
    queryKey: ['therapeuticPathways'],
    queryFn: () => base44.entities.TherapeuticPathway.list('-created_date'),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const startPathwayMutation = useMutation({
    mutationFn: async (pathway) => {
      return await base44.entities.TherapeuticPathway.create({
        title: language === "fr" ? pathway.title_fr : pathway.title_en,
        description: language === "fr" ? pathway.description_fr : pathway.description_en,
        target_goals: [pathway.category],
        difficulty_level: pathway.difficulty,
        estimated_duration_weeks: pathway.duration_weeks,
        total_steps: pathway.total_modules,
        current_step: 0,
        completion_percentage: 0,
        status: "in_progress"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapeuticPathways'] });
    }
  });

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['therapeuticPathways'] });
  };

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

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'beginner': return 'bg-green-100 text-green-700';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700';
      case 'advanced': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredPredefined = filter === "all" 
    ? predefinedPathways 
    : predefinedPathways.filter(p => p.category === filter);

  if (selectedPathway) {
    const pathway = selectedPathway;
    const Icon = pathway.icon;
    
    return (
      <PageTransition variant="slideUp">
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8 safe-bottom">
          <div className="max-w-5xl mx-auto">
            <Button
              variant="ghost"
              onClick={() => setSearchParams({})}
              className="mb-6 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>

            <Card className="border-none shadow-2xl overflow-hidden">
              <div className={`bg-gradient-to-r ${pathway.gradient} p-8 text-white`}>
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold mb-2">
                      {language === "fr" ? pathway.title_fr : pathway.title_en}
                    </h1>
                    <p className="text-white/90 text-lg">
                      {language === "fr" ? pathway.description_fr : pathway.description_en}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Badge className="bg-white/20 text-white border-white/30">
                    <Clock className="w-3 h-3 mr-1" />
                    {pathway.duration_weeks} {t.weeks}
                  </Badge>
                  <Badge className="bg-white/20 text-white border-white/30">
                    <BookOpen className="w-3 h-3 mr-1" />
                    {pathway.total_modules} {t.modules}
                  </Badge>
                  <Badge className="bg-white/20 text-white border-white/30">
                    <Dumbbell className="w-3 h-3 mr-1" />
                    {pathway.total_exercises} {t.exercises}
                  </Badge>
                  <Badge className="bg-white/20 text-white border-white/30">
                    {t.difficulty[pathway.difficulty]}
                  </Badge>
                </div>
              </div>

              <CardContent className="p-8">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Programme</h2>
                  <div className="space-y-3">
                    {pathway.modules.map((module, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                      >
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900">
                            {language === "fr" ? module.title_fr : module.title_en}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {t.pathwayTypes[module.type]}
                            </Badge>
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {module.duration} min
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </motion.div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => startPathwayMutation.mutate(pathway)}
                  disabled={startPathwayMutation.isPending}
                  className={`w-full bg-gradient-to-r ${pathway.gradient} text-white text-lg py-6`}
                >
                  <Play className="w-5 h-5 mr-2" />
                  {startPathwayMutation.isPending ? "Démarrage..." : t.start}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                  <Sparkles className="w-10 h-10 text-purple-500" />
                  {t.title}
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            {/* Mes Parcours Actifs */}
            {userPathways.length > 0 && (
              <ScaleIn delay={0.1}>
                <Card className="border-none shadow-xl mb-8 overflow-hidden">
                  <CardHeader>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <TrendingUp className="w-6 h-6 text-blue-500" />
                      {t.myPathways}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {userPathways.map((pathway) => {
                        const StatusIcon = getStatusIcon(pathway.status);
                        return (
                          <Card key={pathway.id} className="border-none shadow-lg">
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between mb-4">
                                <h3 className="font-bold text-lg text-gray-900">{pathway.title}</h3>
                                <Badge className={getStatusColor(pathway.status)}>
                                  <StatusIcon className="w-3 h-3 mr-1" />
                                  {t[pathway.status.replace('_', '')]}
                                </Badge>
                              </div>
                              
                              <div className="space-y-2 mb-4">
                                <div className="flex items-center justify-between text-sm text-gray-600">
                                  <span>{pathway.current_step}/{pathway.total_steps} {t.steps}</span>
                                  <span>{pathway.completion_percentage}%</span>
                                </div>
                                <Progress value={pathway.completion_percentage} className="h-2" />
                              </div>

                              <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                                {t.continue}
                              </Button>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </ScaleIn>
            )}

            {/* Filtres */}
            <ScaleIn delay={0.2}>
              <div className="flex flex-wrap gap-2 mb-6 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
                <Button
                  variant={filter === "all" ? "default" : "outline"}
                  onClick={() => setFilter("all")}
                  className={`${filter === "all" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : ""} active:scale-95 flex-shrink-0`}
                >
                  {t.allPathways}
                </Button>
                {Object.entries(t.categories).map(([key, label]) => (
                  <Button
                    key={key}
                    variant={filter === key ? "default" : "outline"}
                    onClick={() => setFilter(key)}
                    className={`${filter === key ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : ""} active:scale-95 flex-shrink-0`}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </ScaleIn>

            {/* Parcours Disponibles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPredefined.map((pathway, index) => {
                const Icon = pathway.icon;
                return (
                  <ListItemTransition key={pathway.id} index={index}>
                    <PressableCard onPress={() => setSearchParams({ pathway: pathway.id })}>
                      <Card className="border-none shadow-lg hover:shadow-xl transition-all group overflow-hidden card-pressable h-full">
                        <div className={`h-2 bg-gradient-to-r ${pathway.gradient}`} />
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4 mb-4">
                            <div className={`w-12 h-12 bg-gradient-to-br ${pathway.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-lg text-gray-900 mb-1 group-hover:text-purple-600 transition-colors">
                                {language === "fr" ? pathway.title_fr : pathway.title_en}
                              </h3>
                              <Badge className={getDifficultyColor(pathway.difficulty)}>
                                {t.difficulty[pathway.difficulty]}
                              </Badge>
                            </div>
                          </div>

                          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                            {language === "fr" ? pathway.description_fr : pathway.description_en}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-4">
                            <Badge variant="outline" className="text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              {pathway.duration_weeks} {t.weeks}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <BookOpen className="w-3 h-3 mr-1" />
                              {pathway.total_modules} {t.modules}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <Dumbbell className="w-3 h-3 mr-1" />
                              {pathway.total_exercises} {t.exercises}
                            </Badge>
                          </div>

                          <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white group-hover:opacity-90 transition-opacity">
                            {t.viewDetails}
                            <ChevronRight className="w-4 h-4 ml-2" />
                          </Button>
                        </CardContent>
                      </Card>
                    </PressableCard>
                  </ListItemTransition>
                );
              })}
            </div>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}