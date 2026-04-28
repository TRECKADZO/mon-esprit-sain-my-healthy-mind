import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import GoalTracker from "../components/goals/GoalTracker";
import { PageTransition } from "../components/ui/page-transition";
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import { BackButton } from "../components/ui/back-button";

export default function Goals() {
  const [language, setLanguage] = useState("fr");

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: goals, refetch: refetchGoals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.list('-created_date'),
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
        <PullToRefresh onRefresh={refetchGoals}>
          <div className="max-w-7xl mx-auto">
            <BackButton className="mb-4" />
            <GoalTracker language={language} />
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}