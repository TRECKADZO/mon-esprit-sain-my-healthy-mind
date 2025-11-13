import React, { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Shield, Plus, Tag } from "lucide-react";
import { useEncryption } from "../security/useEncryption";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    notes: "Notes personnelles",
    notesPlaceholder: "Comment vous sentez-vous ? Qu'est-ce qui a influencé votre humeur ?",
    activities: "Activités",
    activitiesPlaceholder: "Ex: sport, travail, sortie...",
    customActivity: "Activité personnalisée",
    add: "Ajouter",
    triggers: "Déclencheurs",
    triggersPlaceholder: "Ex: stress, conflit, fatigue...",
    customTrigger: "Déclencheur personnalisé",
    encrypted: "Notes cryptées",
    encryptionEnabled: "Vos notes seront cryptées pour plus de confidentialité",
    suggested: "Suggérés",
    custom: "Personnalisés"
  },
  en: {
    notes: "Personal notes",
    notesPlaceholder: "How are you feeling? What influenced your mood?",
    activities: "Activities",
    activitiesPlaceholder: "Ex: exercise, work, outing...",
    customActivity: "Custom activity",
    add: "Add",
    triggers: "Triggers",
    triggersPlaceholder: "Ex: stress, conflict, fatigue...",
    customTrigger: "Custom trigger",
    encrypted: "Encrypted notes",
    encryptionEnabled: "Your notes will be encrypted for privacy",
    suggested: "Suggested",
    custom: "Custom"
  }
};

const suggestedActivities = {
  fr: ["Sport", "Travail", "Sortie", "Lecture", "Méditation", "Cuisine", "Musique", "Amis", "Famille", "Nature"],
  en: ["Exercise", "Work", "Outing", "Reading", "Meditation", "Cooking", "Music", "Friends", "Family", "Nature"]
};

const suggestedTriggers = {
  fr: ["Stress", "Fatigue", "Conflit", "Insomnie", "Pression", "Solitude", "Inquiétude", "Changement"],
  en: ["Stress", "Fatigue", "Conflict", "Insomnia", "Pressure", "Loneliness", "Worry", "Change"]
};

export default function EnhancedMoodNotes({ 
  notes, 
  activities = [], 
  triggers = [],
  customActivityTags = [],
  customTriggerTags = [],
  onChange, 
  language, 
  userEmail 
}) {
  const [activityInput, setActivityInput] = useState("");
  const [triggerInput, setTriggerInput] = useState("");
  const [showActivityInput, setShowActivityInput] = useState(false);
  const [showTriggerInput, setShowTriggerInput] = useState(false);
  
  const { isInitialized } = useEncryption(userEmail);
  const t = translations[language];
  const suggestedActs = suggestedActivities[language];
  const suggestedTrigs = suggestedTriggers[language];

  const handleAddActivity = () => {
    if (activityInput.trim()) {
      onChange('activities', [...activities, activityInput.trim()]);
      onChange('custom_activity_tags', [...customActivityTags, activityInput.trim()]);
      setActivityInput("");
      setShowActivityInput(false);
    }
  };

  const handleAddTrigger = () => {
    if (triggerInput.trim()) {
      onChange('triggers', [...triggers, triggerInput.trim()]);
      onChange('custom_trigger_tags', [...customTriggerTags, triggerInput.trim()]);
      setTriggerInput("");
      setShowTriggerInput(false);
    }
  };

  const handleToggleActivity = (activity) => {
    if (activities.includes(activity)) {
      onChange('activities', activities.filter(a => a !== activity));
    } else {
      onChange('activities', [...activities, activity]);
    }
  };

  const handleToggleTrigger = (trigger) => {
    if (triggers.includes(trigger)) {
      onChange('triggers', triggers.filter(t => t !== trigger));
    } else {
      onChange('triggers', [...triggers, trigger]);
    }
  };

  const handleRemoveActivity = (activity) => {
    onChange('activities', activities.filter(a => a !== activity));
  };

  const handleRemoveTrigger = (trigger) => {
    onChange('triggers', triggers.filter(t => t !== trigger));
  };

  return (
    <div className="space-y-6">
      {/* Notes */}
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

      {/* Activities */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-3 block flex items-center gap-2">
          <Tag className="w-4 h-4 text-blue-500" />
          {t.activities}
        </label>
        
        {/* Suggested activities */}
        <div className="mb-3">
          <p className="text-xs text-gray-500 mb-2">{t.suggested}</p>
          <div className="flex flex-wrap gap-2">
            {suggestedActs.map((activity) => (
              <Badge
                key={activity}
                variant={activities.includes(activity) ? "default" : "outline"}
                className={`cursor-pointer transition-all ${
                  activities.includes(activity) 
                    ? 'bg-blue-500 text-white' 
                    : 'hover:bg-blue-50'
                }`}
                onClick={() => handleToggleActivity(activity)}
              >
                {activity}
                {activities.includes(activity) && <X className="w-3 h-3 ml-1" />}
              </Badge>
            ))}
          </div>
        </div>

        {/* Custom activities */}
        {activities.filter(a => !suggestedActs.includes(a)).length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-gray-500 mb-2">{t.custom}</p>
            <div className="flex flex-wrap gap-2">
              {activities.filter(a => !suggestedActs.includes(a)).map((activity, index) => (
                <Badge key={index} className="bg-purple-100 text-purple-800 gap-2">
                  {activity}
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-red-500"
                    onClick={() => handleRemoveActivity(activity)}
                  />
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Add custom activity */}
        {showActivityInput ? (
          <div className="flex gap-2">
            <Input
              value={activityInput}
              onChange={(e) => setActivityInput(e.target.value)}
              placeholder={t.activitiesPlaceholder}
              className="flex-1"
              onKeyPress={(e) => e.key === 'Enter' && handleAddActivity()}
            />
            <Button onClick={handleAddActivity} size="sm" className="bg-blue-500 text-white">
              <Plus className="w-4 h-4 mr-1" />
              {t.add}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowActivityInput(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowActivityInput(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t.customActivity}
          </Button>
        )}
      </div>

      {/* Triggers */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-3 block flex items-center gap-2">
          <Tag className="w-4 h-4 text-orange-500" />
          {t.triggers}
        </label>
        
        {/* Suggested triggers */}
        <div className="mb-3">
          <p className="text-xs text-gray-500 mb-2">{t.suggested}</p>
          <div className="flex flex-wrap gap-2">
            {suggestedTrigs.map((trigger) => (
              <Badge
                key={trigger}
                variant={triggers.includes(trigger) ? "default" : "outline"}
                className={`cursor-pointer transition-all ${
                  triggers.includes(trigger) 
                    ? 'bg-orange-500 text-white' 
                    : 'hover:bg-orange-50'
                }`}
                onClick={() => handleToggleTrigger(trigger)}
              >
                {trigger}
                {triggers.includes(trigger) && <X className="w-3 h-3 ml-1" />}
              </Badge>
            ))}
          </div>
        </div>

        {/* Custom triggers */}
        {triggers.filter(t => !suggestedTrigs.includes(t)).length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-gray-500 mb-2">{t.custom}</p>
            <div className="flex flex-wrap gap-2">
              {triggers.filter(t => !suggestedTrigs.includes(t)).map((trigger, index) => (
                <Badge key={index} className="bg-red-100 text-red-800 gap-2">
                  {trigger}
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-red-500"
                    onClick={() => handleRemoveTrigger(trigger)}
                  />
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Add custom trigger */}
        {showTriggerInput ? (
          <div className="flex gap-2">
            <Input
              value={triggerInput}
              onChange={(e) => setTriggerInput(e.target.value)}
              placeholder={t.triggersPlaceholder}
              className="flex-1"
              onKeyPress={(e) => e.key === 'Enter' && handleAddTrigger()}
            />
            <Button onClick={handleAddTrigger} size="sm" className="bg-orange-500 text-white">
              <Plus className="w-4 h-4 mr-1" />
              {t.add}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowTriggerInput(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowTriggerInput(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t.customTrigger}
          </Button>
        )}
      </div>
    </div>
  );
}