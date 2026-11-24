import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Video, Phone, MessageCircle, MapPin, X, Sparkles } from "lucide-react"; // Added X and Sparkles
import { format, addDays, setHours, setMinutes } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { isSessionTypeVisible } from "@/lib/sessionTypes";
import { motion } from "framer-motion"; // Added framer-motion
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; // Added Card components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"; // Added Tabs components

import AISchedulingAssistant from "./AISchedulingAssistant.jsx"; // Added AISchedulingAssistant import

const translations = {
  fr: {
    title: "Réserver un rendez-vous",
    selectSpecialist: "Choisir un spécialiste",
    selectDate: "Choisir une date",
    selectTime: "Choisir une heure",
    selectType: "Type de consultation",
    notes: "Notes (optionnel)",
    notesPlaceholder: "Indiquez la raison de votre consultation...",
    book: "Réserver",
    cancel: "Annuler",
    booking: "Réservation...",
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "En personne"
    },
    noSpecialists: "Aucun spécialiste disponible",
    availableSlots: "Créneaux disponibles"
  },
  en: {
    title: "Book an Appointment",
    selectSpecialist: "Choose a specialist",
    selectDate: "Choose a date",
    selectTime: "Choose a time",
    selectType: "Consultation type",
    notes: "Notes (optional)",
    notesPlaceholder: "Indicate the reason for your consultation...",
    book: "Book",
    cancel: "Cancel",
    booking: "Booking...",
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In Person"
    },
    noSpecialists: "No specialists available",
    availableSlots: "Available slots"
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

export default function AppointmentBookingModal({ open, onClose, language, user }) {
  const [selectedSpecialist, setSelectedSpecialist] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(null);
  const [sessionType, setSessionType] = useState("video");
  const [notes, setNotes] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: specialists } = useQuery({
    queryKey: ['therapists'],
    queryFn: () => base44.entities.Therapist.filter({ country: user?.country }),
    enabled: !!user?.country,
    initialData: [],
  });

  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinks', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ patient_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const createAppointmentMutation = useMutation({
    mutationFn: (data) => base44.entities.Appointment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      onClose();
    },
  });

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour < 18; hour++) {
      for (let minute of [0, 30]) {
        const time = setMinutes(setHours(new Date(), hour), minute);
        slots.push(format(time, "HH:mm"));
      }
    }
    return slots;
  };

  const handleBook = () => {
    if (!selectedSpecialist || !selectedDate || !selectedTime) return;

    const [hours, minutes] = selectedTime.split(':');
    const appointmentDate = new Date(selectedDate);
    appointmentDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    createAppointmentMutation.mutate({
      patient_email: user.email,
      patient_name: user.full_name,
      specialist_email: selectedSpecialist.created_by,
      specialist_name: selectedSpecialist.full_name,
      appointment_date: appointmentDate.toISOString(),
      duration_minutes: 60,
      session_type: sessionType,
      status: 'pending',
      notes: notes,
      meeting_link: sessionType === 'video' ? `https://meet.example.com/${Math.random().toString(36).substr(2, 9)}` : null
    });
  };

  // Sort specialists - linked ones first
  const linkedSpecialistEmails = patientLinks.map(link => link.therapist_email);
  const sortedSpecialists = [...specialists].sort((a, b) => {
    const aLinked = linkedSpecialistEmails.includes(a.created_by);
    const bLinked = linkedSpecialistEmails.includes(b.created_by);
    if (aLinked && !bLinked) return -1;
    if (!aLinked && bLinked) return 1;
    return 0;
  });

  if (!open) return null; // Render nothing if the modal is not open, matching Dialog behavior

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        <Card className="border-none shadow-2xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{t.title}</CardTitle>
              <Button variant="ghost" size="icon" aria-label="Fermer" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={selectedSpecialist ? "manual" : "select"} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="select">Sélectionner</TabsTrigger>
                <TabsTrigger value="ai" disabled={!selectedSpecialist}>
                  <Sparkles className="w-4 h-4 mr-2" />
                  IA Assistant
                </TabsTrigger>
                <TabsTrigger value="manual" disabled={!selectedSpecialist}>Manuel</TabsTrigger>
              </TabsList>

              <TabsContent value="select">
                {/* Specialist Selection */}
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">{t.selectSpecialist}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto">
                    {sortedSpecialists.map((specialist) => {
                      const isLinked = linkedSpecialistEmails.includes(specialist.created_by);

                      return (
                        <div
                          key={specialist.id}
                          onClick={() => setSelectedSpecialist(specialist)}
                          className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                            selectedSpecialist?.id === specialist.id
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold">
                                {specialist.full_name?.[0]?.toUpperCase()}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-gray-900">{specialist.full_name}</p>
                                {isLinked && (
                                  <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                                    ✓
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">{specialist.profession_type}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ai">
                {selectedSpecialist && (
                  <AISchedulingAssistant
                    specialistEmail={selectedSpecialist.created_by}
                    patientEmail={user?.email}
                    language={language}
                    onSlotSelected={() => {
                      queryClient.invalidateQueries({ queryKey: ['appointments'] });
                      onClose();
                    }}
                  />
                )}
              </TabsContent>

              <TabsContent value="manual">
                <div className="space-y-6"> {/* Re-added the space-y-6 for manual tab content */}
                  {/* Date Selection */}
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">{t.selectDate}</h3>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      locale={locale}
                      disabled={(date) => date < new Date()}
                      className="rounded-xl border"
                    />
                  </div>

                  {/* Time Selection */}
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">{t.selectTime}</h3>
                    <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                      {generateTimeSlots().map((time) => (
                        <Button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          variant={selectedTime === time ? "default" : "outline"}
                          className={selectedTime === time ? "bg-blue-500 text-white" : ""}
                        >
                          {time}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Session Type */}
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">{t.selectType}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {Object.entries(t.sessionTypes).filter(([type]) => isSessionTypeVisible(type)).map(([type, label]) => {
                        const Icon = sessionTypeIcons[type];
                        return (
                          <Button
                            key={type}
                            onClick={() => setSessionType(type)}
                            variant={sessionType === type ? "default" : "outline"}
                            className={`h-20 flex flex-col ${sessionType === type ? "bg-blue-500 text-white" : ""}`}
                          >
                            <Icon className="w-6 h-6 mb-2" />
                            {label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">{t.notes}</h3>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.notesPlaceholder}
                      className="h-24"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <Button
                      onClick={onClose}
                      variant="outline"
                      className="flex-1"
                    >
                      {t.cancel}
                    </Button>
                    <Button
                      onClick={handleBook}
                      disabled={!selectedSpecialist || !selectedDate || !selectedTime || createAppointmentMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
                    >
                      {createAppointmentMutation.isPending ? t.booking : t.book}
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}