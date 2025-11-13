import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Heart, TrendingUp, ArrowLeft, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import MoodSelector from "../components/mood/MoodSelector";
import IntensitySlider from "../components/mood/IntensitySlider";
import MoodNotes from "../components/mood/MoodNotes";
import MoodHistory from "../components/mood/MoodHistory";

const translations = {
  fr: {
    title: "Journal d'humeur",
    subtitle: "Suivez votre état émotionnel",
    today: "Aujourd'hui",
    saveEntry: "Enregistrer",
    cancel: "Annuler",
    history: "Historique",
    analytics: "Analyses",
    newEntry: "Nouvelle entrée",
    editEntry: "Modifier l'entrée",
    entrySaved: "Entrée enregistrée avec succès",
    viewAnalytics: "Voir les analyses",
    howAreYou: "Comment vous sentez-vous ?",
    recordToday: "Enregistrez votre humeur quotidienne pour suivre votre bien-être",
    recordNow: "Enregistrer maintenant",
    editToday: "Modifier aujourd'hui",
    totalEntries: "Entrées totales",
    sleepHours: "Heures de sommeil",
    energyLevel: "Niveau d'énergie",
    optional: "Optionnel",
    intensity: "Intensité",
    notRecorded: "Non enregistré"
  },
  en: {
    title: "Mood Journal",
    subtitle: "Track your emotional state",
    today: "Today",
    saveEntry: "Save",
    cancel: "Cancel",
    history: "History",
    analytics: "Analytics",
    newEntry: "New entry",
    editEntry: "Edit entry",
    entrySaved: "Entry saved successfully",
    viewAnalytics: "View analytics",
    howAreYou: "How are you feeling?",
    recordToday: "Record your daily mood to track your wellbeing",
    recordNow: "Record now",
    editToday: "Edit today",
    totalEntries: "Total entries",
    sleepHours: "Sleep hours",
    energyLevel: "Energy level",
    optional: "Optional",
    intensity: "Intensity",
    notRecorded: "Not recorded"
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
    mood: "neutral",
    intensity: 5,
    activities: [],
    triggers: [],
    notes: "",
    sleep_hours: 7,
    energy_level: 5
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

  const { data: moodEntries } = useQuery({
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
      setShowForm(false);
      setEditingEntry(null);
      resetEntry();
    },
  });

  const resetEntry = () => {
    setCurrentEntry({
      date: new Date().toISOString().split('T')[0],
      mood: "neutral",
      intensity: 5,
      activities: [],
      triggers: [],
      notes: "",
      sleep_hours: 7,
      energy_level: 5
    });
  };

  const handleSave = () => {
    saveMoodMutation.mutate(currentEntry);
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setCurrentEntry(entry);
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
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8">
        <div className="max-w-3xl mx-auto">
          <Button
            variant="ghost"
            onClick={handleCancel}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.cancel}
          </Button>

          <Card className="border-none shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-t-xl">
              <CardTitle className="text-2xl">
                {editingEntry ? t.editEntry : t.newEntry}
              </CardTitle>
              <p className="text-white/80">
                {format(new Date(currentEntry.date), "EEEE d MMMM yyyy", { locale })}
              </p>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Comment vous sentez-vous ?</h3>
                <MoodSelector
                  selectedMood={currentEntry.mood}
                  onSelect={(mood) => handleFieldChange('mood', mood)}
                  language={language}
                />
              </div>

              <IntensitySlider
                value={currentEntry.intensity}
                onChange={(value) => handleFieldChange('intensity', value)}
                language={language}
                type="intensity"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {t.sleepHours} <span className="text-gray-400">({t.optional})</span>
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    max="12"
                    value={currentEntry.sleep_hours || ""}
                    onChange={(e) => handleFieldChange('sleep_hours', parseFloat(e.target.value))}
                    placeholder="7"
                    className="w-full"
                  />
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

              <MoodNotes
                notes={currentEntry.notes}
                activities={currentEntry.activities}
                triggers={currentEntry.triggers}
                onChange={handleFieldChange}
                language={language}
                userEmail={user?.email}
              />

              <div className="flex gap-3 pt-6 border-t">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  className="flex-1"
                >
                  {t.cancel}
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saveMoodMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 text-white"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  {saveMoodMutation.isPending ? "Enregistrement..." : t.saveEntry}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Heart className="w-10 h-10 text-pink-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-none shadow-xl bg-gradient-to-br from-pink-50 to-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.today}</p>
                  <p className="text-2xl font-bold text-gray-900 capitalize">
                    {todayEntry ? (language === "fr" ? moodLabels.fr[todayEntry.mood] : moodLabels.en[todayEntry.mood]) : t.notRecorded}
                  </p>
                  {todayEntry && (
                    <p className="text-sm text-gray-600 mt-1">
                      {t.intensity}: {todayEntry.intensity}/10
                    </p>
                  )}
                </div>
                <Heart className="w-12 h-12 text-pink-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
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

          <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <Button
                onClick={() => window.location.href = '/MoodAnalytics'}
                className="w-full h-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
              >
                <TrendingUp className="w-6 h-6 mr-2" />
                {t.viewAnalytics}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MoodHistory
              entries={moodEntries}
              onEdit={handleEdit}
              language={language}
            />
          </div>

          <div>
            <Card className="border-none shadow-xl sticky top-8">
              <CardContent className="p-8 text-center">
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 3
                  }}
                >
                  <Heart className="w-20 h-20 text-pink-500 mx-auto mb-4" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {t.howAreYou}
                </h3>
                <p className="text-gray-600 mb-6">
                  {t.recordToday}
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 text-white text-lg py-6"
                >
                  <Heart className="w-5 h-5 mr-2" />
                  {todayEntry ? t.editToday : t.recordNow}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}