import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, CheckCircle, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Trouvez votre spécialiste idéal",
    subtitle: "Décrivez votre situation et nous vous recommanderons les professionnels les plus adaptés",
    placeholder: "Exemple: Je traverse une période difficile avec beaucoup d'anxiété au travail. J'ai du mal à dormir et je me sens dépassé(e). J'aimerais apprendre des techniques pour mieux gérer mon stress...",
    findMatch: "Trouver mon spécialiste",
    analyzing: "Analyse en cours...",
    recommendations: "Recommandations personnalisées",
    whyRecommended: "Pourquoi ce professionnel ?",
    viewProfile: "Voir le profil",
    matchScore: "Compatibilité",
    startOver: "Nouvelle recherche"
  },
  en: {
    title: "Find Your Ideal Specialist",
    subtitle: "Describe your situation and we'll recommend the most suitable professionals",
    placeholder: "Example: I'm going through a difficult time with a lot of anxiety at work. I have trouble sleeping and feel overwhelmed. I'd like to learn techniques to better manage my stress...",
    findMatch: "Find My Match",
    analyzing: "Analyzing...",
    recommendations: "Personalized Recommendations",
    whyRecommended: "Why this professional?",
    viewProfile: "View Profile",
    matchScore: "Match Score",
    startOver: "New Search"
  }
};

export default function SmartMatching({ therapists, onSelectTherapist, language }) {
  const [userInput, setUserInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recommendations, setRecommendations] = useState(null);

  const t = translations[language];

  const handleFindMatch = async () => {
    if (!userInput.trim()) return;

    setIsAnalyzing(true);

    try {
      const therapistsData = therapists.map(th => ({
        id: th.id,
        name: th.full_name,
        profession: th.profession_type,
        title: language === "fr" ? th.title_fr : th.title_en,
        specialties: th.specialties,
        bio: language === "fr" ? th.bio_fr : th.bio_en,
        years_experience: th.years_experience,
        languages: th.languages,
        session_types: th.session_types
      }));

      const prompt = `Tu es un expert en santé mentale qui aide à matcher des patients avec les thérapeutes les plus adaptés.

Voici la situation du patient:
${userInput}

Voici la liste des thérapeutes disponibles:
${JSON.stringify(therapistsData, null, 2)}

Analyse la situation du patient et recommande les 3 meilleurs thérapeutes en fonction de:
1. Leurs spécialités par rapport aux besoins du patient
2. Leur type de profession (Psychologue, Psychiatre, Thérapeute, Conseiller)
3. Leur expérience
4. Les types de sessions qu'ils proposent

Pour chaque recommandation, fournis:
- L'ID du thérapeute
- Un score de compatibilité (0-100)
- Une explication courte (2-3 phrases) de pourquoi ce thérapeute est recommandé
- Les points clés de compatibilité (3-4 points)

Réponds en ${language === "fr" ? "français" : "anglais"}.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  therapist_id: { type: "string" },
                  match_score: { type: "number" },
                  explanation: { type: "string" },
                  key_points: {
                    type: "array",
                    items: { type: "string" }
                  }
                }
              }
            }
          }
        }
      });

      setRecommendations(result.recommendations);
    } catch (error) {
      console.error("Error finding match:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getTherapist = (id) => {
    return therapists.find(t => t.id === id);
  };

  if (recommendations) {
    return (
      <div className="space-y-6">
        <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-purple-500" />
                <CardTitle className="text-2xl">{t.recommendations}</CardTitle>
              </div>
              <Button variant="outline" onClick={() => { setRecommendations(null); setUserInput(""); }}>
                {t.startOver}
              </Button>
            </div>
          </CardHeader>
        </Card>

        <div className="space-y-4">
          {recommendations.map((rec, index) => {
            const therapist = getTherapist(rec.therapist_id);
            if (!therapist) return null;

            return (
              <motion.div
                key={rec.therapist_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-none shadow-xl hover:shadow-2xl transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold text-xl text-gray-900">{therapist.full_name}</h3>
                            <p className="text-gray-600">{language === "fr" ? therapist.title_fr : therapist.title_en}</p>
                            <Badge className="mt-2 bg-purple-100 text-purple-800">
                              {therapist.profession_type}
                            </Badge>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-2 mb-1">
                              <CheckCircle className="w-5 h-5 text-green-500" />
                              <span className="text-sm text-gray-600">{t.matchScore}</span>
                            </div>
                            <div className="text-3xl font-bold text-purple-600">
                              {rec.match_score}%
                            </div>
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl mb-4">
                          <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-500" />
                            {t.whyRecommended}
                          </h4>
                          <p className="text-gray-700 leading-relaxed mb-3">{rec.explanation}</p>
                          
                          <div className="space-y-1">
                            {rec.key_points.map((point, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <ArrowRight className="w-4 h-4 text-purple-500 mt-1 flex-shrink-0" />
                                <span className="text-sm text-gray-700">{point}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {therapist.specialties?.slice(0, 4).map((specialty, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {specialty}
                            </Badge>
                          ))}
                        </div>

                        <Button
                          onClick={() => onSelectTherapist(therapist)}
                          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                          size="lg"
                        >
                          {t.viewProfile}
                        </Button>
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

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="w-6 h-6 text-purple-500" />
          <CardTitle className="text-2xl">{t.title}</CardTitle>
        </div>
        <p className="text-gray-600">{t.subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder={t.placeholder}
          className="min-h-[200px] resize-none"
          disabled={isAnalyzing}
        />
        <Button
          onClick={handleFindMatch}
          disabled={!userInput.trim() || isAnalyzing}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white text-lg py-6"
          size="lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              {t.analyzing}
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              {t.findMatch}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}