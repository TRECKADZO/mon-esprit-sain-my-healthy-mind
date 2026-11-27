import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";
import { useNavigate } from "react-router-dom";
import { 
  Sparkles, 
  Brain, 
  Moon, 
  Heart, 
  Shield, 
  TrendingUp,
  ArrowRight,
  Loader2,
  Target
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Recommandations personnalisées",
    subtitle: "Basées sur vos données de bien-être",
    basedOn: "Basé sur",
    recentMood: "votre humeur récente",
    sleepQuality: "votre qualité de sommeil",
    stressLevel: "votre niveau de stress",
    assessmentResults: "vos évaluations",
    viewResource: "Voir",
    noRecommendations: "Complétez quelques évaluations pour recevoir des recommandations personnalisées",
    loading: "Analyse de vos données...",
    effectiveness: "Efficacité prouvée",
    matchScore: "Pertinence"
  },
  en: {
    title: "Personalized Recommendations",
    subtitle: "Based on your wellness data",
    basedOn: "Based on",
    recentMood: "your recent mood",
    sleepQuality: "your sleep quality",
    stressLevel: "your stress level",
    assessmentResults: "your assessments",
    viewResource: "View",
    noRecommendations: "Complete some assessments to receive personalized recommendations",
    loading: "Analyzing your data...",
    effectiveness: "Proven effectiveness",
    matchScore: "Relevance"
  }
};

const categoryIcons = {
  stress_management: Shield,
  anxiety_relief: Brain,
  depression_support: Heart,
  sleep_improvement: Moon,
  mindfulness: Sparkles
};

export default function ResourceRecommendations({ language = "fr" }) {
  const navigate = useNavigate();
  const t = translations[language];
  const [recommendations, setRecommendations] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 14),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 10),
    initialData: [],
  });

  const { data: resources } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
    initialData: [],
  });

  useEffect(() => {
    if (moodEntries.length > 0 || assessments.length > 0) {
      analyzeAndRecommend();
    } else {
      setIsAnalyzing(false);
    }
  }, [moodEntries, assessments, resources]);

  const analyzeAndRecommend = () => {
    setIsAnalyzing(true);
    
    // Analyze user's wellness profile
    const profile = {
      avgMood: 5,
      avgSleep: 7,
      avgEnergy: 5,
      stressLevel: "moderate",
      primaryConcerns: [],
      severityLevels: {}
    };

    // Analyze mood entries
    if (moodEntries.length > 0) {
      const moodScores = { joyful: 10, happy: 8, calm: 7, neutral: 5, anxious: 3, sad: 2, stressed: 2, angry: 2 };
      const avgMoodScore = moodEntries.reduce((sum, entry) => sum + (moodScores[entry.primary_mood] || 5), 0) / moodEntries.length;
      profile.avgMood = avgMoodScore;

      const sleepEntries = moodEntries.filter(e => e.sleep_hours);
      if (sleepEntries.length > 0) {
        profile.avgSleep = sleepEntries.reduce((sum, e) => sum + e.sleep_hours, 0) / sleepEntries.length;
      }

      const energyEntries = moodEntries.filter(e => e.energy_level);
      if (energyEntries.length > 0) {
        profile.avgEnergy = energyEntries.reduce((sum, e) => sum + e.energy_level, 0) / energyEntries.length;
      }

      // Identify concerns from mood patterns
      const anxiousCount = moodEntries.filter(e => e.primary_mood === 'anxious').length;
      const sadCount = moodEntries.filter(e => e.primary_mood === 'sad').length;
      const stressedCount = moodEntries.filter(e => e.primary_mood === 'stressed').length;

      if (anxiousCount > moodEntries.length * 0.3) profile.primaryConcerns.push('anxiety');
      if (sadCount > moodEntries.length * 0.3) profile.primaryConcerns.push('depression');
      if (stressedCount > moodEntries.length * 0.3) profile.primaryConcerns.push('stress');
      if (profile.avgSleep < 6) profile.primaryConcerns.push('sleep');
    }

    // Analyze assessments
    if (assessments.length > 0) {
      const recentAssessments = {};
      assessments.forEach(a => {
        if (!recentAssessments[a.assessment_type]) {
          recentAssessments[a.assessment_type] = a;
        }
      });

      Object.entries(recentAssessments).forEach(([type, assessment]) => {
        profile.severityLevels[type] = assessment.severity_level;
        
        if (assessment.severity_level === 'moderate' || assessment.severity_level === 'moderately_severe' || assessment.severity_level === 'severe') {
          if (type.includes('PHQ') || type === 'DASS') {
            if (!profile.primaryConcerns.includes('depression')) profile.primaryConcerns.push('depression');
          }
          if (type.includes('GAD') || type === 'DASS') {
            if (!profile.primaryConcerns.includes('anxiety')) profile.primaryConcerns.push('anxiety');
          }
          if (type.includes('PSS') || type === 'DASS') {
            if (!profile.primaryConcerns.includes('stress')) profile.primaryConcerns.push('stress');
          }
        }
      });
    }

    setUserProfile(profile);

    // Match resources to user profile
    const scoredResources = resources
      .filter(r => r.status !== 'rejected')
      .map(resource => {
        let score = 0;
        let reasons = [];

        // Match by target conditions
        if (resource.target_conditions) {
          profile.primaryConcerns.forEach(concern => {
            if (resource.target_conditions.some(tc => tc.toLowerCase().includes(concern))) {
              score += 30;
              reasons.push(concern);
            }
          });
        }

        // Match by category
        const categoryMapping = {
          depression: ['depression_support', 'mindfulness', 'self_care'],
          anxiety: ['anxiety_relief', 'breathing_exercises', 'mindfulness'],
          stress: ['stress_management', 'breathing_exercises', 'mindfulness'],
          sleep: ['sleep_improvement', 'mindfulness']
        };

        profile.primaryConcerns.forEach(concern => {
          if (categoryMapping[concern]?.includes(resource.category)) {
            score += 20;
            if (!reasons.includes(concern)) reasons.push(concern);
          }
        });

        // Bonus for scientific backing
        if (resource.scientific_references?.length > 0) score += 10;
        if (resource.endorsed_by?.length > 0) score += 15;
        if (resource.effectiveness_rating >= 4) score += 10;

        // Bonus for featured
        if (resource.is_featured) score += 5;

        return { ...resource, matchScore: Math.min(score, 100), reasons };
      })
      .filter(r => r.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 6);

    setRecommendations(scoredResources);
    setIsAnalyzing(false);
  };

  if (isAnalyzing) {
    return (
      <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-blue-50">
        <CardContent className="p-6 flex items-center justify-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-purple-500" />
          <span className="text-gray-600">{t.loading}</span>
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card className="border-none shadow-lg bg-gradient-to-br from-gray-50 to-blue-50">
        <CardContent className="p-6 text-center">
          <Target className="w-10 h-10 mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-500">{t.noRecommendations}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900">{t.title}</h3>
          <p className="text-xs text-gray-500">{t.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {recommendations.map((resource, index) => {
          const title = language === "fr" ? resource.title_fr : resource.title_en;
          const Icon = categoryIcons[resource.category] || Sparkles;

          return (
            <motion.div
              key={resource.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-none shadow-md hover:shadow-lg transition-all cursor-pointer h-full"
                onClick={() => navigate(`/ResourceDetail?id=${resource.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Icon className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-gray-900 line-clamp-2">{title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className="text-xs bg-green-100 text-green-700">
                          {t.matchScore}: {resource.matchScore}%
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {resource.reasons?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {resource.reasons.slice(0, 2).map((reason, idx) => (
                        <span key={idx} className="text-xs px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full">
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}

                  {resource.endorsed_by?.length > 0 && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                      <TrendingUp className="w-3 h-3" />
                      {resource.endorsed_by[0]}
                    </div>
                  )}

                  <Button size="sm" className="w-full h-8 text-xs bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                    {t.viewResource}
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}