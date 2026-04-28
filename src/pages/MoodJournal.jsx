import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Heart, TrendingUp, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import MoodSelector from "../components/mood/MoodSelector";
import IntensitySlider from "../components/mood/IntensitySlider";
import MoodHistory from "../components/mood/MoodHistory";
import MultiEmotionSelector from "../components/mood/MultiEmotionSelector";
import DailySummary from "../components/mood/DailySummary";
import MediaAttachments from "../components/mood/MediaAttachments";
import EnhancedMoodNotes from "../components/mood/EnhancedMoodNotes";
import { PageTransition, ScaleIn, SlideInBottom } from "../components/ui/page-transition";
import { SkeletonCard } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import { BackButton } from "../components/ui/back-button";

const translations = {
  fr: {
    title: "Journal d'humeur",
    subtitle: "Suivez votre état émotionnel en détail",
    today: "Aujourd'hui",
    saveEntry: "Enregistrer",
    cancel: "Annuler",
    newEntry: "Nouvelle entrée",
    editEntry: "Modifier l'entrée",
    viewAnalytics: "Voir les analyses",
    howAreYou: "Comment vous sentez-vous ?",
    recordToday: "Enregistrez votre humeur quotidienne pour suivre votre bien-être",
    recordNow: "Enregistrer maintenant",
    editToday: "Modifier aujourd'hui",
    totalEntries: "Entrées totales",
    sleepHours: "Heures de sommeil",
    sleepQuality: "Qualité du sommeil",
    energyLevel: "Niveau d'énergie",
    optional: "Optionnel",
    intensity: "Intensité",
    notRecorded: "Non enregistré",
    primaryMood: "Humeur principale",
    emotions: "Émotions détaillées",
    dailySummary: "Résumé quotidien",
    media: "Médias",
    notesActivities: "Notes & Activités",
    wellbeing: "Bien-être"
  },
  en: {
    title: "Mood Journal",
    subtitle: "Track your emotional state in detail",
    today: "Today",
    saveEntry: "Save",
    cancel: "Cancel",
    newEntry: "New entry",
    editEntry: "Edit entry",
    viewAnalytics: "View analytics",
    howAreYou: "How are you feeling?",
    recordToday: "Record your daily mood to track your wellbeing",
    recordNow: "Record now",
    editToday: "Edit today",
    totalEntries: "Total entries",
    sleepHours: "Sleep hours",
    sleepQuality: "Sleep quality",
    energyLevel: "Energy level",
    optional: "Optional",
    intensity: "Intensity",
    notRecorded: "Not recorded",
    primaryMood: "Primary mood",
    emotions: "Detailed emotions",
    dailySummary: "Daily summary",
    media: "Media",
    notesActivities: "Notes & Activities",
    wellbeing: "Wellbeing"
  }
};

const moodLabels = {
  fr: {
    joyful: "Joyeux",
    happy: "Heureux",
    calm: "Calme",
    neutral: "Neutre",
    anxious: "Anxieux",
    sad: "Triste",
    stressed: "Stressé",
    angry: "En colère"
  },
  en: {
    joyful: "Joyful",
    happy: "Happy",
    calm: "Calm",
    neutral: "Neutral",
    anxious: "Anxious",
    sad: "Sad",
    stressed: "Stressed",
    angry: "Angry"
  }
};

export default function MoodJournal() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [currentEntry, setCurrentEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    primary_mood: "neutral",
    emotions: [],
    overall_intensity: 5,
    activities: [],
    custom_activity_tags: [],
    triggers: [],
    custom_trigger_tags: [],
    notes: "",
    sleep_hours: 7,
    sleep_quality: 5,
    energy_level: 5,
    images: [],
    voice_notes: [],
    daily_summary: {}
  });
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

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

  const { data: moodEntries, refetch: refetchMood, isLoading } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date'),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const saveMoodMutation = useMutation({
    mutationFn: async (entry) => {
      if (editingEntry) {
        return await base44.entities.MoodEntry.update(editingEntry.id, entry);
      } else {
        return await base44.entities.MoodEntry.create(entry);
      }
    },
    onMutate: async (entry) => {
      await queryClient.cancelQueries({ queryKey: ['moodEntries'] });
      const previous = queryClient.getQueryData(['moodEntries']);
      if (editingEntry) {
        queryClient.setQueryData(['moodEntries'], (old = []) =>
          old.map(e => e.id === editingEntry.id ? { ...e, ...entry } : e)
        );
      } else {
        const optimistic = { ...entry, id: `temp-${Date.now()}` };
        queryClient.setQueryData(['moodEntries'], (old = []) => [optimistic, ...old]);
      }
      return { previous };
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
      try {
        await base44.functions.invoke('awardBadges', {});
        queryClient.invalidateQueries({ queryKey: ['userProgress'] });
      } catch (error) {
        console.error('Error awarding badges:', error);
      }
      setShowForm(false);
      setEditingEntry(null);
      resetEntry();
    },
    onError: (_err, _entry, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['moodEntries'], context.previous);
      }
    },
  });

  const resetEntry = () => {
    setCurrentEntry({
      date: new Date().toISOString().split('T')[0],
      primary_mood: "neutral",
      emotions: [],
      overall_intensity: 5,
      activities: [],
      custom_activity_tags: [],
      triggers: [],
      custom_trigger_tags: [],
      notes: "",
      sleep_hours: 7,
      sleep_quality: 5,
      energy_level: 5,
      images: [],
      voice_notes: [],
      daily_summary: {}
    });
  };

  const handleSave = () => {
    saveMoodMutation.mutate(currentEntry);
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setCurrentEntry({
      ...entry,
      emotions: entry.emotions || [],
      images: entry.images || [],
      voice_notes: entry.voice_notes || [],
      daily_summary: entry.daily_summary || {},
      custom_activity_tags: entry.custom_activity_tags || [],
      custom_trigger_tags: entry.custom_trigger_tags || []
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEntry(null);
    resetEntry();
  };

  const handleFieldChange = (field, value) => {
    setCurrentEntry(prev => ({ ...prev, [field]: value }));
  };

  const todayEntry = moodEntries.find(entry => entry.date === new Date().toISOString().split('T')[0]);

  if (showForm) {
    return (
      <PageTransition variant="slideUp">
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-3 md:p-8 pb-28 safe-bottom">
          <div className="max-w-5xl mx-auto">
            <Button
              variant="ghost"
              onClick={handleCancel}
              className="mb-4 active:scale-95 -ml-2"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              <span className="text-base">{t.cancel}</span>
            </Button>

            <ScaleIn>
              <Card className="border-none shadow-2xl overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-5">
                  <CardTitle className="text-xl md:text-2xl">
                    {editingEntry ? t.editEntry : t.newEntry}
                  </CardTitle>
                  <p className="text-white/90 text-sm md:text-base mt-1">
                    {format(new Date(currentEntry.date), "EEEE d MMMM yyyy", { locale })}
                  </p>
                </CardHeader>
                <CardContent className="p-4 md:p-6">
                  <Tabs defaultValue="mood" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-gray-100 rounded-xl p-1 gap-1">
                      <TabsTrigger value="mood" className="rounded-lg text-xs md:text-sm px-2 py-2">{t.primaryMood}</TabsTrigger>
                      <TabsTrigger value="emotions" className="rounded-lg text-xs md:text-sm px-2 py-2">{t.emotions}</TabsTrigger>
                      <TabsTrigger value="notes" className="rounded-lg text-xs md:text-sm px-2 py-2">{t.notesActivities}</TabsTrigger>
                      <TabsTrigger value="summary" className="rounded-lg text-xs md:text-sm px-2 py-2">{t.dailySummary}</TabsTrigger>
                    </TabsList>

                    <TabsContent value="mood" className="space-y-5">
                      <div>
                        <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3">{t.primaryMood}</h3>
                        <MoodSelector
                          selectedMood={currentEntry.primary_mood}
                          onSelect={(mood) => handleFieldChange('primary_mood', mood)}
                          language={language}
                        />
                      </div>

                      <IntensitySlider
                        value={currentEntry.overall_intensity}
                        onChange={(value) => handleFieldChange('overall_intensity', value)}
                        language={language}
                        type="intensity"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-xs md:text-sm font-medium text-gray-700 mb-2 block">
                            {t.sleepHours} <span className="text-gray-400 text-xs">({t.optional})</span>
                          </label>
                          <Input
                            type="number"
                            step="0.5"
                            min="0"
                            max="12"
                            value={currentEntry.sleep_hours || ""}
                            onChange={(e) => handleFieldChange('sleep_hours', parseFloat(e.target.value))}
                            placeholder="7"
                            className="text-base"
                          />
                        </div>

                        <div>
                          <IntensitySlider
                            value={currentEntry.sleep_quality || 5}
                            onChange={(value) => handleFieldChange('sleep_quality', value)}
                            language={language}
                            type="intensity"
                          />
                          <p className="text-xs text-gray-500 mt-1">{t.sleepQuality}</p>
                        </div>

                        <div>
                          <IntensitySlider
                            value={currentEntry.energy_level}
                            onChange={(value) => handleFieldChange('energy_level', value)}
                            language={language}
                            type="energy_level"
                          />
                        </div>
                      </div>

                      <MediaAttachments
                        images={currentEntry.images}
                        voiceNotes={currentEntry.voice_notes}
                        onImagesChange={(images) => handleFieldChange('images', images)}
                        onVoiceNotesChange={(notes) => handleFieldChange('voice_notes', notes)}
                        language={language}
                      />
                    </TabsContent>

                    <TabsContent value="emotions">
                      <MultiEmotionSelector
                        selectedEmotions={currentEntry.emotions}
                        onChange={(emotions) => handleFieldChange('emotions', emotions)}
                        language={language}
                      />
                    </TabsContent>

                    <TabsContent value="notes">
                      <EnhancedMoodNotes
                        notes={currentEntry.notes}
                        activities={currentEntry.activities}
                        triggers={currentEntry.triggers}
                        customActivityTags={currentEntry.custom_activity_tags}
                        customTriggerTags={currentEntry.custom_trigger_tags}
                        onChange={handleFieldChange}
                        language={language}
                        userEmail={user?.email}
                      />
                    </TabsContent>

                    <TabsContent value="summary">
                      <DailySummary
                        summary={currentEntry.daily_summary}
                        onChange={(summary) => handleFieldChange('daily_summary', summary)}
                        language={language}
                      />
                    </TabsContent>
                  </Tabs>

                  <div className="flex gap-3 pt-5 border-t mt-6">
                    <Button
                      variant="outline"
                      onClick={handleCancel}
                      className="flex-1 active:scale-95 h-12 text-base"
                    >
                      {t.cancel}
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={saveMoodMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 text-white active:scale-95 h-12 text-base font-semibold shadow-lg"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      {saveMoodMutation.isPending ? "Enregistrement..." : t.saveEntry}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={refetchMood}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <BackButton className="mb-3" />
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                  <Heart className="w-10 h-10 text-pink-500" />
                  {t.title}
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {isLoading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                <>
                  <ScaleIn delay={0.1}>
                    <Card className="border-none shadow-xl bg-gradient-to-br from-pink-50 to-red-50 overflow-hidden">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-600 mb-1">{t.today}</p>
                            <p className="text-2xl font-bold text-gray-900 capitalize">
                              {todayEntry ? (language === "fr" ? moodLabels.fr[todayEntry.primary_mood] : moodLabels.en[todayEntry.primary_mood]) : t.notRecorded}
                            </p>
                            {todayEntry && todayEntry.emotions && todayEntry.emotions.length > 0 && (
                              <p className="text-xs text-gray-600 mt-1">
                                +{todayEntry.emotions.length} émotions
                              </p>
                            )}
                          </div>
                          <Heart className="w-12 h-12 text-pink-500" />
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.2}>
                    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-600 mb-1">{t.totalEntries}</p>
                            <p className="text-2xl font-bold text-gray-900">{moodEntries.length}</p>
                          </div>
                          <Calendar className="w-12 h-12 text-purple-500" />
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.3}>
                    <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden cursor-pointer hover:shadow-2xl transition-all card-pressable" onClick={() => window.location.href = '/MoodAnalytics'}>
                      <CardContent className="p-6">
                        <Button
                          className="w-full h-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
                        >
                          <ArrowRight className="w-6 h-6 mr-2" />
                          {t.viewAnalytics}
                        </Button>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {isLoading ? (
                  <div className="space-y-3">
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                  </div>
                ) : (
                  <MoodHistory
                    entries={moodEntries}
                    onEdit={handleEdit}
                    language={language}
                  />
                )}
              </div>

              <div>
                <SlideInBottom delay={0.4}>
                  <Card className="border-none shadow-2xl sticky top-8 overflow-hidden">
                    <CardContent className="p-8 text-center">
                      <Heart className="w-20 h-20 text-pink-500 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {t.howAreYou}
                      </h3>
                      <p className="text-gray-600 mb-6 text-sm">
                        {t.recordToday}
                      </p>
                      <Button
                        onClick={() => setShowForm(true)}
                        className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 text-white text-lg py-6 active:scale-95 shadow-lg"
                      >
                        <Sparkles className="w-5 h-5 mr-2" />
                        {todayEntry ? t.editToday : t.recordNow}
                      </Button>
                    </CardContent>
                  </Card>
                </SlideInBottom>
              </div>
            </div>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}