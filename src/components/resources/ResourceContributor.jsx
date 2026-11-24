import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  X, 
  Save, 
  Loader2, 
  CheckCircle,
  BookOpen,
  Link as LinkIcon,
  FileText,
  GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Contribuer une ressource",
    subtitle: "Partagez du contenu éducatif avec la communauté",
    titleFr: "Titre (Français)",
    titleEn: "Titre (Anglais)",
    descFr: "Description (Français)",
    descEn: "Description (Anglais)",
    contentFr: "Contenu complet (Français)",
    contentEn: "Contenu complet (Anglais)",
    type: "Type de ressource",
    category: "Catégorie",
    difficulty: "Niveau",
    duration: "Durée (minutes)",
    externalUrl: "Lien externe",
    mediaUrl: "URL du média",
    tags: "Tags (séparés par des virgules)",
    targetConditions: "Conditions ciblées",
    addReference: "Ajouter une référence scientifique",
    referenceTitle: "Titre de l'étude",
    referenceAuthors: "Auteurs",
    referenceJournal: "Journal",
    referenceYear: "Année",
    referenceDoi: "DOI",
    endorsedBy: "Approuvé par (ex: OMS, APA)",
    submit: "Soumettre pour approbation",
    submitting: "Envoi en cours...",
    success: "Ressource soumise avec succès ! Elle sera examinée par un administrateur.",
    cancel: "Annuler",
    types: {
      article: "Article",
      video: "Vidéo",
      audio: "Audio",
      exercise: "Exercice",
      meditation: "Méditation",
      guide: "Guide pratique",
      infographic: "Infographie"
    },
    categories: {
      stress_management: "Gestion du stress",
      anxiety_relief: "Soulagement de l'anxiété",
      depression_support: "Soutien dépression",
      mindfulness: "Pleine conscience",
      breathing_exercises: "Exercices de respiration",
      sleep_improvement: "Amélioration du sommeil",
      self_care: "Soin de soi",
      crisis_support: "Soutien en crise",
      trauma_healing: "Guérison du trauma",
      emotional_regulation: "Régulation émotionnelle",
      cognitive_therapy: "Thérapie cognitive",
      relationships: "Relations"
    },
    difficulties: {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé"
    }
  },
  en: {
    title: "Contribute a Resource",
    subtitle: "Share educational content with the community",
    titleFr: "Title (French)",
    titleEn: "Title (English)",
    descFr: "Description (French)",
    descEn: "Description (English)",
    contentFr: "Full content (French)",
    contentEn: "Full content (English)",
    type: "Resource type",
    category: "Category",
    difficulty: "Level",
    duration: "Duration (minutes)",
    externalUrl: "External link",
    mediaUrl: "Media URL",
    tags: "Tags (comma separated)",
    targetConditions: "Target conditions",
    addReference: "Add scientific reference",
    referenceTitle: "Study title",
    referenceAuthors: "Authors",
    referenceJournal: "Journal",
    referenceYear: "Year",
    referenceDoi: "DOI",
    endorsedBy: "Endorsed by (e.g., WHO, APA)",
    submit: "Submit for approval",
    submitting: "Submitting...",
    success: "Resource submitted successfully! It will be reviewed by an administrator.",
    cancel: "Cancel",
    types: {
      article: "Article",
      video: "Video",
      audio: "Audio",
      exercise: "Exercise",
      meditation: "Meditation",
      guide: "Practical guide",
      infographic: "Infographic"
    },
    categories: {
      stress_management: "Stress management",
      anxiety_relief: "Anxiety relief",
      depression_support: "Depression support",
      mindfulness: "Mindfulness",
      breathing_exercises: "Breathing exercises",
      sleep_improvement: "Sleep improvement",
      self_care: "Self-care",
      crisis_support: "Crisis support",
      trauma_healing: "Trauma healing",
      emotional_regulation: "Emotional regulation",
      cognitive_therapy: "Cognitive therapy",
      relationships: "Relationships"
    },
    difficulties: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced"
    }
  }
};

export default function ResourceContributor({ language = "fr", user, onClose, onSuccess }) {
  const t = translations[language];
  const queryClient = useQueryClient();
  const [showSuccess, setShowSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title_fr: "",
    title_en: "",
    description_fr: "",
    description_en: "",
    content_fr: "",
    content_en: "",
    type: "article",
    category: "mindfulness",
    difficulty: "beginner",
    duration_minutes: null,
    external_url: "",
    media_url: "",
    tags: "",
    target_conditions: "",
    endorsed_by: "",
    scientific_references: []
  });

  const [newReference, setNewReference] = useState({
    title: "",
    authors: "",
    journal: "",
    year: new Date().getFullYear(),
    doi: ""
  });

  const submitMutation = useMutation({
    mutationFn: async (data) => {
      const resourceData = {
        ...data,
        tags: data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
        target_conditions: data.target_conditions ? data.target_conditions.split(",").map(t => t.trim()).filter(Boolean) : [],
        endorsed_by: data.endorsed_by ? data.endorsed_by.split(",").map(t => t.trim()).filter(Boolean) : [],
        contributor_email: user?.email,
        contributor_name: user?.full_name || user?.email,
        status: "pending",
        duration_minutes: data.duration_minutes || null
      };
      
      return await base44.entities.Resource.create(resourceData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      setShowSuccess(true);
      setTimeout(() => {
        onSuccess?.();
      }, 2000);
    }
  });

  const handleAddReference = () => {
    if (newReference.title) {
      setFormData(prev => ({
        ...prev,
        scientific_references: [...prev.scientific_references, { ...newReference }]
      }));
      setNewReference({ title: "", authors: "", journal: "", year: new Date().getFullYear(), doi: "" });
    }
  };

  const handleRemoveReference = (index) => {
    setFormData(prev => ({
      ...prev,
      scientific_references: prev.scientific_references.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitMutation.mutate(formData);
  };

  if (showSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center p-8"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">{t.success}</h3>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-gray-900">{t.title}</h2>
            <p className="text-sm text-gray-500">{t.subtitle}</p>
          </div>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Fermer" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>{t.titleFr} *</Label>
          <Input
            value={formData.title_fr}
            onChange={(e) => setFormData({ ...formData, title_fr: e.target.value })}
            required
          />
        </div>
        <div>
          <Label>{t.titleEn} *</Label>
          <Input
            value={formData.title_en}
            onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>{t.descFr}</Label>
          <Textarea
            value={formData.description_fr}
            onChange={(e) => setFormData({ ...formData, description_fr: e.target.value })}
            rows={3}
          />
        </div>
        <div>
          <Label>{t.descEn}</Label>
          <Textarea
            value={formData.description_en}
            onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
            rows={3}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>{t.type} *</Label>
          <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(t.types).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t.category} *</Label>
          <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(t.categories).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t.difficulty}</Label>
          <Select value={formData.difficulty} onValueChange={(v) => setFormData({ ...formData, difficulty: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(t.difficulties).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>{t.externalUrl}</Label>
          <div className="relative">
            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={formData.external_url}
              onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
              className="pl-10"
              placeholder="https://..."
            />
          </div>
        </div>
        <div>
          <Label>{t.duration}</Label>
          <Input
            type="number"
            value={formData.duration_minutes || ""}
            onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || null })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>{t.tags}</Label>
          <Input
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            placeholder="CBT, relaxation, breathing..."
          />
        </div>
        <div>
          <Label>{t.endorsedBy}</Label>
          <Input
            value={formData.endorsed_by}
            onChange={(e) => setFormData({ ...formData, endorsed_by: e.target.value })}
            placeholder="WHO, APA, NIMH..."
          />
        </div>
      </div>

      {/* Scientific References */}
      <Card className="border-dashed">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            {t.addReference}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {formData.scientific_references.length > 0 && (
            <div className="space-y-2 mb-4">
              {formData.scientific_references.map((ref, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                  <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{ref.title}</p>
                    <p className="text-xs text-gray-500">{ref.authors} ({ref.year})</p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" aria-label="Supprimer cette référence" onClick={() => handleRemoveReference(index)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <Input
              placeholder={t.referenceTitle}
              value={newReference.title}
              onChange={(e) => setNewReference({ ...newReference, title: e.target.value })}
            />
            <Input
              placeholder={t.referenceAuthors}
              value={newReference.authors}
              onChange={(e) => setNewReference({ ...newReference, authors: e.target.value })}
            />
            <Input
              placeholder={t.referenceJournal}
              value={newReference.journal}
              onChange={(e) => setNewReference({ ...newReference, journal: e.target.value })}
            />
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder={t.referenceYear}
                value={newReference.year}
                onChange={(e) => setNewReference({ ...newReference, year: parseInt(e.target.value) })}
                className="w-24"
              />
              <Input
                placeholder={t.referenceDoi}
                value={newReference.doi}
                onChange={(e) => setNewReference({ ...newReference, doi: e.target.value })}
                className="flex-1"
              />
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleAddReference} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            {t.addReference}
          </Button>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={onClose}>
          {t.cancel}
        </Button>
        <Button 
          type="submit" 
          disabled={submitMutation.isPending || !formData.title_fr || !formData.title_en}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
        >
          {submitMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {t.submitting}
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              {t.submit}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}