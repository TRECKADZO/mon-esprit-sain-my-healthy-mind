import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Brain } from "lucide-react";
import AdvancedMoodAnalysis from "../components/mood/AdvancedMoodAnalysis";
import { PageTransition, ScaleIn } from "../components/ui/page-transition";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

const translations = {
  fr: {
    title: "Insights Humeur",
    subtitle: "Analyse approfondie de vos patterns d'humeur"
  },
  en: {
    title: "Mood Insights",
    subtitle: "In-depth analysis of your mood patterns"
  }
};

export default function MoodInsights() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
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

  const { data: settings, refetch: refetchSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={refetchSettings}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                  <Brain className="w-10 h-10 text-purple-500" />
                  {t.title}
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            <AdvancedMoodAnalysis 
              language={language} 
              userEmail={user?.email}
            />
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}