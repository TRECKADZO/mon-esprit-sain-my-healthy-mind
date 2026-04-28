import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, Clock, User, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { motion } from "framer-motion";

const translations = {
  fr: {
    bookAppointment: "Réserver une séance",
    selectTherapist: "Choisir un thérapeute",
    selectDate: "Sélectionner une date",
    selectTime: "Sélectionner une heure",
    sessionType: "Type de séance",
    confirm: "Confirmer",
    cancel: "Annuler",
    noSlots: "Aucun créneau disponible",
    success: "Séance réservée avec succès!",
    loading: "Chargement...",
    therapistName: "Thérapeute",
    date: "Date",
    time: "Heure",
    confirmBooking: "Confirmer la réservation",
    bookingDetails: "Détails de la réservation"
  },
  en: {
    bookAppointment: "Book Session",
    selectTherapist: "Select Therapist",
    selectDate: "Select Date",
    selectTime: "Select Time",
    sessionType: "Session Type",
    confirm: "Confirm",
    cancel: "Cancel",
    noSlots: "No available slots",
    success: "Session booked successfully!",
    loading: "Loading...",
    therapistName: "Therapist",
    date: "Date",
    time: "Time",
    confirmBooking: "Confirm Booking",
    bookingDetails: "Booking Details"
  }
};

export default function InteractiveCalendarBooking({ language = "fr", user }) {
  const t = translations[language];
  const [showDialog, setShowDialog] = useState(false);
  const [selectedTherapist, setSelectedTherapist] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [sessionType, setSessionType] = useState("video");
  const queryClient = useQueryClient();

  // Fetch therapists
  const { data: therapists = [] } = useQuery({
    queryKey: ['therapists'],
    queryFn: () => base44.entities.Therapist.list(),
  });

  // Fetch specialist availability
  const { data: availability = [] } = useQuery({
    queryKey: ['specialistAvailability'],
    queryFn: () => base44.entities.SpecialistAvailability.list(),
  });

  // Book appointment mutation
  const bookingMutation = useMutation({
    mutationFn: async (appointmentData) => {
      const appointment = await base44.entities.Appointment.create({
        ...appointmentData,
        status: "pending",
        patient_email: user.email,
        patient_name: user.full_name,
      });

      // Send confirmation email via backend function
      await base44.functions.invoke('sendAppointmentConfirmationEmail', {
        appointment_id: appointment.id,
        patient_email: user.email,
        therapist_email: selectedTherapist.user_email,
        date: selectedDate,
        time: selectedTime,
      });

      return appointment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setShowDialog(false);
      setSelectedTherapist(null);
      setSelectedDate(null);
      setSelectedTime(null);
    }
  });

  // Get available slots for selected date and therapist
  const getAvailableSlots = () => {
    if (!selectedTherapist || !selectedDate) return [];

    const dayName = new Date(selectedDate).toLocaleDateString('fr-FR', { weekday: 'long' });
    const therapistAvail = availability.find(a => 
      a.specialist_email === selectedTherapist.user_email
    );

    if (!therapistAvail?.availability) return [];

    const daySlots = therapistAvail.availability.find(av => 
      av.day.toLowerCase() === dayName.toLowerCase()
    );

    return daySlots?.slots || [];
  };

  // Get next 14 days for date selection
  const getNextDates = () => {
    const dates = [];
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  const handleBook = async () => {
    if (!selectedTherapist || !selectedDate || !selectedTime) return;

    const appointmentDateTime = new Date(`${selectedDate}T${selectedTime}`);

    bookingMutation.mutate({
      specialist_email: selectedTherapist.user_email,
      specialist_name: selectedTherapist.full_name,
      appointment_date: appointmentDateTime.toISOString(),
      session_type: sessionType,
      duration_minutes: 60,
    });
  };

  const availableSlots = getAvailableSlots();
  const nextDates = getNextDates();

  return (
    <>
      <Card className="border-none shadow-xl bg-gradient-to-br from-indigo-50 to-blue-50 overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <CardTitle className="text-lg">{t.bookAppointment}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => setShowDialog(true)}
            className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white"
          >
            <Clock className="w-4 h-4 mr-2" />
            {t.selectTherapist}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t.bookingDetails}</DialogTitle>
            <DialogDescription>{t.confirmBooking}</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Therapist Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                {t.selectTherapist}
              </label>
              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                {therapists.map((therapist) => (
                  <motion.button
                    key={therapist.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedTherapist(therapist)}
                    className={`p-3 rounded-lg text-left border-2 transition-all ${
                      selectedTherapist?.id === therapist.id
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-gray-200 bg-white hover:border-indigo-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-indigo-600" />
                      <div>
                        <p className="font-semibold text-gray-900">{therapist.full_name}</p>
                        <p className="text-xs text-gray-500">{therapist.title_fr}</p>
                      </div>
                      {selectedTherapist?.id === therapist.id && (
                        <Check className="w-4 h-4 text-indigo-600 ml-auto" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Date Selection */}
            {selectedTherapist && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  {t.selectDate}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {nextDates.map((date) => (
                    <motion.button
                      key={date}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => setSelectedDate(date)}
                      className={`p-2 rounded-lg text-sm font-medium transition-all ${
                        selectedDate === date
                          ? "bg-indigo-500 text-white"
                          : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                      }`}
                    >
                      {new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Time Selection */}
            {selectedDate && availableSlots.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  {t.selectTime}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.map((slot) => (
                    <motion.button
                      key={slot}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => setSelectedTime(slot)}
                      className={`p-2 rounded-lg text-sm font-medium transition-all ${
                        selectedTime === slot
                          ? "bg-indigo-500 text-white"
                          : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                      }`}
                    >
                      {slot}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {selectedDate && availableSlots.length === 0 && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                {t.noSlots}
              </div>
            )}

            {/* Session Type */}
            {selectedTherapist && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  {t.sessionType}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['video', 'phone', 'chat', 'in_person'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSessionType(type)}
                      className={`p-2 rounded-lg text-sm font-medium transition-all capitalize ${
                        sessionType === type
                          ? "bg-indigo-500 text-white"
                          : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                      }`}
                    >
                      {type === 'in_person' ? 'En personne' : type === 'video' ? 'Vidéo' : type === 'phone' ? 'Téléphone' : 'Chat'}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDialog(false)}
                className="flex-1"
              >
                {t.cancel}
              </Button>
              <Button
                onClick={handleBook}
                disabled={!selectedTherapist || !selectedDate || !selectedTime || bookingMutation.isPending}
                className="flex-1 bg-indigo-500 hover:bg-indigo-600"
              >
                {bookingMutation.isPending ? t.loading : t.confirm}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}