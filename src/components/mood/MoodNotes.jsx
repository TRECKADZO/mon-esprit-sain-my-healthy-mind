import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, X, Sparkles } from "lucide-react";

const translations = {
  fr: {
    notes: "Notes personnelles",
    placeholder: "Qu'est-ce qui influence votre humeur aujourd'hui ?",
    activities: "Activités du jour",
    triggers: "Déclencheurs",
    addActivity: "Ajouter une activité",
    addTrigger: "Ajouter un déclencheur",
    activityPlaceholder: "ex: sport, lecture, travail...",
    triggerPlaceholder: "ex: stress au travail, manque de sommeil...",
    pointsAwarded: "+10 points gagnés !"
  },
  en: {
    notes: "Personal notes",
    placeholder: "What's affecting your mood today?",
    activities: "Today's activities",
    triggers: "Triggers",
    addActivity: "Add activity",
    addTrigger: "Add trigger",
    activityPlaceholder: "e.g., exercise, reading, work...",
    triggerPlaceholder: "e.g., work stress, lack of sleep...",
    pointsAwarded: "+10 points earned!"
  }
};

export default function MoodNotes({ notes, activities, triggers, onChange, language }) {
  const [newActivity, setNewActivity] = useState("");
  const [newTrigger, setNewTrigger] = useState("");
  const [pointsAwarded, setPointsAwarded] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const awardPointsMutation = useMutation({
    mutationFn: async () => {
      const progress = await base44.entities.UserProgress.list();
      if (progress.length > 0) {
        await base44.entities.UserProgress.update(progress[0].id, {
          total_points: (progress[0].total_points || 0) + 10
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProgress'] });
      setPointsAwarded(true);
      setTimeout(() => setPointsAwarded(false), 3000);
    },
  });

  // Award points on first daily mood log
  useEffect(() => {
    const checkAndAwardPoints = async () => {
      const today = new Date().toISOString().split('T')[0];
      const pointsAwardedToday = localStorage.getItem(`mood_points_${today}`);
      
      if (!pointsAwardedToday && notes) {
        awardPointsMutation.mutate();
        localStorage.setItem(`mood_points_${today}`, 'true');
      }
    };

    if (notes) {
      checkAndAwardPoints();
    }
  }, [notes]);

  const handleAddActivity = () => {
    if (newActivity.trim()) {
      onChange('activities', [...(activities || []), newActivity.trim()]);
      setNewActivity("");
    }
  };

  const handleAddTrigger = () => {
    if (newTrigger.trim()) {
      onChange('triggers', [...(triggers || []), newTrigger.trim()]);
      setNewTrigger("");
    }
  };

  const handleRemoveActivity = (index) => {
    const updated = [...(activities || [])];
    updated.splice(index, 1);
    onChange('activities', updated);
  };

  const handleRemoveTrigger = (index) => {
    const updated = [...(triggers || [])];
    updated.splice(index, 1);
    onChange('triggers', updated);
  };

  return (
    <div className="space-y-6">
      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t.notes}
        </label>
        <Textarea
          value={notes || ""}
          onChange={(e) => onChange('notes', e.target.value)}
          placeholder={t.placeholder}
          className="min-h-[120px]"
        />
      </div>

      {/* Activities */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t.activities}
        </label>
        <div className="flex gap-2 mb-3">
          <Input
            value={newActivity}
            onChange={(e) => setNewActivity(e.target.value)}
            placeholder={t.activityPlaceholder}
            onKeyDown={(e) => e.key === 'Enter' && handleAddActivity()}
          />
          <Button onClick={handleAddActivity} size="icon" variant="outline">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {activities?.map((activity, index) => (
            <Badge key={index} variant="secondary" className="pr-1">
              {activity}
              <button
                onClick={() => handleRemoveActivity(index)}
                className="ml-2 hover:bg-gray-300 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      {/* Triggers */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t.triggers}
        </label>
        <div className="flex gap-2 mb-3">
          <Input
            value={newTrigger}
            onChange={(e) => setNewTrigger(e.target.value)}
            placeholder={t.triggerPlaceholder}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTrigger()}
          />
          <Button onClick={handleAddTrigger} size="icon" variant="outline">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {triggers?.map((trigger, index) => (
            <Badge key={index} variant="destructive" className="pr-1">
              {trigger}
              <button
                onClick={() => handleRemoveTrigger(index)}
                className="ml-2 hover:bg-red-700 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      {/* Points Notification */}
      {pointsAwarded && (
        <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl">
          <Sparkles className="w-5 h-5 text-yellow-600" />
          <span className="text-sm font-medium text-yellow-800">{t.pointsAwarded}</span>
        </div>
      )}
    </div>
  );
}