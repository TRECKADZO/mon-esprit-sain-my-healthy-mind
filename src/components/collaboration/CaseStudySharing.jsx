import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { MobileSelect } from "@/components/ui/mobile-select";
import { 
  FileText, 
  Plus, 
  Eye, 
  MessageSquare, 
  ThumbsUp, 
  Shield,
  AlertCircle,
  CheckCircle,
  Lock,
  Users
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import CaseStudyDetailDialog from "./CaseStudyDetailDialog";

const translations = {
  fr: {
    title: "Cas Cliniques Partagés",
    subtitle: "Partagez et consultez des cas anonymisés avec vos pairs",
    shareCase: "Partager un cas",
    myCases: "Mes cas",
    allCases: "Tous les cas",
    newCase: "Nouveau cas clinique",
    caseTitle: "Titre du cas",
    specialty: "Domaine",
    ageRange: "Tranche d'âge",
    summary: "Résumé anonymisé",
    symptoms: "Symptômes",
    treatment: "Approche thérapeutique",
    challenges: "Défis rencontrés",
    questions: "Questions pour les pairs",
    duration: "Durée (semaines)",
    outcome: "Résultat",
    consent: "Type de consentement",
    publish: "Publier",
    cancel: "Annuler",
    views: "vues",
    comments: "commentaires",
    helpful: "utile",
    addComment: "Ajouter un avis",
    viewCase: "Voir le cas",
    consentRecorded: "Consentement consigné le",
    noCases: "Aucun cas partagé",
    consentRequired: "Assurez-vous d'avoir le consentement approprié",
    anonymized: "Toutes les données doivent être anonymisées",
    specialties: {
      anxiety: "Anxiété",
      depression: "Dépression",
      trauma: "Trauma",
      addiction: "Addiction",
      eating_disorders: "Troubles alimentaires",
      personality_disorders: "Troubles personnalité",
      bipolar: "Trouble bipolaire",
      schizophrenia: "Schizophrénie",
      ocd: "TOC",
      phobias: "Phobies",
      stress: "Stress",
      other: "Autre"
    },
    ageRanges: {
      child: "Enfant (0-12)",
      adolescent: "Adolescent (13-17)",
      young_adult: "Jeune adulte (18-25)",
      adult: "Adulte (26-65)",
      senior: "Senior (65+)"
    },
    outcomes: {
      ongoing: "En cours",
      improved: "Amélioré",
      resolved: "Résolu",
      referred: "Référé",
      terminated: "Terminé"
    },
    consentTypes: {
      explicit: "Consentement explicite",
      implicit: "Consentement implicite",
      anonymized: "Anonymisé (pas d'info identifiable)"
    }
  },
  en: {
    title: "Shared Case Studies",
    subtitle: "Share and review anonymized cases with peers",
    shareCase: "Share case",
    myCases: "My cases",
    allCases: "All cases",
    newCase: "New case study",
    caseTitle: "Case title",
    specialty: "Specialty area",
    ageRange: "Age range",
    summary: "Anonymized summary",
    symptoms: "Symptoms",
    treatment: "Treatment approach",
    challenges: "Challenges faced",
    questions: "Questions for peers",
    duration: "Duration (weeks)",
    outcome: "Outcome",
    consent: "Consent type",
    publish: "Publish",
    cancel: "Cancel",
    views: "views",
    comments: "comments",
    helpful: "helpful",
    addComment: "Add feedback",
    viewCase: "View case",
    consentRecorded: "Consent recorded on",
    noCases: "No shared cases",
    consentRequired: "Ensure you have appropriate consent",
    anonymized: "All data must be anonymized",
    specialties: {
      anxiety: "Anxiety",
      depression: "Depression",
      trauma: "Trauma",
      addiction: "Addiction",
      eating_disorders: "Eating disorders",
      personality_disorders: "Personality disorders",
      bipolar: "Bipolar disorder",
      schizophrenia: "Schizophrenia",
      ocd: "OCD",
      phobias: "Phobias",
      stress: "Stress",
      other: "Other"
    },
    ageRanges: {
      child: "Child (0-12)",
      adolescent: "Adolescent (13-17)",
      young_adult: "Young adult (18-25)",
      adult: "Adult (26-65)",
      senior: "Senior (65+)"
    },
    outcomes: {
      ongoing: "Ongoing",
      improved: "Improved",
      resolved: "Resolved",
      referred: "Referred",
      terminated: "Terminated"
    },
    consentTypes: {
      explicit: "Explicit consent",
      implicit: "Implicit consent",
      anonymized: "Anonymized (no identifiable info)"
    }
  }
};

export default function CaseStudySharing({ language = "fr", user }) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [formData, setFormData] = useState({
    title: "",
    specialty_area: "",
    patient_age_range: "",
    case_summary: "",
    symptoms: [],
    treatment_approach: "",
    challenges: "",
    questions_for_peers: [],
    duration_weeks: "",
    outcome: "ongoing",
    consent_type: "anonymized",
    tags: []
  });
  const [newSymptom, setNewSymptom] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [selectedCase, setSelectedCase] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: cases } = useQuery({
    queryKey: ['caseStudies'],
    queryFn: () => base44.entities.CaseStudy.list('-created_date'),
    initialData: [],
  });

  const createCaseMutation = useMutation({
    mutationFn: async (caseData) => {
      return await base44.entities.CaseStudy.create({
        ...caseData,
        case_id: `CASE-${Date.now()}`,
        consent_recorded_at: new Date().toISOString(),
        consent_declared_by: user?.email,
        is_published: true,
        view_count: 0,
        comment_count: 0,
        helpful_count: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caseStudies'] });
      setShowForm(false);
      resetForm();
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      specialty_area: "",
      patient_age_range: "",
      case_summary: "",
      symptoms: [],
      treatment_approach: "",
      challenges: "",
      questions_for_peers: [],
      duration_weeks: "",
      outcome: "ongoing",
      consent_type: "anonymized",
      tags: []
    });
  };

  const addSymptom = () => {
    if (newSymptom.trim()) {
      setFormData(prev => ({
        ...prev,
        symptoms: [...prev.symptoms, newSymptom.trim()]
      }));
      setNewSymptom("");
    }
  };

  const addQuestion = () => {
    if (newQuestion.trim()) {
      setFormData(prev => ({
        ...prev,
        questions_for_peers: [...prev.questions_for_peers, newQuestion.trim()]
      }));
      setNewQuestion("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createCaseMutation.mutate(formData);
  };

  const filteredCases = filter === "all" 
    ? cases 
    : cases.filter(c => c.created_by === user?.email);

  if (showForm) {
    return (
      <Card className="border-none shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">{t.newCase}</CardTitle>
          <div className="flex gap-2 mt-3">
            <Badge className="bg-yellow-100 text-yellow-800">
              <AlertCircle className="w-3 h-3 mr-1" />
              {t.consentRequired}
            </Badge>
            <Badge className="bg-blue-100 text-blue-800">
              <Shield className="w-3 h-3 mr-1" />
              {t.anonymized}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t.caseTitle} *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Cas d'anxiété généralisée résistante..."
                  required
                />
              </div>

              <div>
                <Label>{t.specialty} *</Label>
                <MobileSelect
                  value={formData.specialty_area}
                  onValueChange={(value) => setFormData({...formData, specialty_area: value})}
                  placeholder={t.specialty}
                  options={Object.keys(t.specialties).map(key => ({
                    value: key,
                    label: t.specialties[key],
                  }))}
                  className="w-full"
                />
              </div>

              <div>
                <Label>{t.ageRange} *</Label>
                <MobileSelect
                  value={formData.patient_age_range}
                  onValueChange={(value) => setFormData({...formData, patient_age_range: value})}
                  placeholder={t.ageRange}
                  options={Object.keys(t.ageRanges).map(key => ({
                    value: key,
                    label: t.ageRanges[key],
                  }))}
                  className="w-full"
                />
              </div>

              <div>
                <Label>{t.consent} *</Label>
                <MobileSelect
                  value={formData.consent_type}
                  onValueChange={(value) => setFormData({...formData, consent_type: value})}
                  placeholder={t.consent}
                  options={Object.keys(t.consentTypes).map(key => ({
                    value: key,
                    label: t.consentTypes[key],
                  }))}
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <Label>{t.summary} *</Label>
              <Textarea
                value={formData.case_summary}
                onChange={(e) => setFormData({...formData, case_summary: e.target.value})}
                placeholder="Patient présente symptômes d'anxiété depuis 6 mois, résistant aux interventions habituelles..."
                rows={4}
                required
              />
            </div>

            <div>
              <Label>{t.symptoms}</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newSymptom}
                  onChange={(e) => setNewSymptom(e.target.value)}
                  placeholder="Ex: Insomnie, palpitations..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSymptom())}
                />
                <Button type="button" onClick={addSymptom}>+</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.symptoms.map((symptom, idx) => (
                  <Badge key={idx} className="bg-purple-100 text-purple-800 cursor-pointer" 
                    onClick={() => setFormData({...formData, symptoms: formData.symptoms.filter((_, i) => i !== idx)})}>
                    {symptom} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label>{t.treatment}</Label>
              <Textarea
                value={formData.treatment_approach}
                onChange={(e) => setFormData({...formData, treatment_approach: e.target.value})}
                placeholder="TCC, exposition graduelle, techniques de relaxation..."
                rows={3}
              />
            </div>

            <div>
              <Label>{t.challenges}</Label>
              <Textarea
                value={formData.challenges}
                onChange={(e) => setFormData({...formData, challenges: e.target.value})}
                placeholder="Résistance aux exercices d'exposition, comorbidité dépressive..."
                rows={3}
              />
            </div>

            <div>
              <Label>{t.questions}</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Quelle approche recommanderiez-vous ?"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addQuestion())}
                />
                <Button type="button" onClick={addQuestion}>+</Button>
              </div>
              <div className="space-y-2">
                {formData.questions_for_peers.map((q, idx) => (
                  <div key={idx} className="p-2 bg-blue-50 rounded-lg text-sm flex items-start gap-2">
                    <span className="font-bold text-blue-600">{idx + 1}.</span>
                    <span className="flex-1">{q}</span>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, questions_for_peers: formData.questions_for_peers.filter((_, i) => i !== idx)})}
                      className="text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                {t.cancel}
              </Button>
              <Button type="submit" disabled={createCaseMutation.isPending} className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                <FileText className="w-4 h-4 mr-2" />
                {t.publish}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t.shareCase}
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          onClick={() => setFilter("all")}
        >
          {t.allCases}
        </Button>
        <Button
          variant={filter === "mine" ? "default" : "outline"}
          onClick={() => setFilter("mine")}
        >
          {t.myCases}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCases.map((caseStudy, idx) => (
          <motion.div
            key={caseStudy.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card className="border-none shadow-lg hover:shadow-xl transition-all">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-lg flex-1">{caseStudy.title}</CardTitle>
                  <Badge className="bg-purple-100 text-purple-800">
                    {t.specialties[caseStudy.specialty_area]}
                  </Badge>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs">
                    {t.ageRanges[caseStudy.patient_age_range]}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <Lock className="w-3 h-3 mr-1" />
                    {t.consentTypes[caseStudy.consent_type]}
                  </Badge>
                  {caseStudy.consent_recorded_at && (
                    <Badge variant="outline" className="text-xs">
                      {t.consentRecorded} {format(new Date(caseStudy.consent_recorded_at), "d MMM yyyy", { locale })}
                    </Badge>
                  )}
                  {caseStudy.outcome && (
                    <Badge className="bg-green-100 text-green-800 text-xs">
                      {t.outcomes[caseStudy.outcome]}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                  {caseStudy.case_summary}
                </p>

                {caseStudy.symptoms && caseStudy.symptoms.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {caseStudy.symptoms.slice(0, 4).map((symptom, i) => (
                        <span key={i} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                          {symptom}
                        </span>
                      ))}
                      {caseStudy.symptoms.length > 4 && (
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                          +{caseStudy.symptoms.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {caseStudy.view_count} {t.views}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" />
                    {caseStudy.comment_count} {t.comments}
                  </span>
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" />
                    {caseStudy.helpful_count} {t.helpful}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    {format(new Date(caseStudy.created_date), "d MMM yyyy", { locale })}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedCase(caseStudy)}
                  >
                    {t.viewCase}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredCases.length === 0 && (
        <Card className="border-none shadow-xl">
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noCases}</p>
          </CardContent>
        </Card>
      )}

      <CaseStudyDetailDialog
        caseStudy={selectedCase}
        open={!!selectedCase}
        onOpenChange={(open) => !open && setSelectedCase(null)}
        language={language}
      />
    </div>
  );
}