import React, { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X, Shield } from "lucide-react";
import { useEncryption } from "../security/useEncryption";

const translations = {
  fr: {
    notes: "Notes personnelles",
    notesPlaceholder: "Comment vous sentez-vous ? Qu'est-ce qui a influencé votre humeur ?",
    activities: "Activités",
    activitiesPlaceholder: "Ex: sport, travail, sortie...",
    add: "Ajouter",
    triggers: "Déclencheurs",
    triggersPlaceholder: "Ex: stress, conflit, fatigue...",
    encrypted: "Notes cryptées",
    encryptionEnabled: "Vos notes seront cryptées pour plus de confidentialité"
  },
  en: {
    notes: "Personal notes",
    notesPlaceholder: "How are you feeling? What influenced your mood?",
    activities: "Activities",
    activitiesPlaceholder: "Ex: exercise, work, outing...",
    add: "Add",
    triggers: "Triggers",
    triggersPlaceholder: "Ex: stress, conflict, fatigue...",
    encrypted: "Encrypted notes",
    encryptionEnabled: "Your notes will be encrypted for privacy"
  }
};

export default function MoodNotes({ notes, activities, triggers, onChange, language, userEmail }) {
  const [activityInput, setActivityInput] = useState("");
  const [triggerInput, setTriggerInput] = useState("");
  const { isInitialized } = useEncryption(userEmail);
  const t = translations[language];

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (activityInput.trim()) {
      onChange('activities', [...(activities || []), activityInput.trim()]);
      setActivityInput("");
    }
  };

  const handleAddTrigger = (e) => {
    e.preventDefault();
    if (triggerInput.trim()) {
      onChange('triggers', [...(triggers || []), triggerInput.trim()]);
      setTriggerInput("");
    }
  };

  const handleRemoveActivity = (index) => {
    const newActivities = activities.filter((_, i) => i !== index);
    onChange('activities', newActivities);
  };

  const handleRemoveTrigger = (index) => {
    const newTriggers = triggers.filter((_, i) => i !== index);
    onChange('triggers', newTriggers);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">
            {t.notes}
          </label>
          {isInitialized && (
            <Badge className="bg-green-100 text-green-800 text-xs">
              <Shield className="w-3 h-3 mr-1" />
              {t.encrypted}
            </Badge>
          )}
        </div>
        {isInitialized && (
          <p className="text-xs text-green-600 mb-2">{t.encryptionEnabled}</p>
        )}
        <Textarea
          value={notes || ""}
          onChange={(e) => onChange('notes', e.target.value)}
          placeholder={t.notesPlaceholder}
          className="min-h-[120px]"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          {t.activities}
        </label>
        <form onSubmit={handleAddActivity} className="flex gap-2 mb-2">
          <Input
            value={activityInput}
            onChange={(e) => setActivityInput(e.target.value)}
            placeholder={t.activitiesPlaceholder}
            className="flex-1"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {t.add}
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {activities?.map((activity, index) => (
            <Badge key={index} variant="secondary" className="gap-2">
              {activity}
              <X
                className="w-3 h-3 cursor-pointer hover:text-red-500"
                onClick={() => handleRemoveActivity(index)}
              />
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          {t.triggers}
        </label>
        <form onSubmit={handleAddTrigger} className="flex gap-2 mb-2">
          <Input
            value={triggerInput}
            onChange={(e) => setTriggerInput(e.target.value)}
            placeholder={t.triggersPlaceholder}
            className="flex-1"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            {t.add}
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {triggers?.map((trigger, index) => (
            <Badge key={index} className="bg-orange-100 text-orange-800 gap-2">
              {trigger}
              <X
                className="w-3 h-3 cursor-pointer hover:text-red-500"
                onClick={() => handleRemoveTrigger(index)}
              />
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}