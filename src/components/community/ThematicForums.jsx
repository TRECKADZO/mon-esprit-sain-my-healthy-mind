import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, 
  Heart, 
  Brain,
  Shield,
  Users,
  Sparkles,
  HelpCircle,
  Briefcase,
  TrendingUp,
  ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    title: "Forums Thématiques",
    subtitle: "Explorez les discussions par catégorie",
    discussions: "discussions",
    viewAll: "Voir tout",
    categories: {
      support: {
        name: "Soutien",
        description: "Entraide et réconfort mutuel",
        icon: Heart
      },
      experiences: {
        name: "Partage d'expériences",
        description: "Témoignages et récits personnels",
        icon: Users
      },
      exercises: {
        name: "Exercices pratiques",
        description: "Méditation, respiration, relaxation",
        icon: Sparkles
      },
      anxiety: {
        name: "Anxiété",
        description: "Gestion de l'anxiété au quotidien",
        icon: Brain
      },
      depression: {
        name: "Dépression",
        description: "Soutien et conseils pour la dépression",
        icon: Shield
      },
      stress: {
        name: "Gestion du stress",
        description: "Techniques anti-stress efficaces",
        icon: TrendingUp
      },
      work: {
        name: "Travail & Carrière",
        description: "Équilibre vie pro/perso",
        icon: Briefcase
      },
      questions: {
        name: "Questions & Conseils",
        description: "Posez vos questions à la communauté",
        icon: HelpCircle
      }
    }
  },
  en: {
    title: "Thematic Forums",
    subtitle: "Explore discussions by category",
    discussions: "discussions",
    viewAll: "View all",
    categories: {
      support: {
        name: "Support",
        description: "Mutual help and comfort",
        icon: Heart
      },
      experiences: {
        name: "Share experiences",
        description: "Testimonials and personal stories",
        icon: Users
      },
      exercises: {
        name: "Practical exercises",
        description: "Meditation, breathing, relaxation",
        icon: Sparkles
      },
      anxiety: {
        name: "Anxiety",
        description: "Daily anxiety management",
        icon: Brain
      },
      depression: {
        name: "Depression",
        description: "Support and advice for depression",
        icon: Shield
      },
      stress: {
        name: "Stress management",
        description: "Effective anti-stress techniques",
        icon: TrendingUp
      },
      work: {
        name: "Work & Career",
        description: "Work/life balance",
        icon: Briefcase
      },
      questions: {
        name: "Questions & Advice",
        description: "Ask the community",
        icon: HelpCircle
      }
    }
  }
};

const categoryColors = {
  support: "from-pink-500 to-rose-500",
  experiences: "from-purple-500 to-indigo-500",
  exercises: "from-green-500 to-emerald-500",
  anxiety: "from-blue-500 to-cyan-500",
  depression: "from-indigo-500 to-purple-500",
  stress: "from-orange-500 to-red-500",
  work: "from-amber-500 to-orange-500",
  questions: "from-cyan-500 to-teal-500"
};

export default function ThematicForums({ language = "fr" }) {
  const t = translations[language];

  const { data: posts } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date'),
    initialData: [],
  });

  const getCategoryCount = (category) => {
    return posts.filter(p => p.category === category && p.status === 'published').length;
  };

  const handleCategoryClick = (category) => {
    window.location.href = `${createPageUrl("Community")}?category=${category}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-purple-500" />
            {t.title}
          </h2>
          <p className="text-sm text-gray-600">{t.subtitle}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => window.location.href = createPageUrl("Community")}
        >
          {t.viewAll}
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(t.categories).map(([key, cat], idx) => {
          const Icon = cat.icon;
          const count = getCategoryCount(key);
          
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card 
                className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer overflow-hidden group"
                onClick={() => handleCategoryClick(key)}
              >
                <div className={`h-2 bg-gradient-to-r ${categoryColors[key]}`} />
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 bg-gradient-to-br ${categoryColors[key]} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 mb-1">{cat.name}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-2">{cat.description}</p>
                      <Badge variant="secondary" className="text-xs">
                        {count} {t.discussions}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}