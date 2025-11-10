import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Heart, TrendingUp, ArrowLeft } from "lucide-react";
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
    viewAnalytics: "Voir les analyses"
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
    viewAnalytics: "View analytics"
  }
};

export default function MoodJournal() {
  const [language, setLanguage] = useState("fr");
  const [currentEntry, setCurrentEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    mood: "neutral",
    intensity: 5,
    activities: [],
    triggers: [],
    notes: "",
    sleep_hours: null,
    energy_level: 5
  });
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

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
      sleep_hours: null,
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
            <CardHeader>
              <CardTitle className="text-2xl">
                {editingEntry ? t.editEntry : t.newEntry}
              </CardTitle>
              <p className="text-gray-600">
                {format(new Date(currentEntry.date), "EEEE d MMMM yyyy", { locale })}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <MoodSelector
                selectedMood={currentEntry.mood}
                onSelect={(mood) => handleFieldChange('mood', mood)}
                language={language}
              />

              <IntensitySlider
                value={currentEntry.intensity}
                onChange={(value) => handleFieldChange('intensity', value)}
                language={language}
              />

              <MoodNotes
                notes={currentEntry.notes}
                activities={currentEntry.activities}
                triggers={currentEntry.triggers}
                onChange={handleFieldChange}
                language={language}
              />

              <div className="flex gap-3">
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
                  {t.saveEntry}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="border-none shadow-xl bg-gradient-to-br from-pink-50 to-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.today}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {todayEntry ? todayEntry.mood : "Non enregistré"}
                  </p>
                </div>
                <Heart className="w-12 h-12 text-pink-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Entrées totales</p>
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
              <CardContent className="p-6 text-center">
                <Heart className="w-16 h-16 text-pink-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Comment vous sentez-vous ?
                </h3>
                <p className="text-gray-600 mb-6">
                  Enregistrez votre humeur quotidienne pour suivre votre bien-être
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 text-white"
                >
                  {todayEntry ? "Modifier aujourd'hui" : "Enregistrer maintenant"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}