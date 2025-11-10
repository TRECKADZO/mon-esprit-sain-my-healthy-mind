import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Save, RefreshCw, FileText, Tag, Loader2, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Notes de Séance IA",
    subtitle: "Générez et éditez vos notes",
    transcriptLabel: "Transcription ou résumé de la séance",
    transcriptPlaceholder: "Collez ici la transcription de la séance ou un résumé des points clés discutés...",
    generateNotes: "Générer les notes",
    regenerate: "Régénérer",
    generating: "Génération en cours...",
    aiGeneratedNotes: "Notes générées par IA",
    keyThemes: "Thèmes clés",
    suggestedCodes: "Codes/Tags suggérés",
    editNotes: "Modifier les notes",
    saveNotes: "Enregistrer les notes",
    cancel: "Annuler",
    notesSaved: "Notes enregistrées avec succès",
    patientName: "Nom du patient",
    sessionDate: "Date de séance",
    selectAppointment: "Sélectionner un rendez-vous",
    noAppointments: "Aucun rendez-vous récent",
    sessionSummary: "Résumé de séance",
    clinicalObservations: "Observations cliniques",
    treatmentProgress: "Progression du traitement",
    nextSteps: "Prochaines étapes",
    riskAssessment: "Évaluation des risques"
  },
  en: {
    title: "AI Session Notes",
    subtitle: "Generate and edit your notes",
    transcriptLabel: "Session transcript or summary",
    transcriptPlaceholder: "Paste here the session transcript or a summary of key points discussed...",
    generateNotes: "Generate notes",
    regenerate: "Regenerate",
    generating: "Generating...",
    aiGeneratedNotes: "AI-generated notes",
    keyThemes: "Key themes",
    suggestedCodes: "Suggested codes/tags",
    editNotes: "Edit notes",
    saveNotes: "Save notes",
    cancel: "Cancel",
    notesSaved: "Notes saved successfully",
    patientName: "Patient name",
    sessionDate: "Session date",
    selectAppointment: "Select appointment",
    noAppointments: "No recent appointments",
    sessionSummary: "Session summary",
    clinicalObservations: "Clinical observations",
    treatmentProgress: "Treatment progress",
    nextSteps: "Next steps",
    riskAssessment: "Risk assessment"
  }
};

export default function AISessionNotesGenerator({ specialistEmail, language }) {
  const [transcript, setTranscript] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [generatedNotes, setGeneratedNotes] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedNotes, setEditedNotes] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: recentAppointments } = useQuery({
    queryKey: ['recentCompletedAppointments', specialistEmail],
    queryFn: async () => {
      const appointments = await base44.entities.Appointment.filter({ 
        specialist_email: specialistEmail,
        status: 'completed'
      });
      return appointments.sort((a, b) => 
        new Date(b.appointment_date) - new Date(a.appointment_date)
      ).slice(0, 20);
    },
    enabled: !!specialistEmail,
    initialData: [],
  });

  const generateNotesMutation = useMutation({
    mutationFn: async ({ transcript, appointmentId }) => {
      const appointment = recentAppointments.find(a => a.id === appointmentId);
      
      const prompt = `Tu es un assistant pour générer des notes de séance thérapeutique professionnelles.

INFORMATION DE LA SÉANCE:
Patient: ${appointment?.patient_name || 'Non spécifié'}
Date: ${appointment?.appointment_date ? new Date(appointment.appointment_date).toLocaleDateString() : 'Non spécifiée'}
Type: ${appointment?.session_type || 'Non spécifié'}

TRANSCRIPTION/RÉSUMÉ:
${transcript}

GÉNÈRE des notes de séance structurées en format JSON avec:
1. session_summary: Résumé de la séance (3-4 phrases)
2. key_themes: Liste des thèmes clés identifiés (array de strings)
3. clinical_observations: Observations cliniques importantes (3-4 points)
4. treatment_progress: Évaluation de la progression (2-3 phrases)
5. next_steps: Recommandations et prochaines étapes (array de 2-3 points)
6. risk_assessment: Évaluation des risques si pertinent (string ou null)
7. suggested_codes: Tags/codes cliniques suggérés (array de strings)

Sois professionnel, concis et factuel. Base-toi uniquement sur les informations fournies.

Format JSON exact:
{
  "session_summary": "...",
  "key_themes": ["thème1", "thème2", ...],
  "clinical_observations": ["obs1", "obs2", ...],
  "treatment_progress": "...",
  "next_steps": ["étape1", "étape2", ...],
  "risk_assessment": "..." ou null,
  "suggested_codes": ["code1", "code2", ...]
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            session_summary: { type: "string" },
            key_themes: { type: "array", items: { type: "string" } },
            clinical_observations: { type: "array", items: { type: "string" } },
            treatment_progress: { type: "string" },
            next_steps: { type: "array", items: { type: "string" } },
            risk_assessment: { type: ["string", "null"] },
            suggested_codes: { type: "array", items: { type: "string" } }
          }
        }
      });

      return response;
    },
    onSuccess: (data) => {
      setGeneratedNotes(data);
      setEditedNotes(data);
    },
  });

  const saveNotesMutation = useMutation({
    mutationFn: async () => {
      const appointment = recentAppointments.find(a => a.id === selectedAppointment);
      
      // Update appointment with notes
      await base44.entities.Appointment.update(selectedAppointment, {
        specialist_notes: JSON.stringify(editedNotes)
      });

      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recentCompletedAppointments'] });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        resetForm();
      }, 2000);
    },
  });

  const handleGenerate = () => {
    if (!transcript.trim() || !selectedAppointment) return;
    generateNotesMutation.mutate({ transcript, appointmentId: selectedAppointment });
  };

  const handleSave = () => {
    saveNotesMutation.mutate();
  };

  const resetForm = () => {
    setTranscript("");
    setSelectedAppointment(null);
    setGeneratedNotes(null);
    setEditedNotes(null);
    setIsEditing(false);
  };

  const handleEditField = (field, value) => {
    setEditedNotes(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-xl">{t.title}</CardTitle>
            <p className="text-sm text-gray-600">{t.subtitle}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Appointment Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t.selectAppointment}
          </label>
          <select
            value={selectedAppointment || ""}
            onChange={(e) => setSelectedAppointment(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg"
            disabled={!!generatedNotes}
          >
            <option value="">{t.selectAppointment}</option>
            {recentAppointments.map(apt => (
              <option key={apt.id} value={apt.id}>
                {apt.patient_name} - {new Date(apt.appointment_date).toLocaleDateString()}
              </option>
            ))}
          </select>
        </div>

        {/* Transcript Input */}
        {!generatedNotes && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.transcriptLabel}
            </label>
            <Textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={t.transcriptPlaceholder}
              className="min-h-[200px]"
            />
            <Button
              onClick={handleGenerate}
              disabled={!transcript.trim() || !selectedAppointment || generateNotesMutation.isPending}
              className="w-full mt-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
            >
              {generateNotesMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.generating}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t.generateNotes}
                </>
              )}
            </Button>
          </div>
        )}

        {/* Generated Notes */}
        <AnimatePresence>
          {generatedNotes && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  {t.aiGeneratedNotes}
                </h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? "Aperçu" : t.editNotes}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleGenerate}
                    disabled={generateNotesMutation.isPending}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Session Summary */}
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                <h4 className="font-bold text-gray-900 mb-2">{t.sessionSummary}</h4>
                {isEditing ? (
                  <Textarea
                    value={editedNotes.session_summary}
                    onChange={(e) => handleEditField('session_summary', e.target.value)}
                    className="min-h-[80px]"
                  />
                ) : (
                  <p className="text-sm text-gray-700">{editedNotes.session_summary}</p>
                )}
              </div>

              {/* Key Themes */}
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                <h4 className="font-bold text-gray-900 mb-2">{t.keyThemes}</h4>
                <div className="flex flex-wrap gap-2">
                  {editedNotes.key_themes.map((theme, index) => (
                    <Badge key={index} className="bg-purple-500 text-white">
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Clinical Observations */}
              <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                <h4 className="font-bold text-gray-900 mb-2">{t.clinicalObservations}</h4>
                <ul className="space-y-1">
                  {editedNotes.clinical_observations.map((obs, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-green-600 mt-1">•</span>
                      <span>{obs}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Treatment Progress */}
              <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                <h4 className="font-bold text-gray-900 mb-2">{t.treatmentProgress}</h4>
                {isEditing ? (
                  <Textarea
                    value={editedNotes.treatment_progress}
                    onChange={(e) => handleEditField('treatment_progress', e.target.value)}
                    className="min-h-[60px]"
                  />
                ) : (
                  <p className="text-sm text-gray-700">{editedNotes.treatment_progress}</p>
                )}
              </div>

              {/* Next Steps */}
              <div className="p-4 bg-cyan-50 rounded-xl border border-cyan-200">
                <h4 className="font-bold text-gray-900 mb-2">{t.nextSteps}</h4>
                <ul className="space-y-1">
                  {editedNotes.next_steps.map((step, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-cyan-600 mt-1">→</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Risk Assessment */}
              {editedNotes.risk_assessment && (
                <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                  <h4 className="font-bold text-gray-900 mb-2">{t.riskAssessment}</h4>
                  {isEditing ? (
                    <Textarea
                      value={editedNotes.risk_assessment}
                      onChange={(e) => handleEditField('risk_assessment', e.target.value)}
                      className="min-h-[60px]"
                    />
                  ) : (
                    <p className="text-sm text-gray-700">{editedNotes.risk_assessment}</p>
                  )}
                </div>
              )}

              {/* Suggested Codes */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  {t.suggestedCodes}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {editedNotes.suggested_codes.map((code, index) => (
                    <Badge key={index} variant="outline">
                      {code}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={resetForm}
                  variant="outline"
                  className="flex-1"
                >
                  <X className="w-4 h-4 mr-2" />
                  {t.cancel}
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saveNotesMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
                >
                  {saveNotesMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {t.saveNotes}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Message */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="p-4 bg-green-100 border border-green-300 rounded-xl flex items-center gap-3"
            >
              <Check className="w-6 h-6 text-green-600" />
              <p className="text-green-800 font-medium">{t.notesSaved}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}