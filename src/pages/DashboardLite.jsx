import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LiteCard, LiteButton, LiteBadge, LiteProgress, LiteListItem, LiteStat, LiteSkeleton, LiteEmpty, LiteSection } from "../components/lite/LiteComponents";
import { useCachedData, LiteCache } from "../components/lite/LiteCache";
import { format } from "date-fns";

const translations = {
  fr: {
    welcome: "Bonjour",
    mood: "Humeur",
    assessments: "Évaluations",
    goals: "Objectifs",
    resources: "Ressources",
    emergency: "Urgence",
    recordMood: "Enregistrer",
    startTest: "Nouveau test",
    viewAll: "Voir tout",
    noData: "Aucune donnée",
    today: "Aujourd'hui",
    streak: "Série",
    days: "jours",
    score: "Score",
    lastAssessment: "Dernier test",
    quickActions: "Actions rapides",
    recentActivity: "Activité récente",
    moodHistory: "Humeur récente",
    loading: "Chargement..."
  },
  en: {
    welcome: "Hello",
    mood: "Mood",
    assessments: "Assessments",
    goals: "Goals",
    resources: "Resources",
    emergency: "Emergency",
    recordMood: "Record",
    startTest: "New test",
    viewAll: "View all",
    noData: "No data",
    today: "Today",
    streak: "Streak",
    days: "days",
    score: "Score",
    lastAssessment: "Last test",
    quickActions: "Quick actions",
    recentActivity: "Recent activity",
    moodHistory: "Recent mood",
    loading: "Loading..."
  }
};

const moodEmojis = {
  joyful: "😊", happy: "🙂", calm: "😌", neutral: "😐",
  anxious: "😰", sad: "😢", stressed: "😫", angry: "😠"
};

export default function DashboardLite() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  
  const t = translations[language];

  const [displayName, setDisplayName] = useState("");

  // Load user once
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    base44.entities.UserSettings.list().then(s => {
      if (s?.[0]) {
        if (s[0].language) setLanguage(s[0].language);
        if (s[0].display_name) setDisplayName(s[0].display_name);
      }
    }).catch(() => {});
  }, []);

  // Cached data fetching
  const { data: moodEntries, loading: loadingMood } = useCachedData(
    'mood_entries',
    () => base44.entities.MoodEntry.list('-date', 5),
    []
  );

  const { data: assessments, loading: loadingAssessments } = useCachedData(
    'assessments',
    () => base44.entities.WellnessAssessment.list('-date', 3),
    []
  );

  const { data: goals, loading: loadingGoals } = useCachedData(
    'goals',
    () => base44.entities.MentalHealthGoal.filter({ status: 'active' }, '-created_date', 3),
    []
  );

  const { data: progress } = useCachedData(
    'progress',
    () => base44.entities.UserProgress.list(),
    []
  );

  const userProgress = progress?.[0];
  const latestAssessment = assessments?.[0];

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24 safe-bottom">
      {/* Header - Minimal */}
      <div className="mb-4">
        <h1 className="text-lg font-bold text-gray-900">
          {t.welcome}{displayName ? `, ${displayName.split(' ')[0]}` : (user?.full_name ? `, ${user.full_name.split(' ')[0]}` : '')}
        </h1>
      </div>

      {/* Stats Row - Compact */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <LiteCard>
          <LiteStat 
            label={t.streak} 
            value={userProgress?.current_streak || 0}
          />
        </LiteCard>
        <LiteCard>
          <LiteStat 
            label={t.assessments} 
            value={assessments?.length || 0}
          />
        </LiteCard>
        <LiteCard>
          <LiteStat 
            label={t.goals} 
            value={goals?.filter(g => g.status === 'active')?.length || 0}
          />
        </LiteCard>
      </div>

      {/* Quick Actions - Text buttons */}
      <LiteSection title={t.quickActions}>
        <div className="flex gap-2 flex-wrap">
          <Link to={createPageUrl("MoodJournal")}>
            <LiteButton variant="primary">{t.recordMood}</LiteButton>
          </Link>
          <Link to={createPageUrl("Assessments")}>
            <LiteButton variant="secondary">{t.startTest}</LiteButton>
          </Link>
          <Link to={createPageUrl("Emergency")}>
            <LiteButton variant="ghost" className="text-red-600">{t.emergency}</LiteButton>
          </Link>
        </div>
      </LiteSection>

      {/* Recent Mood - Simple list */}
      <LiteSection 
        title={t.moodHistory}
        action={
          <Link to={createPageUrl("MoodJournal")} className="text-xs text-indigo-600">
            {t.viewAll}
          </Link>
        }
      >
        <LiteCard>
          {loadingMood ? (
            <LiteSkeleton lines={3} />
          ) : moodEntries?.length ? (
            <div>
              {moodEntries.slice(0, 4).map((entry, i) => (
                <LiteListItem
                  key={entry.id}
                  title={`${moodEmojis[entry.primary_mood] || '•'} ${entry.primary_mood}`}
                  subtitle={format(new Date(entry.date), 'dd/MM')}
                  value={entry.overall_intensity ? `${entry.overall_intensity}/10` : null}
                />
              ))}
            </div>
          ) : (
            <LiteEmpty message={t.noData} />
          )}
        </LiteCard>
      </LiteSection>

      {/* Last Assessment - Compact */}
      {latestAssessment && (
        <LiteSection title={t.lastAssessment}>
          <LiteCard>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{latestAssessment.assessment_type}</div>
                <div className="text-xs text-gray-500">
                  {format(new Date(latestAssessment.date), 'dd/MM/yyyy')}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold">{latestAssessment.total_score}</div>
                <LiteBadge color={
                  latestAssessment.severity_level === 'minimal' ? 'green' :
                  latestAssessment.severity_level === 'mild' ? 'yellow' :
                  latestAssessment.severity_level === 'moderate' ? 'yellow' : 'red'
                }>
                  {latestAssessment.severity_level}
                </LiteBadge>
              </div>
            </div>
          </LiteCard>
        </LiteSection>
      )}

      {/* Active Goals - Minimal */}
      {goals?.length > 0 && (
        <LiteSection 
          title={t.goals}
          action={
            <Link to={createPageUrl("Goals")} className="text-xs text-indigo-600">
              {t.viewAll}
            </Link>
          }
        >
          <LiteCard>
            {goals.slice(0, 3).map((goal, i) => (
              <div key={goal.id} className="py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-900 truncate flex-1">{goal.title}</span>
                  <span className="text-xs text-gray-500 ml-2">{goal.progress_percentage || 0}%</span>
                </div>
                <LiteProgress value={goal.progress_percentage || 0} />
              </div>
            ))}
          </LiteCard>
        </LiteSection>
      )}

      {/* Navigation Grid - Simple icons */}
      <div className="grid grid-cols-4 gap-2 mt-6">
        {[
          { label: t.mood, page: "MoodJournal", emoji: "📝" },
          { label: t.assessments, page: "Assessments", emoji: "📊" },
          { label: t.resources, page: "Resources", emoji: "📚" },
          { label: t.goals, page: "Goals", emoji: "🎯" }
        ].map(item => (
          <Link key={item.page} to={createPageUrl(item.page)}>
            <LiteCard className="text-center py-3">
              <div className="text-xl mb-1">{item.emoji}</div>
              <div className="text-[10px] text-gray-600">{item.label}</div>
            </LiteCard>
          </Link>
        ))}
      </div>
    </div>
  );
}