import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Calendar, Clock, TrendingUp, Bell, Loader2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { format, addDays, addHours, parseISO } from "date-fns";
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
    historical: "Historique"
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
    historical: "Historical"
  }
};

export default function AISchedulingAssistant({ specialistEmail, patientEmail, language, onSlotSelected }) {
  const [recommendations, setRecommendations] = useState([]);
  const [reminderSettings, setReminderSettings] = useState({
    enable24h: true,
    enable1h: true,
    enableFollowUp: false
  });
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

  const generateRecommendationsMutation = useMutation({
    mutationFn: async () => {
      const now = new Date();
      const availabilityData = specialist?.availability || [];
      
      const historicalData = pastAppointments.map(apt => ({
        date: apt.appointment_date,
        status: apt.status,
        session_type: apt.session_type
      }));

      const prompt = `Tu es un expert en optimisation de planification de rendez-vous thérapeutiques.

DONNÉES:
Disponibilités du spécialiste: ${JSON.stringify(availabilityData)}
Historique des rendez-vous: ${JSON.stringify(historicalData)}
Date actuelle: ${now.toISOString()}

GÉNÈRE 5 recommandations de créneaux optimaux pour les 2 prochaines semaines.
Pour chaque créneau, fournis:
1. recommended_date: Date/heure ISO
2. recommendation_score: Score 0-100
3. reasoning: Objet avec specialist_factors, patient_factors, historical_factors (arrays de strings)

Considère:
- Disponibilités du spécialiste
- Patterns historiques (jour/heure préférés)
- Équilibre charge de travail
- Espacement optimal entre séances

Format JSON:
{
  "recommendations": [
    {
      "recommended_date": "2024-01-20T14:00:00Z",
      "recommendation_score": 95,
      "reasoning": {
        "specialist_factors": ["Créneau disponible", "Pas de conflit"],
        "patient_factors": ["Jour historiquement préféré"],
        "historical_factors": ["Espacement optimal de 7 jours"]
      }
    }
  ]
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  recommended_date: { type: "string" },
                  recommendation_score: { type: "number" },
                  reasoning: {
                    type: "object",
                    properties: {
                      specialist_factors: { type: "array", items: { type: "string" } },
                      patient_factors: { type: "array", items: { type: "string" } },
                      historical_factors: { type: "array", items: { type: "string" } }
                    }
                  }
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
          recommendation_score: rec.recommendation_score,
          reasoning: rec.reasoning,
          is_booked: false,
          expires_at: expiresAt.toISOString()
        });
        
        optimalSlots.push(slot);
      }

      return optimalSlots;
    },
    onSuccess: (data) => {
      setRecommendations(data);
    },
  });

  const bookSlotMutation = useMutation({
    mutationFn: async (slot) => {
      const appointment = await base44.entities.Appointment.create({
        patient_email: patientEmail,
        patient_name: "Patient",
        specialist_email: specialistEmail,
        specialist_name: specialist?.full_name || "Specialist",
        appointment_date: slot.recommended_date,
        duration_minutes: 60,
        session_type: "video",
        status: "pending"
      });

      await base44.entities.OptimalSlot.update(slot.id, { is_booked: true });

      if (reminderSettings.enable24h) {
        const reminder24h = addHours(new Date(slot.recommended_date), -24);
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
        const reminder1h = addHours(new Date(slot.recommended_date), -1);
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
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-600" />
                            <p className="text-gray-700">
                              {format(parseISO(slot.recommended_date), 'HH:mm', { locale })}
                            </p>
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
                              {t.booked}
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
                        {slot.reasoning?.historical_factors && slot.reasoning.historical_factors.length > 0 && (
                          <div className="p-3 bg-white rounded-lg">
                            <p className="text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                              {t.historical}:
                            </p>
                            <ul className="text-xs text-gray-600 space-y-1">
                              {slot.reasoning.historical_factors.map((factor, idx) => (
                                <li key={idx}>• {factor}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {!slot.is_booked && (
                        <Button
                          onClick={() => bookSlotMutation.mutate(slot)}
                          disabled={bookSlotMutation.isPending}
                          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                        >
                          {t.bookNow}
                        </Button>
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