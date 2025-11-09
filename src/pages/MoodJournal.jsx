import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { fr, enUS } from "date-fns/locale";
import { format } from "date-fns";
import MoodSelector from "../components/mood/MoodSelector";
import IntensitySlider from "../components/mood/IntensitySlider";
import MoodNotes from "../components/mood/MoodNotes";
import MoodHistory from "../components/mood/MoodHistory";
import { Sparkles, Save, Calendar as CalendarIcon } from "lucide-react";

const translations = {
  fr: {
    title: "Journal d'humeur",
    subtitle: "Comment vous sentez-vous aujourd'hui ?",
    selectDate: "Sélectionner une date",
    intensity: "Intensité",
    energy: "Niveau d'énergie",
    sleep: "Heures de sommeil",
    activities: "Activités",
    triggers: "Déclencheurs",
    notes: "Notes personnelles",
    save: "Enregistrer",
    saved: "Enregistré !",
    history: "Historique",
    selectMood: "Choisissez votre humeur"
  },
  en: {
    title: "Mood Journal",
    subtitle: "How are you feeling today?",
    selectDate: "Select a date",
    intensity: "Intensity",
    energy: "Energy Level",
    sleep: "Hours of sleep",
    activities: "Activities",
    triggers: "Triggers",
    notes: "Personal notes",
    save: "Save",
    saved: "Saved!",
    history: "History",
    selectMood: "Choose your mood"
  }
};

export default function MoodJournal() {
  const [language, setLanguage] = useState("fr");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [moodData, setMoodData] = useState({
    mood: "",
    intensity: 5,
    energy_level: 5,
    sleep_hours: 7,
    activities: [],
    triggers: [],
    notes: ""
  });
  const [isSaved, setIsSaved] = useState(false);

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

  useEffect(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const existingEntry = moodEntries.find(entry => entry.date === dateStr);
    
    if (existingEntry) {
      setMoodData({
        mood: existingEntry.mood,
        intensity: existingEntry.intensity,
        energy_level: existingEntry.energy_level || 5,
        sleep_hours: existingEntry.sleep_hours || 7,
        activities: existingEntry.activities || [],
        triggers: existingEntry.triggers || [],
        notes: existingEntry.notes || ""
      });
    } else {
      setMoodData({
        mood: "",
        intensity: 5,
        energy_level: 5,
        sleep_hours: 7,
        activities: [],
        triggers: [],
        notes: ""
      });
    }
    setIsSaved(false);
  }, [selectedDate, moodEntries]);

  const saveMoodMutation = useMutation({
    mutationFn: async (data) => {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      const existingEntry = moodEntries.find(entry => entry.date === dateStr);
      
      if (existingEntry) {
        return base44.entities.MoodEntry.update(existingEntry.id, { ...data, date: dateStr });
      } else {
        return base44.entities.MoodEntry.create({ ...data, date: dateStr });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    },
  });

  const handleSave = () => {
    if (moodData.mood) {
      saveMoodMutation.mutate(moodData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Sparkles className="w-10 h-10 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{format(selectedDate, "EEEE d MMMM yyyy", { locale })}</span>
                  <CalendarIcon className="w-5 h-5 text-gray-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">{t.selectMood}</h3>
                  <MoodSelector 
                    selectedMood={moodData.mood}
                    onSelect={(mood) => setMoodData({ ...moodData, mood })}
                    language={language}
                  />
                </div>

                <IntensitySlider
                  label={t.intensity}
                  value={moodData.intensity}
                  onChange={(value) => setMoodData({ ...moodData, intensity: value })}
                />

                <IntensitySlider
                  label={t.energy}
                  value={moodData.energy_level}
                  onChange={(value) => setMoodData({ ...moodData, energy_level: value })}
                  color="emerald"
                />

                <IntensitySlider
                  label={t.sleep}
                  value={moodData.sleep_hours}
                  onChange={(value) => setMoodData({ ...moodData, sleep_hours: value })}
                  max={12}
                  color="indigo"
                />

                <MoodNotes
                  activities={moodData.activities}
                  triggers={moodData.triggers}
                  notes={moodData.notes}
                  onActivitiesChange={(activities) => setMoodData({ ...moodData, activities })}
                  onTriggersChange={(triggers) => setMoodData({ ...moodData, triggers })}
                  onNotesChange={(notes) => setMoodData({ ...moodData, notes })}
                  language={language}
                />

                <Button
                  onClick={handleSave}
                  disabled={!moodData.mood || saveMoodMutation.isPending}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white text-lg py-6 shadow-lg"
                >
                  {isSaved ? (
                    <>✓ {t.saved}</>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-2" />
                      {t.save}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg">{t.selectDate}</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  locale={locale}
                  className="rounded-md border-0"
                />
              </CardContent>
            </Card>

            <MoodHistory moodEntries={moodEntries} language={language} />
          </div>
        </div>
      </div>
    </div>
  );
}