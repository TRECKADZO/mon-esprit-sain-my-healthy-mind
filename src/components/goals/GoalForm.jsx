import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  X, 
  Target,
  CheckCircle,
  Calendar,
  TrendingUp,
  BookOpen
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    back: "Retour",
    save: "Enregistrer",
    newGoal: "Nouvel Objectif SMART",
    editGoal: "Modifier l'Objectif",
    basicInfo: "Informations de base",
    title: "Titre de l'objectif",
    description: "Description",
    category: "Catégorie",
    smartCriteria: "Critères SMART",
    specific: "Spécifique",
    specificPlaceholder: "Que voulez-vous accomplir exactement ?",
    measurable: "Mesurable",
    measurablePlaceholder: "Comment mesurerez-vous vos progrès ?",
    achievable: "Atteignable",
    achievablePlaceholder: "Cet objectif est-il réaliste pour vous ?",
    relevant: "Réaliste/Pertinent",
    relevantPlaceholder: "Pourquoi cet objectif est-il important ?",
    timeBound: "Temporellement défini",
    timeBoundPlaceholder: "Quelle est votre échéance ?",
    measurement: "Mesure",
    targetType: "Type de mesure",
    targetValue: "Valeur cible",
    startDate: "Date de début",
    targetDate: "Date cible",
    subtasks: "Sous-tâches",
    addSubtask: "Ajouter une sous-tâche",
    subtaskTitle: "Titre de la sous-tâche",
    linkedResources: "Ressources liées",
    addResource: "Lier une ressource",
    selectResource: "Sélectionner une ressource",
    resourceNotes: "Notes sur cette ressource",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      sleep: "Sommeil",
      therapy: "Thérapie",
      meditation: "Méditation",
      exercise: "Exercice",
      social: "Social",
      other: "Autre"
    },
    targetTypes: {
      score_reduction: "Réduction de score",
      score_increase: "Augmentation de score",
      frequency: "Fréquence",
      streak: "Séquence",
      custom: "Personnalisé"
    }
  },
  en: {
    back: "Back",
    save: "Save",
    newGoal: "New SMART Goal",
    editGoal: "Edit Goal",
    basicInfo: "Basic Information",
    title: "Goal title",
    description: "Description",
    category: "Category",
    smartCriteria: "SMART Criteria",
    specific: "Specific",
    specificPlaceholder: "What exactly do you want to accomplish?",
    measurable: "Measurable",
    measurablePlaceholder: "How will you measure your progress?",
    achievable: "Achievable",
    achievablePlaceholder: "Is this goal realistic for you?",
    relevant: "Relevant",
    relevantPlaceholder: "Why is this goal important?",
    timeBound: "Time-bound",
    timeBoundPlaceholder: "What's your deadline?",
    measurement: "Measurement",
    targetType: "Measurement type",
    targetValue: "Target value",
    startDate: "Start date",
    targetDate: "Target date",
    subtasks: "Sub-tasks",
    addSubtask: "Add sub-task",
    subtaskTitle: "Sub-task title",
    linkedResources: "Linked Resources",
    addResource: "Link a resource",
    selectResource: "Select a resource",
    resourceNotes: "Notes about this resource",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      sleep: "Sleep",
      therapy: "Therapy",
      meditation: "Meditation",
      exercise: "Exercise",
      social: "Social",
      other: "Other"
    },
    targetTypes: {
      score_reduction: "Score reduction",
      score_increase: "Score increase",
      frequency: "Frequency",
      streak: "Streak",
      custom: "Custom"
    }
  }
};

export default function GoalForm({ goal, onSubmit, onCancel, resources = [], language = "fr" }) {
  const t = translations[language];
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "other",
    specific: "",
    measurable: "",
    achievable: "",
    relevant: "",
    time_bound: "",
    target_type: "custom",
    target_value: 0,
    start_date: new Date().toISOString().split('T')[0],
    target_date: "",
    subtasks: [],
    linked_resources: []
  });

  useEffect(() => {
    if (goal) {
      setFormData({
        title: goal.title || "",
        description: goal.description || "",
        category: goal.category || "other",
        specific: goal.specific || "",
        measurable: goal.measurable || "",
        achievable: goal.achievable || "",
        relevant: goal.relevant || "",
        time_bound: goal.time_bound || "",
        target_type: goal.target_type || "custom",
        target_value: goal.target_value || 0,
        start_date: goal.start_date || new Date().toISOString().split('T')[0],
        target_date: goal.target_date || "",
        subtasks: goal.subtasks || [],
        linked_resources: goal.linked_resources || []
      });
    }
  }, [goal]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addSubtask = () => {
    const newSubtask = {
      title: "",
      description: "",
      completed: false,
      order: formData.subtasks.length + 1
    };
    setFormData(prev => ({
      ...prev,
      subtasks: [...prev.subtasks, newSubtask]
    }));
  };

  const updateSubtask = (index, field, value) => {
    const updatedSubtasks = [...formData.subtasks];
    updatedSubtasks[index] = { ...updatedSubtasks[index], [field]: value };
    setFormData(prev => ({ ...prev, subtasks: updatedSubtasks }));
  };

  const removeSubtask = (index) => {
    setFormData(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index)
    }));
  };

  const addResource = () => {
    const newResource = {
      resource_id: "",
      resource_title: "",
      resource_type: "",
      notes: ""
    };
    setFormData(prev => ({
      ...prev,
      linked_resources: [...prev.linked_resources, newResource]
    }));
  };

  const updateResource = (index, field, value) => {
    const updatedResources = [...formData.linked_resources];
    if (field === "resource_id") {
      const resource = resources.find(r => r.id === value);
      if (resource) {
        updatedResources[index] = {
          ...updatedResources[index],
          resource_id: value,
          resource_title: language === "fr" ? resource.title_fr : resource.title_en,
          resource_type: resource.type
        };
      }
    } else {
      updatedResources[index] = { ...updatedResources[index], [field]: value };
    }
    setFormData(prev => ({ ...prev, linked_resources: updatedResources }));
  };

  const removeResource = (index) => {
    setFormData(prev => ({
      ...prev,
      linked_resources: prev.linked_resources.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div>
      <Button variant="ghost" onClick={onCancel} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t.back}
      </Button>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-500" />
              {goal ? t.editGoal : t.newGoal}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>{t.title}</Label>
              <Input
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                required
              />
            </div>

            <div>
              <Label>{t.description}</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
              />
            </div>

            <div>
              <Label>{t.category}</Label>
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                {Object.keys(t.categories).map(cat => (
                  <option key={cat} value={cat}>{t.categories[cat]}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* SMART Criteria */}
        <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-purple-500" />
              {t.smartCriteria}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>S - {t.specific}</Label>
              <Textarea
                value={formData.specific}
                onChange={(e) => handleChange('specific', e.target.value)}
                placeholder={t.specificPlaceholder}
                rows={2}
              />
            </div>

            <div>
              <Label>M - {t.measurable}</Label>
              <Textarea
                value={formData.measurable}
                onChange={(e) => handleChange('measurable', e.target.value)}
                placeholder={t.measurablePlaceholder}
                rows={2}
              />
            </div>

            <div>
              <Label>A - {t.achievable}</Label>
              <Textarea
                value={formData.achievable}
                onChange={(e) => handleChange('achievable', e.target.value)}
                placeholder={t.achievablePlaceholder}
                rows={2}
              />
            </div>

            <div>
              <Label>R - {t.relevant}</Label>
              <Textarea
                value={formData.relevant}
                onChange={(e) => handleChange('relevant', e.target.value)}
                placeholder={t.relevantPlaceholder}
                rows={2}
              />
            </div>

            <div>
              <Label>T - {t.timeBound}</Label>
              <Textarea
                value={formData.time_bound}
                onChange={(e) => handleChange('time_bound', e.target.value)}
                placeholder={t.timeBoundPlaceholder}
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* Measurement */}
        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              {t.measurement}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t.targetType}</Label>
                <select
                  value={formData.target_type}
                  onChange={(e) => handleChange('target_type', e.target.value)}
                  className="w-full p-2 border rounded-md"
                >
                  {Object.keys(t.targetTypes).map(type => (
                    <option key={type} value={type}>{t.targetTypes[type]}</option>
                  ))}
                </select>
              </div>

              <div>
                <Label>{t.targetValue}</Label>
                <Input
                  type="number"
                  value={formData.target_value}
                  onChange={(e) => handleChange('target_value', parseFloat(e.target.value))}
                  required
                />
              </div>

              <div>
                <Label>{t.startDate}</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => handleChange('start_date', e.target.value)}
                />
              </div>

              <div>
                <Label>{t.targetDate}</Label>
                <Input
                  type="date"
                  value={formData.target_date}
                  onChange={(e) => handleChange('target_date', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subtasks */}
        <Card className="border-none shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-orange-500" />
                {t.subtasks}
              </CardTitle>
              <Button type="button" onClick={addSubtask} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                {t.addSubtask}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {formData.subtasks.map((subtask, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-2">
                    <Input
                      placeholder={t.subtaskTitle}
                      value={subtask.title}
                      onChange={(e) => updateSubtask(index, 'title', e.target.value)}
                    />
                    <Textarea
                      placeholder={t.description}
                      value={subtask.description}
                      onChange={(e) => updateSubtask(index, 'description', e.target.value)}
                      rows={2}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSubtask(index)}
                  >
                    <X className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Linked Resources */}
        <Card className="border-none shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-500" />
                {t.linkedResources}
              </CardTitle>
              <Button type="button" onClick={addResource} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                {t.addResource}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {formData.linked_resources.map((resource, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-2">
                    <select
                      value={resource.resource_id}
                      onChange={(e) => updateResource(index, 'resource_id', e.target.value)}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="">{t.selectResource}</option>
                      {resources.map(res => (
                        <option key={res.id} value={res.id}>
                          {language === "fr" ? res.title_fr : res.title_en}
                        </option>
                      ))}
                    </select>
                    {resource.resource_id && (
                      <Textarea
                        placeholder={t.resourceNotes}
                        value={resource.notes}
                        onChange={(e) => updateResource(index, 'notes', e.target.value)}
                        rows={2}
                      />
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeResource(index)}
                  >
                    <X className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Annuler
          </Button>
          <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
            <Save className="w-4 h-4 mr-2" />
            {t.save}
          </Button>
        </div>
      </form>
    </div>
  );
}