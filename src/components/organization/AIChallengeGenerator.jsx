import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, ChevronRight, Target, Users, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";

const translations = {
  fr: {
    title: "Assistant IA pour les défis",
    subtitle: "Générez des défis personnalisés pour votre entreprise",
    generate: "Générer des suggestions",
    generating: "Génération en cours...",
    suggestions: "Suggestions de défis",
    useThis: "Utiliser ce défi",
    category: "Catégorie",
    points: "Points",
    target: "Objectif",
    duration: "Durée",
    days: "jours",
    error: "Erreur lors de la génération",
    noSuggestions: "Aucune suggestion pour le moment"
  },
  en: {
    title: "AI Challenge Assistant",
    subtitle: "Generate personalized challenges for your company",
    generate: "Generate suggestions",
    generating: "Generating...",
    suggestions: "Challenge suggestions",
    useThis: "Use this challenge",
    category: "Category",
    points: "Points",
    target: "Target",
    duration: "Duration",
    days: "days",
    error: "Error generating suggestions",
    noSuggestions: "No suggestions at the moment"
  }
};

const categoryColors = {
  physical: "from-blue-500 to-cyan-500",
  mental: "from-purple-500 to-pink-500",
  nutrition: "from-green-500 to-emerald-500",
  sleep: "from-indigo-500 to-blue-500",
  social: "from-orange-500 to-red-500",
  mindfulness: "from-violet-500 to-purple-500"
};

const categoryTranslations = {
  fr: {
    physical: "Physique",
    mental: "Mental",
    nutrition: "Nutrition",
    sleep: "Sommeil",
    social: "Social",
    mindfulness: "Pleine conscience"
  },
  en: {
    physical: "Physical",
    mental: "Mental",
    nutrition: "Nutrition",
    sleep: "Sleep",
    social: "Social",
    mindfulness: "Mindfulness"
  }
};

export default function AIChallengeGenerator({ organization, onSelectChallenge, language = "fr" }) {
  const [suggestions, setSuggestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const t = translations[language];
  const catT = categoryTranslations[language];

  const generateSuggestions = async () => {
    setIsGenerating(true);
    try {
      const industryMap = {
        fr: {
          technology: "technologie",
          healthcare: "santé",
          finance: "finance",
          education: "éducation",
          manufacturing: "industrie manufacturière",
          retail: "commerce de détail",
          services: "services",
          other: "autre"
        },
        en: {
          technology: "technology",
          healthcare: "healthcare",
          finance: "finance",
          education: "education",
          manufacturing: "manufacturing",
          retail: "retail",
          services: "services",
          other: "other"
        }
      };

      const industryText = industryMap[language][organization.industry] || organization.industry;
      const sizeText = organization.employee_count_range || `${organization.employee_count} employés`;

      const prompt = language === 'fr' 
        ? `Tu es un expert en bien-être au travail, gamification et programmes de santé corporate AVANCÉS.

Génère 4 défis de bien-être INNOVANTS et PERSONNALISÉS pour:
- Secteur: ${industryText}
- Taille: ${sizeText}
- Entreprise: ${organization.company_name}

CRITÈRES IMPORTANTS:
✅ Varier les types: au moins 1 défi par équipe, 1 récurrent pour créer des habitudes
✅ Différents niveaux de difficulté (facile/moyen/difficile)
✅ Jalons intermédiaires pour maintenir l'engagement
✅ Récompenses granulaires (points de base + bonus)
✅ Adaptation au secteur (ex: tech = pauses écran, finance = gestion stress)

Pour CHAQUE défi, fournis:
- title_fr: Nom créatif et engageant (max 60 caractères)
- title_en: Traduction anglaise
- description_fr: Description détaillée avec bénéfices (150-200 caractères)
- description_en: Traduction anglaise
- category: [physical, mental, nutrition, sleep, social, mindfulness]
- difficulty: [easy, medium, hard]
- type: weekly ou monthly
- points_reward: 30-150 selon difficulté
- bonus_points: 10-50 pour performances exceptionnelles
- target_value: Objectif chiffré challengeant mais réaliste
- target_unit: Unité appropriée
- duration: 7, 14, 21 ou 30 jours
- is_recurring: true/false (pour créer des habitudes)
- recurrence_frequency: "weekly" ou "monthly" si recurring
- is_team_challenge: true/false (collaboration d'équipe)
- team_size: 3-6 si team challenge
- milestones: array de 2-3 jalons [{value: number, label: string, reward_points: number}]

EXEMPLE de jalons:
[
  {value: 3000, label: "Bon départ", reward_points: 10},
  {value: 7000, label: "En bonne voie", reward_points: 15},
  {value: 10000, label: "Objectif atteint!", reward_points: 25}
]

Retourne des défis VARIÉS et ENGAGEANTS adaptés à ${organization.company_name}.`
        : `You are an expert in corporate wellness, gamification and ADVANCED health programs.

Generate 4 INNOVATIVE and PERSONALIZED wellness challenges for:
- Industry: ${industryText}
- Size: ${sizeText}
- Company: ${organization.company_name}

IMPORTANT CRITERIA:
✅ Vary types: at least 1 team challenge, 1 recurring to build habits
✅ Different difficulty levels (easy/medium/hard)
✅ Intermediate milestones to maintain engagement
✅ Granular rewards (base points + bonus)
✅ Industry adaptation (e.g., tech = screen breaks, finance = stress management)

For EACH challenge, provide:
- title_fr: Creative engaging name in French (max 60 chars)
- title_en: English translation
- description_fr: Detailed description with benefits in French (150-200 chars)
- description_en: English translation
- category: [physical, mental, nutrition, sleep, social, mindfulness]
- difficulty: [easy, medium, hard]
- type: weekly or monthly
- points_reward: 30-150 based on difficulty
- bonus_points: 10-50 for exceptional performance
- target_value: Challenging but realistic target
- target_unit: Appropriate unit
- duration: 7, 14, 21 or 30 days
- is_recurring: true/false (to build habits)
- recurrence_frequency: "weekly" or "monthly" if recurring
- is_team_challenge: true/false (team collaboration)
- team_size: 3-6 if team challenge
- milestones: array of 2-3 milestones [{value: number, label: string, reward_points: number}]

MILESTONE EXAMPLE:
[
  {value: 3000, label: "Good start", reward_points: 10},
  {value: 7000, label: "On track", reward_points: 15},
  {value: 10000, label: "Goal reached!", reward_points: 25}
]

Return VARIED and ENGAGING challenges adapted for ${organization.company_name}.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            challenges: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title_fr: { type: "string" },
                  title_en: { type: "string" },
                  description_fr: { type: "string" },
                  description_en: { type: "string" },
                  category: { type: "string" },
                  difficulty: { type: "string" },
                  type: { type: "string" },
                  points_reward: { type: "number" },
                  bonus_points: { type: "number" },
                  target_value: { type: "number" },
                  target_unit: { type: "string" },
                  duration: { type: "number" },
                  is_recurring: { type: "boolean" },
                  recurrence_frequency: { type: "string" },
                  is_team_challenge: { type: "boolean" },
                  team_size: { type: "number" },
                  milestones: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        value: { type: "number" },
                        label: { type: "string" },
                        reward_points: { type: "number" }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      });

      setSuggestions(response.challenges || []);
    } catch (error) {
      console.error("Error generating suggestions:", error);
      toast.error(t.error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-lg">{t.title}</p>
              <p className="text-sm font-normal text-gray-600">{t.subtitle}</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            onClick={generateSuggestions}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t.generating}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                {t.generate}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            {t.suggestions}
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {suggestions.map((challenge, index) => (
              <Card key={index} className="border-none shadow-lg hover:shadow-xl transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${categoryColors[challenge.category]} rounded-xl flex items-center justify-center shadow-md`}>
                        <Target className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-base">
                          {language === 'fr' ? challenge.title_fr : challenge.title_en}
                        </CardTitle>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {catT[challenge.category]}
                          </Badge>
                          {challenge.difficulty && (
                            <Badge variant="outline" className="text-xs">
                              {challenge.difficulty === 'easy' ? '⭐' : challenge.difficulty === 'medium' ? '⭐⭐' : '⭐⭐⭐'}
                            </Badge>
                          )}
                          {challenge.is_recurring && (
                            <Badge className="bg-purple-100 text-purple-800 text-xs">
                              🔄 {language === 'fr' ? 'Récurrent' : 'Recurring'}
                            </Badge>
                          )}
                          {challenge.is_team_challenge && (
                            <Badge className="bg-blue-100 text-blue-800 text-xs">
                              👥 {language === 'fr' ? 'Équipe' : 'Team'}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">
                    {language === 'fr' ? challenge.description_fr : challenge.description_en}
                  </p>

                  {challenge.milestones && challenge.milestones.length > 0 && (
                    <div className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 space-y-1">
                      <p className="font-semibold mb-2">🎯 {language === 'fr' ? 'Jalons:' : 'Milestones:'}</p>
                      {challenge.milestones.map((m, i) => (
                        <div key={i} className="flex justify-between items-center">
                          <span>{m.label}</span>
                          <Badge variant="secondary" className="text-xs">
                            +{m.reward_points} pts
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 py-3 border-t border-b">
                    <div className="text-center">
                      <Target className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-sm font-bold text-gray-900">{challenge.target_value}</p>
                      <p className="text-xs text-gray-500">{challenge.target_unit}</p>
                    </div>
                    <div className="text-center">
                      <TrendingUp className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-sm font-bold text-gray-900">{challenge.points_reward}</p>
                      {challenge.bonus_points > 0 && (
                        <p className="text-xs text-green-600">+{challenge.bonus_points} bonus</p>
                      )}
                      <p className="text-xs text-gray-500">{t.points}</p>
                    </div>
                    <div className="text-center">
                      <Users className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-sm font-bold text-gray-900">{challenge.duration}</p>
                      <p className="text-xs text-gray-500">{t.days}</p>
                    </div>
                  </div>

                  <Button
                    onClick={() => onSelectChallenge(challenge)}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    {t.useThis}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}