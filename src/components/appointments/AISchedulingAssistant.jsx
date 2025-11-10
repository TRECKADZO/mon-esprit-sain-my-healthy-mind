import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Sparkles, Calendar, Clock, TrendingUp, Bell, Loader2, CheckCircle, AlertCircle, Edit2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, addDays, addHours, parseISO, addMinutes } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Assistant IA de Planification",
    subtitle: "Optimisation intelligente des rendez-vous",
    getRecommendations: "Obtenir recommandations",
    analyzing: "Analyse en cours...",
    optimalSlots: "Créneaux optimaux",
    recommendationScore: "Score de recommandation",
    reasons: "Pourquoi ce créneau",
    bookNow: "Réserver",
    setupReminders: "Configurer rappels",
    enableReminders: "Activer rappels automatiques",
    reminder24h: "24h avant",
    reminder1h: "1h avant",
    reminderFollowUp: "Suivi après RDV",
    save: "Enregistrer",
    noRecommendations: "Aucune recommandation disponible",
    booked: "Réservé",
    expires: "Expire",
    specialist: "Spécialiste",
    patient: "Patient",
    historical: "Historique",
    predictive: "Prédictif",
    followUpNeeded: "Suivi recommandé",
    daysUntilFollowUp: "jours avant suivi",
    suggestedDuration: "Durée suggérée",
    minutes: "min",
    proposeAlternative: "Proposer alternative",
    alternativeTime: "Heure alternative",
    proposeTime: "Proposer",
    cancel: "Annuler",
    timeProposed: "Heure proposée",
    awaitingConfirmation: "En attente de confirmation"
  },
  en: {
    title: "AI Scheduling Assistant",
    subtitle: "Intelligent appointment optimization",
    getRecommendations: "Get recommendations",
    analyzing: "Analyzing...",
    optimalSlots: "Optimal slots",
    recommendationScore: "Recommendation score",
    reasons: "Why this slot",
    bookNow: "Book now",
    setupReminders: "Setup reminders",
    enableReminders: "Enable automatic reminders",
    reminder24h: "24h before",
    reminder1h: "1h before",
    reminderFollowUp: "Follow-up after appointment",
    save: "Save",
    noRecommendations: "No recommendations available",
    booked: "Booked",
    expires: "Expires",
    specialist: "Specialist",
    patient: "Patient",
    historical: "Historical",
    predictive: "Predictive",
    followUpNeeded: "Follow-up recommended",
    daysUntilFollowUp: "days until follow-up",
    suggestedDuration: "Suggested duration",
    minutes: "min",
    proposeAlternative: "Propose alternative",
    alternativeTime: "Alternative time",
    proposeTime: "Propose",
    cancel: "Cancel",
    timeProposed: "Time proposed",
    awaitingConfirmation: "Awaiting confirmation"
  }
};

export default function AISchedulingAssistant({ specialistEmail, patientEmail, language, onSlotSelected }) {
  const [recommendations, setRecommendations] = useState([]);
  const [reminderSettings, setReminderSettings] = useState({
    enable24h: true,
    enable1h: true,
    enableFollowUp: false
  });
  const [showAlternativeForm, setShowAlternativeForm] = useState(null);
  const [alternativeTime, setAlternativeTime] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: specialist } = useQuery({
    queryKey: ['specialist', specialistEmail],
    queryFn: async () => {
      const specs = await base44.entities.Therapist.filter({ created_by: specialistEmail });
      return specs[0];
    },
    enabled: !!specialistEmail,
  });

  const { data: pastAppointments } = useQuery({
    queryKey: ['pastAppointments', patientEmail, specialistEmail],
    queryFn: () => base44.entities.Appointment.filter({
      patient_email: patientEmail,
      specialist_email: specialistEmail
    }),
    enabled: !!patientEmail && !!specialistEmail,
    initialData: [],
  });

  const { data: patientProgress } = useQuery({
    queryKey: ['patientProgress', patientEmail],
    queryFn: async () => {
      const [moods, assessments, goals] = await Promise.all([
        base44.entities.MoodEntry.list('-date', 30),
        base44.entities.WellnessAssessment.list('-date', 10),
        base44.entities.MentalHealthGoal.list()
      ]);
      return { moods, assessments, goals };
    },
    enabled: !!patientEmail,
    initialData: { moods: [], assessments: [], goals: [] }
  });

  const generateRecommendationsMutation = useMutation({
    mutationFn: async () => {
      const now = new Date();
      const availabilityData = specialist?.availability || [];
      
      const historicalData = pastAppointments.map(apt => ({
        date: apt.appointment_date,
        status: apt.status,
        session_type: apt.session_type,
        duration: apt.duration_minutes,
        notes: apt.specialist_notes
      }));

      const progressData = {
        recent_moods: patientProgress.moods.slice(0, 7),
        recent_assessments: patientProgress.assessments.slice(0, 3),
        active_goals: patientProgress.goals.filter(g => g.status === 'active')
      };

      const prompt = `Tu es un expert en optimisation de planification thérapeutique avec capacité d'analyse prédictive.

DONNÉES COMPLÈTES:
1. Disponibilités spécialiste: ${JSON.stringify(availabilityData)}
2. Historique complet: ${JSON.stringify(historicalData)}
3. Progrès patient: ${JSON.stringify(progressData)}
4. Date actuelle: ${now.toISOString()}

ANALYSE AVANCÉE REQUISE:
1. ANALYSE PRÉDICTIVE:
   - Évalue si un suivi est nécessaire basé sur:
     * Patterns d'amélioration ou détérioration dans les humeurs
     * Scores d'évaluation en évolution
     * Progression des objectifs
     * Outcomes des séances passées
   - Si suivi nécessaire, calcule délai optimal (jours)

2. DURÉE OPTIMALE:
   - Analyse durées passées vs outcomes
   - Considère complexité cas (basé sur notes)
   - Type de session (première vs suivi vs crise)
   - Suggère durée: 30min, 45min, 60min, ou 90min

3. CRÉNEAUX OPTIMAUX (5 recommandations):
   - Intègre tous les facteurs ci-dessus
   - Inclus flexibilité (patient peut proposer alternatives)

FORMAT JSON STRICT:
{
  "predictive_analysis": {
    "follow_up_needed": boolean,
    "days_until_follow_up": number,
    "urgency_level": "low" | "medium" | "high",
    "reasoning": ["raison1", "raison2"]
  },
  "recommendations": [
    {
      "recommended_date": "ISO date",
      "recommended_duration": number (30, 45, 60, 90),
      "recommendation_score": number (0-100),
      "reasoning": {
        "specialist_factors": ["string"],
        "patient_factors": ["string"],
        "historical_factors": ["string"],
        "predictive_factors": ["string"]
      },
      "allows_alternatives": boolean
    }
  ]
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            predictive_analysis: {
              type: "object",
              properties: {
                follow_up_needed: { type: "boolean" },
                days_until_follow_up: { type: "number" },
                urgency_level: { type: "string" },
                reasoning: { type: "array", items: { type: "string" } }
              }
            },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  recommended_date: { type: "string" },
                  recommended_duration: { type: "number" },
                  recommendation_score: { type: "number" },
                  reasoning: {
                    type: "object",
                    properties: {
                      specialist_factors: { type: "array", items: { type: "string" } },
                      patient_factors: { type: "array", items: { type: "string" } },
                      historical_factors: { type: "array", items: { type: "string" } },
                      predictive_factors: { type: "array", items: { type: "string" } }
                    }
                  },
                  allows_alternatives: { type: "boolean" }
                }
              }
            }
          }
        }
      });

      const optimalSlots = [];
      for (const rec of response.recommendations) {
        const expiresAt = addHours(new Date(rec.recommended_date), -24);
        
        const slot = await base44.entities.OptimalSlot.create({
          specialist_email: specialistEmail,
          patient_email: patientEmail,
          recommended_date: rec.recommended_date,
          recommended_duration: rec.recommended_duration,
          recommendation_score: rec.recommendation_score,
          reasoning: rec.reasoning,
          is_booked: false,
          expires_at: expiresAt.toISOString(),
          allows_alternatives: rec.allows_alternatives,
          predictive_analysis: response.predictive_analysis
        });
        
        optimalSlots.push(slot);
      }

      return { slots: optimalSlots, analysis: response.predictive_analysis };
    },
    onSuccess: (data) => {
      setRecommendations(data.slots);
    },
  });

  const bookSlotMutation = useMutation({
    mutationFn: async ({ slot, customTime }) => {
      const appointmentDate = customTime || slot.recommended_date;
      const duration = slot.recommended_duration || 60;

      const appointment = await base44.entities.Appointment.create({
        patient_email: patientEmail,
        patient_name: "Patient",
        specialist_email: specialistEmail,
        specialist_name: specialist?.full_name || "Specialist",
        appointment_date: appointmentDate,
        duration_minutes: duration,
        session_type: "video",
        status: customTime ? "pending" : "confirmed",
        notes: customTime ? `Alternative proposée: ${format(parseISO(customTime), 'PPP HH:mm', { locale })}` : ""
      });

      await base44.entities.OptimalSlot.update(slot.id, { 
        is_booked: true,
        custom_time_proposed: customTime || null
      });

      if (reminderSettings.enable24h) {
        const reminder24h = addHours(new Date(appointmentDate), -24);
        await base44.entities.AppointmentReminder.create({
          appointment_id: appointment.id,
          patient_email: patientEmail,
          specialist_email: specialistEmail,
          reminder_type: "24h_before",
          scheduled_time: reminder24h.toISOString(),
          sent: false,
          method: "email"
        });
      }

      if (reminderSettings.enable1h) {
        const reminder1h = addHours(new Date(appointmentDate), -1);
        await base44.entities.AppointmentReminder.create({
          appointment_id: appointment.id,
          patient_email: patientEmail,
          specialist_email: specialistEmail,
          reminder_type: "1h_before",
          scheduled_time: reminder1h.toISOString(),
          sent: false,
          method: "email"
        });
      }

      return appointment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      if (onSlotSelected) onSlotSelected();
    },
  });

  const handleProposeAlternative = (slot) => {
    setShowAlternativeForm(slot.id);
    const slotTime = parseISO(slot.recommended_date);
    setAlternativeTime(format(slotTime, "yyyy-MM-dd'T'HH:mm"));
  };

  const submitAlternative = (slot) => {
    const customDateTime = new Date(alternativeTime).toISOString();
    bookSlotMutation.mutate({ slot, customTime: customDateTime });
    setShowAlternativeForm(null);
    setAlternativeTime("");
  };

  const predictiveAnalysis = generateRecommendationsMutation.data?.analysis;

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl bg-gradient-to-r from-purple-50 to-pink-50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">{t.title}</CardTitle>
              <p className="text-sm text-gray-600">{t.subtitle}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {recommendations.length === 0 ? (
            <div className="text-center py-8">
              <Button
                onClick={() => generateRecommendationsMutation.mutate()}
                disabled={generateRecommendationsMutation.isPending || !specialist}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
              >
                {generateRecommendationsMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.analyzing}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    {t.getRecommendations}
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {predictiveAnalysis && predictiveAnalysis.follow_up_needed && (
                <Card className="border-2 border-orange-300 bg-orange-50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <h4 className="font-bold text-orange-900 mb-2">{t.followUpNeeded}</h4>
                        <p className="text-sm text-orange-700 mb-2">
                          {predictiveAnalysis.days_until_follow_up} {t.daysUntilFollowUp}
                        </p>
                        <ul className="text-xs text-orange-600 space-y-1">
                          {predictiveAnalysis.reasoning?.map((reason, idx) => (
                            <li key={idx}>• {reason}</li>
                          ))}
                        </ul>
                        <Badge className={`mt-2 ${
                          predictiveAnalysis.urgency_level === 'high' ? 'bg-red-500' :
                          predictiveAnalysis.urgency_level === 'medium' ? 'bg-orange-500' :
                          'bg-yellow-500'
                        } text-white`}>
                          Urgence: {predictiveAnalysis.urgency_level}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">{t.optimalSlots}</h3>
                <Button
                  variant="outline"
                  onClick={() => setRecommendations([])}
                  size="sm"
                >
                  Nouvelle recherche
                </Button>
              </div>

              {recommendations.map((slot, index) => (
                <motion.div
                  key={slot.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`border-2 ${slot.is_booked ? 'border-green-300 bg-green-50' : 'border-purple-300'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Calendar className="w-5 h-5 text-purple-600" />
                            <p className="font-bold text-lg text-gray-900">
                              {format(parseISO(slot.recommended_date), 'EEEE d MMMM', { locale })}
                            </p>
                          </div>
                          <div className="flex items-center gap-4 flex-wrap">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-600" />
                              <p className="text-gray-700">
                                {format(parseISO(slot.recommended_date), 'HH:mm', { locale })}
                              </p>
                            </div>
                            <Badge className="bg-blue-100 text-blue-800">
                              {slot.recommended_duration || 60} {t.minutes}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {slot.recommendation_score}%
                          </Badge>
                          {slot.is_booked && (
                            <Badge className="bg-green-500 text-white">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              {slot.custom_time_proposed ? t.timeProposed : t.booked}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="p-3 bg-white rounded-lg">
                          <p className="text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            {t.specialist}:
                          </p>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {slot.reasoning?.specialist_factors?.map((factor, idx) => (
                              <li key={idx}>• {factor}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 bg-white rounded-lg">
                          <p className="text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            {t.patient}:
                          </p>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {slot.reasoning?.patient_factors?.map((factor, idx) => (
                              <li key={idx}>• {factor}</li>
                            ))}
                          </ul>
                        </div>
                        {slot.reasoning?.predictive_factors && slot.reasoning.predictive_factors.length > 0 && (
                          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                            <p className="text-xs font-bold text-orange-700 mb-1 flex items-center gap-1">
                              <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                              {t.predictive}:
                            </p>
                            <ul className="text-xs text-orange-600 space-y-1">
                              {slot.reasoning.predictive_factors.map((factor, idx) => (
                                <li key={idx}>• {factor}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {!slot.is_booked && (
                        <div className="space-y-2">
                          {showAlternativeForm === slot.id ? (
                            <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {t.alternativeTime}
                              </label>
                              <Input
                                type="datetime-local"
                                value={alternativeTime}
                                onChange={(e) => setAlternativeTime(e.target.value)}
                                className="w-full"
                              />
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  onClick={() => setShowAlternativeForm(null)}
                                  className="flex-1"
                                  size="sm"
                                >
                                  {t.cancel}
                                </Button>
                                <Button
                                  onClick={() => submitAlternative(slot)}
                                  disabled={!alternativeTime}
                                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
                                  size="sm"
                                >
                                  {t.proposeTime}
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2">
                              <Button
                                onClick={() => bookSlotMutation.mutate({ slot })}
                                disabled={bookSlotMutation.isPending}
                                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                              >
                                {t.bookNow}
                              </Button>
                              {slot.allows_alternatives && (
                                <Button
                                  onClick={() => handleProposeAlternative(slot)}
                                  variant="outline"
                                  className="border-purple-300"
                                >
                                  <Edit2 className="w-4 h-4 mr-2" />
                                  {t.proposeAlternative}
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {slot.is_booked && slot.custom_time_proposed && (
                        <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                          <p className="text-xs text-yellow-700">
                            ⏱️ {t.awaitingConfirmation}: {format(parseISO(slot.custom_time_proposed), 'PPP HH:mm', { locale })}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-500" />
            {t.setupReminders}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={reminderSettings.enable24h}
                onChange={(e) => setReminderSettings({ ...reminderSettings, enable24h: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">{t.reminder24h}</span>
            </label>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={reminderSettings.enable1h}
                onChange={(e) => setReminderSettings({ ...reminderSettings, enable1h: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">{t.reminder1h}</span>
            </label>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={reminderSettings.enableFollowUp}
                onChange={(e) => setReminderSettings({ ...reminderSettings, enableFollowUp: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">{t.reminderFollowUp}</span>
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}