import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock, Video, Phone, MessageCircle, MapPin, ChevronRight, ChevronLeft, CheckCircle, Loader2, X } from "lucide-react";
import { format, addDays, parseISO, setHours, setMinutes } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Réserver un rendez-vous",
    step1: "Sélectionner le spécialiste",
    step2: "Choisir la date",
    step3: "Choisir l'heure",
    step4: "Type de consultation",
    step5: "Confirmer",
    next: "Suivant",
    back: "Retour",
    confirm: "Confirmer",
    confirming: "Confirmation...",
    cancel: "Annuler",
    selectSpecialist: "Sélectionner un spécialiste",
    noSpecialists: "Aucun spécialiste disponible pour le moment.",
    noAvailability: "Aucune disponibilité",
    selectDate: "Sélectionnez une date",
    selectTime: "Sélectionnez un créneau",
    reason: "Motif de consultation (optionnel)",
    success: "Rendez-vous confirmé !",
    confirmationSent: "Une confirmation a été envoyée par email",
    viewAppointments: "Voir mes rendez-vous",
    price: "Tarif",
    duration: "Durée",
    available: "Disponible",
    booked: "Réservé",
    sessionTypes: {
      video: "Consultation vidéo",
      phone: "Consultation téléphonique",
      chat: "Consultation par chat",
      in_person: "Consultation en présentiel"
    }
  },
  en: {
    title: "Book an appointment",
    step1: "Select specialist",
    step2: "Choose date",
    step3: "Choose time",
    step4: "Consultation type",
    step5: "Confirm",
    next: "Next",
    back: "Back",
    confirm: "Confirm",
    confirming: "Confirming...",
    cancel: "Cancel",
    selectSpecialist: "Select a specialist",
    noSpecialists: "No specialist available at the moment.",
    noAvailability: "No availability",
    selectDate: "Select a date",
    selectTime: "Select a time slot",
    reason: "Reason for consultation (optional)",
    success: "Appointment confirmed!",
    confirmationSent: "A confirmation has been sent by email",
    viewAppointments: "View my appointments",
    price: "Price",
    duration: "Duration",
    available: "Available",
    booked: "Booked",
    sessionTypes: {
      video: "Video consultation",
      phone: "Phone consultation",
      chat: "Chat consultation",
      in_person: "In-person consultation"
    }
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

export default function SmartBookingSystem({ open, onClose, language = "fr", preSelectedSpecialist = null }) {
  const [step, setStep] = useState(1);
  const [selectedSpecialist, setSelectedSpecialist] = useState(preSelectedSpecialist);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [reason, setReason] = useState("");
  const [user, setUser] = useState(null);
  const [success, setSuccess] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  // Même source que l'annuaire : un spécialiste visible dans la liste
  // peut donc toujours être sélectionné ici.
  const { data: specialists = [] } = useQuery({
    queryKey: ['specialists'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getActiveSpecialists', {});
      const items = response.data?.items || [];
      return items.filter((s) => s.is_available !== false);
    },
    initialData: [],
  });

  useEffect(() => {
    if (preSelectedSpecialist) setSelectedSpecialist(preSelectedSpecialist);
  }, [preSelectedSpecialist]);

  const { data: availability } = useQuery({
    queryKey: ['availability', selectedSpecialist?.user_email],
    queryFn: () => base44.entities.SpecialistAvailability.filter({ 
      specialist_email: selectedSpecialist.user_email
    }),
    enabled: !!selectedSpecialist,
    initialData: [],
  });

  const { data: existingAppointments } = useQuery({
    queryKey: ['existingAppointments', selectedSpecialist?.user_email, selectedDate],
    queryFn: async () => {
      if (!selectedSpecialist || !selectedDate) return [];
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const all = await base44.entities.Appointment.filter({ 
        specialist_email: selectedSpecialist.user_email 
      });
      return all.filter(apt => {
        const aptDate = format(parseISO(apt.appointment_date), 'yyyy-MM-dd');
        return aptDate === dateStr && (apt.status === 'confirmed' || apt.status === 'pending');
      });
    },
    enabled: !!selectedSpecialist && !!selectedDate,
    initialData: [],
  });

  const bookAppointmentMutation = useMutation({
    mutationFn: async (appointmentData) => {
      console.log("📅 Creating appointment with data:", appointmentData);
      
      const appointment = await base44.entities.Appointment.create(appointmentData);
      console.log("✅ Appointment created:", appointment);

      const appointmentDateTime = new Date(appointmentData.appointment_date);
      
      const reminders = [
        {
          appointment_id: appointment.id,
          patient_email: appointmentData.patient_email,
          specialist_email: appointmentData.specialist_email,
          reminder_type: '24h_before',
          scheduled_send_time: new Date(appointmentDateTime.getTime() - 24 * 60 * 60 * 1000).toISOString(),
          status: 'scheduled',
          delivery_method: 'email'
        },
        {
          appointment_id: appointment.id,
          patient_email: appointmentData.patient_email,
          specialist_email: appointmentData.specialist_email,
          reminder_type: '1h_before',
          scheduled_send_time: new Date(appointmentDateTime.getTime() - 60 * 60 * 1000).toISOString(),
          status: 'scheduled',
          delivery_method: 'email'
        }
      ];

      try {
        await Promise.all(reminders.map(r => base44.entities.AppointmentReminder.create(r)));
      } catch (error) {
        console.warn("Rappels non créés:", error.message);
      }

      try {
        await base44.integrations.Core.SendEmail({
          to: appointmentData.patient_email,
          subject: `Confirmation de rendez-vous - ${format(appointmentDateTime, "d MMM yyyy 'à' HH:mm", { locale })}`,
          body: `
Bonjour ${appointmentData.patient_name},

Votre rendez-vous a été confirmé:

📅 Date: ${format(appointmentDateTime, "EEEE d MMMM yyyy", { locale })}
⏰ Heure: ${format(appointmentDateTime, "HH:mm", { locale })}
👨‍⚕️ Spécialiste: ${appointmentData.specialist_name}
💬 Type: ${t.sessionTypes[appointmentData.session_type]}

Vous recevrez des rappels automatiques 24h et 1h avant le rendez-vous.

Cordialement,
MonEspritSain
        `
        });

        await base44.integrations.Core.SendEmail({
          to: appointmentData.specialist_email,
          subject: `Nouveau rendez-vous - ${format(appointmentDateTime, "d MMM yyyy 'à' HH:mm", { locale })}`,
          body: `
Bonjour ${appointmentData.specialist_name},

Nouveau rendez-vous confirmé:

📅 Date: ${format(appointmentDateTime, "EEEE d MMMM yyyy", { locale })}
⏰ Heure: ${format(appointmentDateTime, "HH:mm", { locale })}
👤 Patient: ${appointmentData.patient_name}
💬 Type: ${t.sessionTypes[appointmentData.session_type]}
${appointmentData.notes ? `\n📝 Motif: ${appointmentData.notes}` : ''}

Cordialement,
MonEspritSain
        `
        });
      } catch (error) {
        console.warn("Emails de confirmation non envoyés:", error.message);
      }

      return appointment;
    },
    onSuccess: (appointment) => {
      console.log("🎉 Booking successful! Appointment:", appointment);
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setSuccess(true);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la réservation:", error);
      console.error("❌ Error details:", error.message, error.stack);
      alert("Erreur lors de la réservation: " + error.message);
    }
  });

  const defaultTypes = () => {
    const types = selectedSpecialist?.session_types?.length
      ? selectedSpecialist.session_types
      : ["video"];
    return filterVisibleSessionTypes(types);
  };

  // Créneaux du jour : horaires configurés par le spécialiste, sinon horaires du profil,
  // sinon semaine standard 9h-17h (afin que la prise de rendez-vous reste possible)
  const rulesForDate = (date) => {
    if (!date || !selectedSpecialist) return [];
    const dayName = format(date, "EEEE", { locale: enUS }).toLowerCase();
    const duration = selectedSpecialist.consultation_duration || 60;
    const all = availability || [];

    const configured = all
      .filter((a) => a.is_active !== false && a.day_of_week === dayName)
      .map((a) => ({
        start_time: a.start_time,
        end_time: a.end_time,
        duration: a.session_duration_minutes || duration,
        buffer: a.buffer_time_minutes || 0,
        types: a.session_types_allowed?.length ? a.session_types_allowed : defaultTypes(),
      }));
    if (configured.length > 0) return configured;
    if (all.length > 0) return [];

    const profileDay = (selectedSpecialist.availability || []).find(
      (a) => (a.day || "").toLowerCase() === dayName
    );
    if (profileDay?.slots?.length) {
      return profileDay.slots.map((time) => {
        const [h, m] = time.split(":").map(Number);
        const endMinutes = h * 60 + (m || 0) + duration;
        const end = `${String(Math.floor(endMinutes / 60) % 24).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
        return { start_time: time, end_time: end, duration, buffer: 0, types: defaultTypes() };
      });
    }

    if (["monday", "tuesday", "wednesday", "thursday", "friday"].includes(dayName)) {
      return [{ start_time: "09:00", end_time: "17:00", duration, buffer: 0, types: defaultTypes() }];
    }

    return [];
  };

  const generateTimeSlots = () => {
    if (!selectedDate || !selectedSpecialist) return [];

    const slots = [];
    const seen = new Set();

    rulesForDate(selectedDate).forEach((rule) => {
      const [startHour, startMin] = (rule.start_time || "09:00").split(":").map(Number);
      const [endHour, endMin] = (rule.end_time || "17:00").split(":").map(Number);
      const stepMinutes = (rule.duration || 60) + (rule.buffer || 0);

      let currentTime = setMinutes(setHours(selectedDate, startHour), startMin || 0);
      const endTime = setMinutes(setHours(selectedDate, endHour), endMin || 0);

      while (currentTime < endTime) {
        const slotTime = format(currentTime, "HH:mm");
        const isBooked = (existingAppointments || []).some(
          (apt) => format(parseISO(apt.appointment_date), "HH:mm") === slotTime
        );

        if (currentTime > new Date() && !isBooked && !seen.has(slotTime)) {
          seen.add(slotTime);
          slots.push({ time: slotTime, duration: rule.duration || 60, sessionTypes: rule.types });
        }

        currentTime = new Date(currentTime.getTime() + stepMinutes * 60 * 1000);
      }
    });

    return slots.sort((a, b) => a.time.localeCompare(b.time));
  };

  const availableSlots = generateTimeSlots();

  const handleNext = () => {
    if (step === 1 && selectedSpecialist) setStep(2);
    if (step === 2 && selectedDate) setStep(3);
    if (step === 3 && selectedTime) setStep(4);
    if (step === 4 && selectedType) setStep(5);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleConfirm = async () => {
    console.log("🔵 Confirm clicked");
    console.log("👤 User:", user);
    console.log("🏥 Selected specialist:", selectedSpecialist);
    console.log("📅 Selected date:", selectedDate);
    console.log("⏰ Selected time:", selectedTime);
    console.log("💬 Selected type:", selectedType);
    
    if (!user || !selectedSpecialist || !selectedDate || !selectedTime || !selectedType) {
      console.error("❌ Missing required fields");
      alert("Erreur: Veuillez remplir tous les champs requis");
      return;
    }

    if (!selectedSpecialist.user_email) {
      console.error("❌ Specialist email is missing");
      alert("Erreur: L'email du spécialiste est manquant. Veuillez contacter le support.");
      return;
    }

    try {
      const appointmentDateTime = `${format(selectedDate, 'yyyy-MM-dd')}T${selectedTime.time}:00`;
      
      const appointmentData = {
        patient_email: user.email,
        patient_name: user.full_name,
        specialist_email: selectedSpecialist.user_email,
        specialist_name: selectedSpecialist.full_name,
        appointment_date: appointmentDateTime,
        duration_minutes: selectedTime.duration,
        session_type: selectedType,
        status: 'confirmed',
        notes: reason || ""
      };
      
      console.log("📤 Sending appointment data:", appointmentData);
      
      await bookAppointmentMutation.mutateAsync(appointmentData);
    } catch (error) {
      console.error("❌ Erreur catch:", error);
      alert("Erreur: " + error.message);
    }
  };

  const handleClose = () => {
    if (!success) {
      onClose();
    } else {
      window.location.href = '/Appointments';
    }
  };

  const getPrice = (specialist, sessionType) => {
    if (specialist.session_prices && specialist.session_prices[sessionType]) {
      return specialist.session_prices[sessionType];
    }
    return specialist.price_per_session || 0;
  };

  if (success) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-[95vw] md:max-w-md mx-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-6 md:py-8"
          >
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
              <CheckCircle className="w-8 h-8 md:w-10 md:h-10 text-white" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">{t.success}</h3>
            <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 px-2">{t.confirmationSent}</p>
            <Button
              onClick={handleClose}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white h-12 md:h-auto"
            >
              {t.viewAppointments}
            </Button>
          </motion.div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] md:max-w-4xl max-h-[90vh] overflow-y-auto mx-2 md:mx-auto p-4 md:p-6">
        <DialogHeader className="pb-3 md:pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg md:text-2xl">{t.title}</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 md:hidden"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Progress Steps - Optimized for mobile */}
          <div className="flex items-center justify-between mt-3 md:mt-4 gap-1 md:gap-2">
            {[1, 2, 3, 4, 5].map(s => (
              <div key={s} className="flex items-center flex-1">
                <div className={`w-7 h-7 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-xs md:text-base ${
                  s < step ? 'bg-green-500 text-white' :
                  s === step ? 'bg-blue-500 text-white' :
                  'bg-gray-200 text-gray-400'
                }`}>
                  {s < step ? <CheckCircle className="w-4 h-4 md:w-5 md:h-5" /> : s}
                </div>
                {s < 5 && (
                  <div className={`flex-1 h-1 mx-1 ${
                    s < step ? 'bg-green-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {/* Step 1: Select Specialist */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3 md:space-y-4"
            >
              <h3 className="font-bold text-base md:text-lg mb-3 md:mb-4">{t.step1}</h3>
              <div className="grid grid-cols-1 gap-3 md:gap-4 max-h-[50vh] md:max-h-96 overflow-y-auto">
                {specialists.map(spec => (
                  <Card
                    key={spec.id}
                    className={`cursor-pointer transition-all active:scale-95 ${
                      selectedSpecialist?.id === spec.id
                        ? 'ring-2 ring-blue-500 shadow-lg'
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedSpecialist(spec)}
                  >
                    <CardContent className="p-3 md:p-4">
                      <div className="flex items-start gap-3 md:gap-4">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-base md:text-xl">
                            {spec.full_name?.[0]?.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-900 text-sm md:text-base truncate">{spec.full_name}</h4>
                          <p className="text-xs md:text-sm text-gray-600 mb-1 md:mb-2">{spec.profession_type}</p>
                          {spec.specialties && (
                            <div className="flex flex-wrap gap-1">
                              {spec.specialties.slice(0, 2).map((s, i) => (
                                <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {specialists.length === 0 && (
                  <p className="text-center text-sm text-gray-500 py-6">{t.noSpecialists}</p>
                )}
              </div>
            </motion.div>
          )}

          {/* Step 2: Select Date */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3 md:space-y-4"
            >
              <h3 className="font-bold text-base md:text-lg mb-3 md:mb-4">{t.step2}</h3>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2 md:gap-3">
                {[...Array(14)].map((_, i) => {
                  const date = addDays(new Date(), i + 1);
                  const hasAvailability = rulesForDate(date).length > 0;
                  
                  return (
                    <Button
                      key={i}
                      variant={selectedDate && format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') ? "default" : "outline"}
                      onClick={() => hasAvailability && setSelectedDate(date)}
                      disabled={!hasAvailability}
                      className="h-auto py-2 md:py-3 flex flex-col items-center active:scale-95 text-xs md:text-sm"
                    >
                      <span className="font-medium">
                        {format(date, 'EEE', { locale })}
                      </span>
                      <span className="text-base md:text-lg font-bold">
                        {format(date, 'd')}
                      </span>
                      <span className="text-xs">
                        {format(date, 'MMM', { locale })}
                      </span>
                    </Button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 3: Select Time */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3 md:space-y-4"
            >
              <h3 className="font-bold text-base md:text-lg mb-3 md:mb-4">
                {t.step3} - {format(selectedDate, "EEEE d MMMM", { locale })}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 max-h-[50vh] md:max-h-96 overflow-y-auto">
                {availableSlots.map((slot, i) => (
                  <Button
                    key={i}
                    variant={selectedTime?.time === slot.time ? "default" : "outline"}
                    onClick={() => setSelectedTime(slot)}
                    className="h-auto py-3 md:py-4 flex flex-col active:scale-95"
                  >
                    <Clock className="w-4 h-4 mb-1" />
                    <span className="font-bold text-sm md:text-base">{slot.time}</span>
                    <span className="text-xs">{slot.duration} min</span>
                  </Button>
                ))}
              </div>
              {availableSlots.length === 0 && (
                <div className="text-center py-6 md:py-8 text-gray-400">
                  <CalendarIcon className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-2" />
                  <p className="text-sm md:text-base">{t.noAvailability}</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Step 4: Select Type */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3 md:space-y-4"
            >
              <h3 className="font-bold text-base md:text-lg mb-3 md:mb-4">{t.step4}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {filterVisibleSessionTypes(selectedTime?.sessionTypes || []).map(type => {
                  const Icon = sessionTypeIcons[type];
                  const price = getPrice(selectedSpecialist, type);
                  
                  return (
                    <Card
                      key={type}
                      className={`cursor-pointer transition-all active:scale-95 ${
                        selectedType === type
                          ? 'ring-2 ring-blue-500 shadow-lg'
                          : 'hover:shadow-md'
                      }`}
                      onClick={() => setSelectedType(type)}
                    >
                      <CardContent className="p-4 md:p-6 text-center">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                          <Icon className="w-6 h-6 md:w-8 md:h-8 text-white" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2 text-sm md:text-base">
                          {t.sessionTypes[type]}
                        </h4>
                        <Badge className="bg-green-100 text-green-800 text-xs md:text-sm">
                          {price.toLocaleString()} {selectedSpecialist?.currency || "FCFA"}
                        </Badge>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 5: Confirm */}
          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3 md:space-y-4"
            >
              <h3 className="font-bold text-base md:text-lg mb-3 md:mb-4">{t.step5}</h3>
              
              <Card className="border-2 border-blue-500 bg-blue-50">
                <CardContent className="p-4 md:p-6 space-y-3 md:space-y-4 text-sm md:text-base">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Spécialiste:</span>
                    <span className="font-bold text-right">{selectedSpecialist?.full_name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-bold text-right">{selectedDate && format(selectedDate, "d MMMM yyyy", { locale })}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Heure:</span>
                    <span className="font-bold">{selectedTime?.time}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Type:</span>
                    <Badge className="bg-blue-500 text-white text-xs md:text-sm">
                      {selectedType && t.sessionTypes[selectedType]}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">{t.price}:</span>
                    <span className="font-bold text-base md:text-lg text-green-600">
                      {selectedSpecialist && selectedType && getPrice(selectedSpecialist, selectedType).toLocaleString()} {selectedSpecialist?.currency || "FCFA"}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <div>
                <Label className="text-sm md:text-base">{t.reason}</Label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Décrivez brièvement la raison de votre consultation..."
                  rows={3}
                  className="mt-2 text-sm md:text-base"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons - Optimized for mobile */}
        <div className="flex gap-2 md:gap-3 mt-4 md:mt-6">
          {step > 1 && (
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={bookAppointmentMutation.isPending}
              className="flex-1 h-12 md:h-auto text-sm md:text-base"
            >
              <ChevronLeft className="w-4 h-4 mr-1 md:mr-2" />
              {t.back}
            </Button>
          )}
          {step < 5 ? (
            <Button
              onClick={handleNext}
              disabled={
                (step === 1 && !selectedSpecialist) ||
                (step === 2 && !selectedDate) ||
                (step === 3 && !selectedTime) ||
                (step === 4 && !selectedType)
              }
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white h-12 md:h-auto text-sm md:text-base"
            >
              {t.next}
              <ChevronRight className="w-4 h-4 ml-1 md:ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleConfirm}
              disabled={bookAppointmentMutation.isPending || !user || !selectedSpecialist || !selectedDate || !selectedTime || !selectedType}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white disabled:opacity-50 h-12 md:h-auto text-sm md:text-base"
            >
              {bookAppointmentMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 md:mr-2 animate-spin" />
                  {t.confirming}
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-1 md:mr-2" />
                  {t.confirm}
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}