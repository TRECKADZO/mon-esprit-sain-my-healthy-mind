import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";

const translations = {
  fr: {
    activities: "Activités",
    addActivity: "Ajouter une activité",
    triggers: "Déclencheurs",
    addTrigger: "Ajouter un déclencheur",
    notes: "Notes personnelles",
    placeholder: "Écrivez vos pensées, réflexions ou tout ce qui vous vient à l'esprit..."
  },
  en: {
    activities: "Activities",
    addActivity: "Add activity",
    triggers: "Triggers",
    addTrigger: "Add trigger",
    notes: "Personal notes",
    placeholder: "Write your thoughts, reflections, or anything that comes to mind..."
  }
};

export default function MoodNotes({ 
  activities, 
  triggers, 
  notes, 
  onActivitiesChange, 
  onTriggersChange, 
  onNotesChange,
  language 
}) {
  const [newActivity, setNewActivity] = useState("");
  const [newTrigger, setNewTrigger] = useState("");
  const t = translations[language];

  const addActivity = () => {
    if (newActivity.trim()) {
      onActivitiesChange([...activities, newActivity.trim()]);
      setNewActivity("");
    }
  };

  const removeActivity = (index) => {
    onActivitiesChange(activities.filter((_, i) => i !== index));
  };

  const addTrigger = () => {
    if (newTrigger.trim()) {
      onTriggersChange([...triggers, newTrigger.trim()]);
      setNewTrigger("");
    }
  };

  const removeTrigger = (index) => {
    onTriggersChange(triggers.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">{t.activities}</h3>
        <div className="flex gap-2 mb-3">
          <Input
            value={newActivity}
            onChange={(e) => setNewActivity(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addActivity()}
            placeholder={t.addActivity}
            className="flex-1"
          />
          <Button onClick={addActivity} size="icon" variant="outline">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {activities.map((activity, index) => (
            <Badge key={index} variant="secondary" className="pl-3 pr-1 py-1">
              {activity}
              <button
                onClick={() => removeActivity(index)}
                className="ml-2 hover:bg-gray-300 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">{t.triggers}</h3>
        <div className="flex gap-2 mb-3">
          <Input
            value={newTrigger}
            onChange={(e) => setNewTrigger(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTrigger()}
            placeholder={t.addTrigger}
            className="flex-1"
          />
          <Button onClick={addTrigger} size="icon" variant="outline">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {triggers.map((trigger, index) => (
            <Badge key={index} variant="destructive" className="pl-3 pr-1 py-1">
              {trigger}
              <button
                onClick={() => removeTrigger(index)}
                className="ml-2 hover:bg-red-700 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">{t.notes}</h3>
        <Textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder={t.placeholder}
          className="min-h-[120px] resize-none"
        />
      </div>
    </div>
  );
}