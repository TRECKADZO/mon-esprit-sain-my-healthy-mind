import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, MapPin, Star, Calendar, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Recommandations IA",
    subtitle: "Trouvez le thérapeute idéal pour vous",
    analyzing: "Analyse en cours...",
    preferences: "Vos préférences",
    specialties: "Spécialités recherchées",
    sessionTypes: "Types de session",
    location: "Localisation",
    findMatches: "Trouver des correspondances",
    matchScore: "Compatibilité",
    whyRecommended: "Pourquoi recommandé",
    viewProfile: "Voir profil",
    bookAppointment: "Réserver",
    noResults: "Aucune correspondance trouvée",
    refineSearch: "Affinez vos préférences",
    sessionTypeOptions: {
      video: "Visioconférence",
      phone: "Téléphone",
      chat: "Chat/Messages",
      in_person: "Présentiel"
    },
    specialtyOptions: [
      "Anxiété",
      "Dépression",
      "Stress",
      "Relations",
      "Trauma",
      "Bien-être"
    ]
  },
  en: {
    title: "AI Recommendations",
    subtitle: "Find your ideal therapist",
    analyzing: "Analyzing...",
    preferences: "Your preferences",
    specialties: "Specialties needed",
    sessionTypes: "Session types",
    location: "Location",
    findMatches: "Find matches",
    matchScore: "Match score",
    whyRecommended: "Why recommended",
    viewProfile: "View profile",
    bookAppointment: "Book",
    noResults: "No matches found",
    refineSearch: "Refine your preferences",
    sessionTypeOptions: {
      video: "Video call",
      phone: "Phone",
      chat: "Chat/Messages",
      in_person: "In-person"
    },
    specialtyOptions: [
      "Anxiety",
      "Depression",
      "Stress",
      "Relationships",
      "Trauma",
      "Wellness"
    ]
  }
};

export default function SmartMatching({ language, user, onSelectTherapist }) {
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [selectedSessionTypes, setSelectedSessionTypes] = useState(["video"]);
  const [matches, setMatches] = useState([]);
  const t = translations[language];

  const { data: therapists } = useQuery({
    queryKey: ['therapists', user?.country],
    queryFn: () => base44.entities.Therapist.filter({ country: user?.country }),
    enabled: !!user?.country,
    initialData: [],
  });

  const { data: moodEntries } = useQuery({
    queryKey: ['recentMoods'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['recentAssessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 5),
    initialData: [],
  });

  const findMatchesMutation = useMutation({
    mutationFn: async () => {
      // Build user profile for matching
      const userProfile = {
        selectedSpecialties,
        selectedSessionTypes,
        country: user?.country,
        moodData: moodEntries.slice(0, 7).map(entry => ({
          mood: entry.mood,
          intensity: entry.intensity,
          triggers: entry.triggers
        })),
        assessmentScores: assessments.map(a => ({
          type: a.assessment_type,
          score: a.total_score,
          severity: a.severity_level
        }))
      };

      // Build therapists data
      const therapistProfiles = therapists.map(t => ({
        id: t.id,
        name: t.full_name,
        profession_type: t.profession_type,
        specialties: t.specialties || [],
        session_types: t.session_types || [],
        rating: t.rating || 4.5,
        years_experience: t.years_experience || 5,
        therapeutic_approaches: t.therapeutic_approaches || [],
        city: t.city
      }));

      // Use AI to match
      const prompt = `Tu es un expert en matching patient-thérapeute pour une application de santé mentale.

PROFIL PATIENT:
- Spécialités recherchées: ${selectedSpecialties.join(', ') || 'Non spécifié'}
- Types de session préférés: ${selectedSessionTypes.join(', ')}
- Pays: ${user?.country}
- Données d'humeur récentes: ${JSON.stringify(userProfile.moodData)}
- Scores d'évaluation: ${JSON.stringify(userProfile.assessmentScores)}

THÉRAPEUTES DISPONIBLES:
${JSON.stringify(therapistProfiles)}

TÂCHE:
Analyse le profil du patient et les profils des thérapeutes. Pour chaque thérapeute, génère:
1. Un score de compatibilité (0-100)
2. Une brève explication (2-3 phrases) du pourquoi de la recommandation

Retourne EXACTEMENT ce format JSON (rien d'autre):
{
  "matches": [
    {
      "therapist_id": "id_du_thérapeute",
      "match_score": 95,
      "reason": "Explication de la recommandation"
    }
  ]
}

Priorise les thérapeutes avec:
- Spécialités correspondantes
- Types de session correspondants
- Bonnes notes et expérience
- Approches thérapeutiques adaptées aux problématiques du patient

Trie les résultats par score décroissant.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            matches: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  therapist_id: { type: "string" },
                  match_score: { type: "number" },
                  reason: { type: "string" }
                }
              }
            }
          }
        }
      });

      // Combine AI results with therapist data
      const enrichedMatches = response.matches.map(match => {
        const therapist = therapists.find(t => t.id === match.therapist_id);
        return {
          ...match,
          therapist
        };
      }).filter(m => m.therapist);

      return enrichedMatches;
    },
    onSuccess: (results) => {
      setMatches(results);
    },
  });

  const handleSpecialtyToggle = (specialty) => {
    setSelectedSpecialties(prev =>
      prev.includes(specialty)
        ? prev.filter(s => s !== specialty)
        : [...prev, specialty]
    );
  };

  const handleSessionTypeToggle = (type) => {
    setSelectedSessionTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-none shadow-xl bg-gradient-to-r from-purple-50 to-pink-50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">{t.title}</CardTitle>
              <p className="text-sm text-gray-600">{t.subtitle}</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Preferences */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle>{t.preferences}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Specialties */}
          <div>
            <h4 className="font-bold text-gray-900 mb-3">{t.specialties}</h4>
            <div className="flex flex-wrap gap-2">
              {t.specialtyOptions.map((specialty) => (
                <Badge
                  key={specialty}
                  onClick={() => handleSpecialtyToggle(specialty)}
                  className={`cursor-pointer transition-all ${
                    selectedSpecialties.includes(specialty)
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {specialty}
                </Badge>
              ))}
            </div>
          </div>

          {/* Session Types */}
          <div>
            <h4 className="font-bold text-gray-900 mb-3">{t.sessionTypes}</h4>
            <div className="space-y-2">
              {Object.entries(t.sessionTypeOptions).map(([key, label]) => (
                <div key={key} className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedSessionTypes.includes(key)}
                    onCheckedChange={() => handleSessionTypeToggle(key)}
                  />
                  <label className="text-sm text-gray-700">{label}</label>
                </div>
              ))}
            </div>
          </div>

          {/* Find Matches Button */}
          <Button
            onClick={() => findMatchesMutation.mutate()}
            disabled={findMatchesMutation.isPending || selectedSpecialties.length === 0}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
          >
            {findMatchesMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t.analyzing}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                {t.findMatches}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {matches.length > 0 && (
        <div className="space-y-4">
          {matches.map((match, index) => (
            <motion.div
              key={match.therapist.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
                        <span className="text-white font-bold text-2xl">
                          {match.therapist.full_name?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-gray-900 mb-1">
                          {match.therapist.full_name}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {match.therapist.profession_type}
                        </p>
                        <div className="flex items-center gap-4 mb-2">
                          {match.therapist.city && (
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              {match.therapist.city}
                            </div>
                          )}
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            {match.therapist.rating || 4.5}/5
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="w-4 h-4" />
                            {match.therapist.years_experience || 5} ans
                          </div>
                        </div>
                        {match.therapist.specialties && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {match.therapist.specialties.slice(0, 3).map((spec, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {spec}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full">
                        <Sparkles className="w-4 h-4 text-purple-600" />
                        <span className="font-bold text-purple-600">{match.match_score}%</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{t.matchScore}</p>
                    </div>
                  </div>

                  {/* AI Explanation */}
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl mb-4">
                    <p className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      {t.whyRecommended}
                    </p>
                    <p className="text-sm text-gray-700">{match.reason}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <Button
                      onClick={() => onSelectTherapist(match.therapist)}
                      variant="outline"
                      className="flex-1"
                    >
                      {t.viewProfile}
                    </Button>
                    <Button
                      onClick={() => {
                        onSelectTherapist(match.therapist);
                        // Trigger booking modal
                      }}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                    >
                      {t.bookAppointment}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!findMatchesMutation.isPending && matches.length === 0 && findMatchesMutation.isSuccess && (
        <Card className="border-none shadow-xl">
          <CardContent className="p-12 text-center">
            <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-2">{t.noResults}</p>
            <p className="text-gray-500">{t.refineSearch}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}