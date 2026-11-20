import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Video, Phone, MessageCircle, MapPin, Clock, CheckCircle } from "lucide-react";
import { format, setHours, setMinutes } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";
import { motion } from "framer-motion";

const sessionIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const translations = {
  fr: {
    back: "Retour",
    bookingWith: "Réservation avec",
    selectDate: "Choisir une date",
    selectTime: "Choisir un horaire",
    selectType: "Type de consultation",
    addNotes: "Notes (facultatif)",
    notesPlaceholder: "Parlez-nous de ce qui vous amène...",
    confirmBooking: "Confirmer le rendez-vous",
    booking: "Réservation en cours...",
    success: "Rendez-vous confirmé !",
    successMessage: "Votre rendez-vous a été réservé avec succès. Vous recevrez une confirmation par email.",
    sessionTypes: {
      video: "Consultation vidéo",
      phone: "Consultation téléphonique",
      chat: "Chat en ligne",
      in_person: "En personne"
    },
    price: "Tarif",
    free: "✨ Gratuit",
    duration: "Durée : 50 minutes",
    summary: "Récapitulatif"
  },
  en: {
    back: "Back",
    bookingWith: "Booking with",
    selectDate: "Select a date",
    selectTime: "Select a time",
    selectType: "Type of consultation",
    addNotes: "Notes (optional)",
    notesPlaceholder: "Tell us what brings you here...",
    confirmBooking: "Confirm Appointment",
    booking: "Booking...",
    success: "Appointment Confirmed!",
    successMessage: "Your appointment has been booked successfully. You will receive a confirmation email.",
    sessionTypes: {
      video: "Video consultation",
      phone: "Phone consultation",
      chat: "Online chat",
      in_person: "In person"
    },
    price: "Price",
    free: "✨ Free",
    duration: "Duration: 50 minutes",
    summary: "Summary"
  }
};

export default function AppointmentBooking({ therapist, onBack, language, preselectedDate, preselectedTime }) {
  const [selectedDate, setSelectedDate] = useState(preselectedDate || new Date());
  const [selectedTime, setSelectedTime] = useState(preselectedTime || null);
  const [sessionType, setSessionType] = useState(filterVisibleSessionTypes(therapist.session_types || [])[0] || "video");
  const [notes, setNotes] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const title = language === "fr" ? therapist.title_fr : therapist.title_en;

  const generateTimeSlots = () => {
    const slots = [];
    const dayOfWeek = format(selectedDate, "EEEE", { locale: enUS }).toLowerCase();
    const availability = therapist.availability?.find(a => a.day.toLowerCase() === dayOfWeek);
    
    if (availability?.slots) {
      return availability.slots;
    }
    
    for (let hour = 9; hour <= 17; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 17) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const bookingMutation = useMutation({
    mutationFn: async (appointmentData) => {
      return base44.entities.TherapySession.create(appointmentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      setShowSuccess(true);
      setTimeout(() => {
        onBack();
      }, 3000);
    },
  });

  const handleConfirmBooking = () => {
    if (!selectedTime) return;

    const [hours, minutes] = selectedTime.split(':').map(Number);
    const sessionDateTime = setMinutes(setHours(selectedDate, hours), minutes);

    const appointmentData = {
      session_date: sessionDateTime.toISOString(),
      therapist_name: therapist.full_name,
      session_type: sessionType,
      status: "scheduled",
      duration_minutes: 50,
      notes: notes
    };

    bookingMutation.mutate(appointmentData);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 md:p-8 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-none shadow-2xl max-w-md">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.success}</h2>
              <p className="text-gray-600 leading-relaxed">{t.successMessage}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.back}
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  {t.bookingWith} {therapist.full_name}
                </CardTitle>
                <p className="text-gray-600">{title}</p>
              </CardHeader>
            </Card>

            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>{t.selectType}</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={sessionType} onValueChange={setSessionType}>
                  {filterVisibleSessionTypes(therapist.session_types || []).map((type) => {
                    const Icon = sessionIcons[type];
                    return (
                      <div key={type} className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer">
                        <RadioGroupItem value={type} id={type} />
                        <Label htmlFor={type} className="flex items-center gap-3 flex-1 cursor-pointer">
                          <Icon className="w-5 h-5 text-blue-500" />
                          <span className="text-base font-medium">{t.sessionTypes[type]}</span>
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>{t.selectDate}</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  locale={locale}
                  disabled={(date) => date < new Date()}
                  className="rounded-md border-0"
                />
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>{t.selectTime}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                  {timeSlots.map((time) => (
                    <Button
                      key={time}
                      variant={selectedTime === time ? "default" : "outline"}
                      onClick={() => setSelectedTime(time)}
                      className={selectedTime === time ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white" : ""}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      {time}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>{t.addNotes}</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className="min-h-[120px] resize-none"
                />
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="border-none shadow-xl sticky top-8">
              <CardHeader>
                <CardTitle className="text-lg">{t.summary}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
                  <p className="text-sm text-gray-600 mb-1">Date & Heure</p>
                  <p className="font-bold text-gray-900">
                    {format(selectedDate, "EEEE d MMMM yyyy", { locale })}
                  </p>
                  {selectedTime && (
                    <p className="text-lg font-bold text-blue-600 mt-1">{selectedTime}</p>
                  )}
                </div>

                <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                  <p className="text-sm text-gray-600 mb-1">Type de session</p>
                  <div className="flex items-center gap-2">
                    {React.createElement(sessionIcons[sessionType], { className: "w-5 h-5 text-purple-600" })}
                    <p className="font-bold text-gray-900">{t.sessionTypes[sessionType]}</p>
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                  <p className="text-sm text-gray-600 mb-1">{t.price}</p>
                  <p className="text-3xl font-bold text-green-600">{t.free}</p>
                  <p className="text-sm text-gray-500 mt-1">{t.duration}</p>
                </div>

                <Button
                  onClick={handleConfirmBooking}
                  disabled={!selectedTime || bookingMutation.isPending}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-90 text-white py-6 text-lg shadow-lg"
                >
                  {bookingMutation.isPending ? t.booking : t.confirmBooking}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}