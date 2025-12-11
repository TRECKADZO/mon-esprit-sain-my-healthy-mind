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
        ? `Tu es un expert en bien-être au travail et en programmes de santé corporate.

Génère 4 défis de bien-être innovants et adaptés pour une entreprise avec le profil suivant:
- Secteur: ${industryText}
- Taille: ${sizeText}
- Nom: ${organization.company_name}

Les défis doivent être:
1. Adaptés aux contraintes et à la culture du secteur ${industryText}
2. Scalables pour une entreprise de ${sizeText}
3. Mesurables et engageants
4. Variés (physique, mental, nutrition, social, mindfulness, sommeil)

Pour CHAQUE défi, fournis:
- title_fr: Nom accrocheur du défi (max 60 caractères)
- title_en: Traduction anglaise du nom
- description_fr: Description motivante et claire (100-150 caractères)
- description_en: Traduction anglaise
- category: Une parmi [physical, mental, nutrition, sleep, social, mindfulness]
- type: weekly ou monthly
- points_reward: Entre 30 et 100 points
- target_value: Objectif chiffré réaliste
- target_unit: Unité de mesure (pas, minutes, jours, verres, etc.)
- duration: Durée en jours (7, 14, 21 ou 30)

Assure-toi que les défis soient diversifiés et adaptés au contexte de l'entreprise.`
        : `You are an expert in corporate wellness and health programs.

Generate 4 innovative and suitable wellness challenges for a company with the following profile:
- Industry: ${industryText}
- Size: ${sizeText}
- Name: ${organization.company_name}

Challenges should be:
1. Adapted to constraints and culture of ${industryText} industry
2. Scalable for a company of ${sizeText}
3. Measurable and engaging
4. Varied (physical, mental, nutrition, social, mindfulness, sleep)

For EACH challenge, provide:
- title_fr: Catchy challenge name in French (max 60 chars)
- title_en: English translation
- description_fr: Motivating clear description in French (100-150 chars)
- description_en: English translation
- category: One of [physical, mental, nutrition, sleep, social, mindfulness]
- type: weekly or monthly
- points_reward: Between 30 and 100 points
- target_value: Realistic numeric target
- target_unit: Unit of measure (steps, minutes, days, glasses, etc.)
- duration: Duration in days (7, 14, 21 or 30)

Ensure challenges are diverse and adapted to the company context.`;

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
                  type: { type: "string" },
                  points_reward: { type: "number" },
                  target_value: { type: "number" },
                  target_unit: { type: "string" },
                  duration: { type: "number" }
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
                        <Badge variant="outline" className="mt-1 text-xs">
                          {catT[challenge.category]}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">
                    {language === 'fr' ? challenge.description_fr : challenge.description_en}
                  </p>

                  <div className="grid grid-cols-3 gap-2 py-3 border-t border-b">
                    <div className="text-center">
                      <Target className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-sm font-bold text-gray-900">{challenge.target_value}</p>
                      <p className="text-xs text-gray-500">{challenge.target_unit}</p>
                    </div>
                    <div className="text-center">
                      <TrendingUp className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-sm font-bold text-gray-900">{challenge.points_reward}</p>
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