import React, { useState, useEffect, useMemo } from "react";
import { base44, ai } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, ChevronLeft, ChevronRight, UserSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { format, parseISO, setHours, setMinutes } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";
import { motion, AnimatePresence } from "framer-motion";
import { bookingTranslations } from "@/components/appointments/booking/bookingConfig";
import ChosenSpecialist from "@/components/appointments/booking/ChosenSpecialist";
import BookingDateStrip from "@/components/appointments/booking/BookingDateStrip";
import BookingSlots from "@/components/appointments/booking/BookingSlots";
import BookingTypePicker from "@/components/appointments/booking/BookingTypePicker";
import BookingSummary from "@/components/appointments/booking/BookingSummary";
import useMediaQuery from "@/hooks/useMediaQuery";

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
  const t = bookingTranslations[language] || bookingTranslations.fr;
  const locale = language === "fr" ? fr : enUS;
  // Sous 1024px (mobile + tablette) le parcours occupe tout l'écran :
  // plus aucun risque de contenu coupé ou mal centré.
  const isCompact = useMediaQuery("(max-width: 1023px)");
  const compactPanelStyle = {
    inset: 0,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    transform: "none",
    width: "100%",
    maxWidth: "100%",
    height: "100dvh",
    maxHeight: "100dvh",
    borderRadius: 0,
    border: "none",
    padding: 0,
    margin: 0,
    gap: 0,
    display: "flex",
    flexDirection: "column",
  };

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (preSelectedSpecialist) setSelectedSpecialist(preSelectedSpecialist);
  }, [preSelectedSpecialist]);

  const { data: availability = [] } = useQuery({
    queryKey: ['availability', selectedSpecialist?.user_email],
    queryFn: () => base44.entities.SpecialistAvailability.filter({
      specialist_email: selectedSpecialist.user_email
    }),
    enabled: !!selectedSpecialist,
  });

  const { data: existingAppointments = [] } = useQuery({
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
  });

  const bookAppointmentMutation = useMutation({
    mutationFn: async (appointmentData) => {
      const appointment = await base44.entities.Appointment.create(appointmentData);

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
        await ai.SendEmail({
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

        await ai.SendEmail({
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setSuccess(true);
    },
    onError: (error) => {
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

  const allSlots = generateTimeSlots();

  // Types de consultation proposés pour la journée choisie
  // (union des types autorisés par les disponibilités du jour, sinon ceux du profil)
  const dayTypes = selectedSpecialist && selectedDate
    ? filterVisibleSessionTypes([...new Set(rulesForDate(selectedDate).flatMap((rule) => rule.types || []))])
    : [];

  // Seuls les créneaux qui acceptent le type choisi sont proposés
  const availableSlots = allSlots.filter(
    (slot) => !selectedType || !slot.sessionTypes?.length || slot.sessionTypes.includes(selectedType)
  );

  // Type présélectionné (vidéo en priorité) dès qu'une date est choisie
  useEffect(() => {
    if (dayTypes.length === 0) return;
    if (selectedType && dayTypes.includes(selectedType)) return;
    setSelectedType(dayTypes.includes("video") ? "video" : dayTypes[0]);
  }, [selectedDate, selectedType, dayTypes.join(",")]);

  // Changer de type désélectionne un créneau qui ne l'accepte pas
  useEffect(() => {
    if (!selectedTime || !selectedType) return;
    if (selectedTime.sessionTypes?.length && !selectedTime.sessionTypes.includes(selectedType)) {
      setSelectedTime(null);
    }
  }, [selectedType, selectedTime]);

  const handleSelectDate = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const canContinue = !!(selectedSpecialist && selectedDate && selectedTime && selectedType);

  const handleConfirm = async () => {
    if (!user || !selectedSpecialist || !selectedDate || !selectedTime || !selectedType) {
      alert("Erreur: Veuillez remplir tous les champs requis");
      return;
    }

    if (!selectedSpecialist.user_email) {
      alert("Erreur: L'email du spécialiste est manquant. Veuillez contacter le support.");
      return;
    }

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

    await bookAppointmentMutation.mutateAsync(appointmentData);
  };

  const handleClose = () => {
    if (!success) {
      onClose();
    } else {
      window.location.href = '/Appointments';
    }
  };

  if (success) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="md:max-w-md">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-6 md:py-8"
          >
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
              <CheckCircle className="w-8 h-8 md:w-10 md:h-10 text-white" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2">{t.success}</h3>
            <p className="text-sm md:text-base text-muted-foreground mb-4 md:mb-6 px-2">{t.confirmationSent}</p>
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
      <DialogContent
        style={isCompact ? compactPanelStyle : undefined}
        className={
          isCompact
            ? "overflow-hidden bg-card"
            : "md:max-w-2xl overflow-hidden max-h-[calc(100dvh-1rem)]"
        }
      >
        <div
          style={isCompact ? { flex: "1 1 auto", minHeight: 0 } : undefined}
          className={
            isCompact
              ? "flex flex-col h-full min-h-0"
              : "flex flex-col max-h-[calc(100dvh-4rem)] md:max-h-[80vh]"
          }
        >
        <DialogHeader
          className={
            isCompact
              ? "shrink-0 border-b border-border pt-[max(env(safe-area-inset-top),1rem)] pr-12 pb-3 pl-4"
              : "pb-2 pr-6 shrink-0"
          }
        >
          <DialogTitle className="text-lg md:text-xl">{t.title}</DialogTitle>
          <div className="flex items-center gap-2 mt-3">
            {[t.stepSlot, t.stepConfirm].map((label, i) => (
              <div key={label} className="flex-1">
                <div
                  className={`h-1.5 rounded-full ${
                    i + 1 <= step ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-muted"
                  }`}
                />
                <p
                  className={`mt-1 text-xs ${
                    i + 1 === step ? "text-foreground font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {label}
                </p>
              </div>
            ))}
          </div>
        </DialogHeader>

        <div
          className={
            isCompact
              ? "flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 mx-auto w-full max-w-2xl"
              : "flex-1 min-h-0 overflow-y-auto overscroll-contain -mx-1 px-1"
          }
        >
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="space-y-4"
            >
              {selectedSpecialist ? (
                <ChosenSpecialist specialist={selectedSpecialist} t={t} />
              ) : (
                <div className="text-center py-8 px-2 space-y-3">
                  <UserSearch className="w-10 h-10 text-muted-foreground mx-auto" />
                  <p className="text-sm text-muted-foreground">{t.needSpecialist}</p>
                  <Link to="/Therapy">
                    <Button className="bg-gradient-to-r from-blue-500 to-purple-500 text-white h-11">
                      {t.goToSpecialists}
                    </Button>
                  </Link>
                </div>
              )}

              {selectedSpecialist && (
                <>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-2">{t.selectDate}</h3>
                    <BookingDateStrip
                      selectedDate={selectedDate}
                      onSelect={handleSelectDate}
                      rulesForDate={rulesForDate}
                      locale={locale}
                      t={t}
                    />
                  </div>

                  {selectedDate && dayTypes.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-2">{t.consultationType}</h3>
                      <BookingTypePicker
                        types={dayTypes}
                        selectedType={selectedType}
                        specialist={selectedSpecialist}
                        onSelect={setSelectedType}
                        t={t}
                      />
                    </div>
                  )}

                  {selectedDate && (
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-2">
                        {t.selectTime} · {format(selectedDate, "EEE d MMM", { locale })}
                      </h3>
                      <BookingSlots
                        slots={availableSlots}
                        selectedTime={selectedTime}
                        onSelect={setSelectedTime}
                        t={t}
                      />
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
            >
              <BookingSummary
                specialist={selectedSpecialist}
                selectedDate={selectedDate}
                selectedTime={selectedTime}
                selectedType={selectedType}
                reason={reason}
                setReason={setReason}
                t={t}
                locale={locale}
              />
            </motion.div>
          )}
        </AnimatePresence>
        </div>

        <div
          className={
            isCompact
              ? "shrink-0 flex gap-2 border-t border-border pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] px-4"
              : "shrink-0 flex gap-2 md:gap-3 md:justify-end mt-3 pt-3 border-t border-border"
          }
        >
          {step === 2 && (
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              disabled={bookAppointmentMutation.isPending}
              className="h-12 lg:h-11 lg:min-w-[140px]"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              {t.back}
            </Button>
          )}

          {step === 1 ? (
            <Button
              onClick={() => setStep(2)}
              disabled={!canContinue}
              className="flex-1 lg:flex-none lg:min-w-[180px] bg-gradient-to-r from-blue-500 to-purple-500 text-white h-12 lg:h-11"
            >
              {t.continue}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleConfirm}
              disabled={bookAppointmentMutation.isPending || !user || !canContinue}
              className="flex-1 lg:flex-none lg:min-w-[180px] bg-gradient-to-r from-green-500 to-emerald-500 text-white disabled:opacity-50 h-12 lg:h-11"
            >
              {bookAppointmentMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.confirming}
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {t.confirm}
                </>
              )}
            </Button>
          )}
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}