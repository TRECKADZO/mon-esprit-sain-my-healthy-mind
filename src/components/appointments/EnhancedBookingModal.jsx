import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  X, 
  Video, 
  Phone, 
  MessageCircle, 
  MapPin,
  ArrowRight,
  CheckCircle,
  FileText,
  Send
} from "lucide-react";
import { format, addDays } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Prendre rendez-vous",
    selectSpecialist: "Choisir un spécialiste",
    selectDate: "Choisir la date",
    selectTime: "Choisir l'heure",
    selectType: "Type de consultation",
    addReason: "Motif (optionnel)",
    reasonPlaceholder: "Décrivez brièvement la raison de votre consultation...",
    confirm: "Confirmer le rendez-vous",
    cancel: "Annuler",
    step1: "Spécialiste",
    step2: "Date & Heure",
    step3: "Type & Motif",
    step4: "Confirmation",
    next: "Suivant",
    previous: "Précédent",
    sessionTypes: {
      video: "Consultation vidéo",
      phone: "Consultation téléphonique",
      chat: "Consultation par chat",
      in_person: "Consultation en personne"
    },
    confirmationTitle: "Récapitulatif",
    specialist: "Spécialiste",
    date: "Date",
    time: "Heure",
    type: "Type",
    reason: "Motif",
    duration: "Durée",
    minutes: "min",
    booking: "Réservation en cours...",
    success: "Rendez-vous confirmé !",
    confirmationSent: "Une confirmation a été envoyée par email",
    linkedSpecialists: "Mes spécialistes",
    otherSpecialists: "Autres spécialistes",
    available: "Disponible",
    notAvailable: "Non disponible"
  },
  en: {
    title: "Book Appointment",
    selectSpecialist: "Choose a specialist",
    selectDate: "Choose date",
    selectTime: "Choose time",
    selectType: "Consultation type",
    addReason: "Reason (optional)",
    reasonPlaceholder: "Briefly describe the reason for your consultation...",
    confirm: "Confirm appointment",
    cancel: "Cancel",
    step1: "Specialist",
    step2: "Date & Time",
    step3: "Type & Reason",
    step4: "Confirmation",
    next: "Next",
    previous: "Previous",
    sessionTypes: {
      video: "Video consultation",
      phone: "Phone consultation",
      chat: "Chat consultation",
      in_person: "In-person consultation"
    },
    confirmationTitle: "Summary",
    specialist: "Specialist",
    date: "Date",
    time: "Time",
    type: "Type",
    reason: "Reason",
    duration: "Duration",
    minutes: "min",
    booking: "Booking...",
    success: "Appointment confirmed!",
    confirmationSent: "A confirmation has been sent by email",
    linkedSpecialists: "My specialists",
    otherSpecialists: "Other specialists",
    available: "Available",
    notAvailable: "Not available"
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const sessionTypeColors = {
  video: "from-blue-500 to-cyan-500",
  phone: "from-green-500 to-emerald-500",
  chat: "from-purple-500 to-pink-500",
  in_person: "from-orange-500 to-red-500"
};

export default function EnhancedBookingModal({ open, onClose, language = "fr" }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSpecialist, setSelectedSpecialist] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [reason, setReason] = useState("");
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: specialists } = useQuery({
    queryKey: ['specialists'],
    queryFn: () => base44.entities.Therapist.filter({ is_available: true }),
    initialData: [],
  });

  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinks', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ patient_email: user.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const createAppointmentMutation = useMutation({
    mutationFn: async (appointmentData) => {
      const appointment = await base44.entities.Appointment.create(appointmentData);
      
      // Send confirmation email
      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: language === 'fr' 
          ? `Confirmation de rendez-vous - ${format(new Date(appointmentData.appointment_date), "d MMMM yyyy 'à' HH:mm", { locale })}`
          : `Appointment Confirmation - ${format(new Date(appointmentData.appointment_date), "MMMM d, yyyy 'at' HH:mm", { locale })}`,
        body: `
          ${language === 'fr' ? 'Bonjour' : 'Hello'} ${user.full_name},
          
          ${language === 'fr' 
            ? 'Votre rendez-vous a été confirmé avec'
            : 'Your appointment has been confirmed with'} ${appointmentData.specialist_name}.
          
          ${language === 'fr' ? 'Date' : 'Date'}: ${format(new Date(appointmentData.appointment_date), "d MMMM yyyy 'à' HH:mm", { locale })}
          ${language === 'fr' ? 'Type' : 'Type'}: ${t.sessionTypes[appointmentData.session_type]}
          ${language === 'fr' ? 'Durée' : 'Duration'}: ${appointmentData.duration_minutes} ${t.minutes}
          ${appointmentData.notes ? `\n${language === 'fr' ? 'Motif' : 'Reason'}: ${appointmentData.notes}` : ''}
          
          ${language === 'fr' 
            ? 'Cordialement,\nL\'équipe MonEspritSain'
            : 'Best regards,\nThe MonEspritSain Team'}
        `
      });

      // Send email to specialist too
      await base44.integrations.Core.SendEmail({
        to: appointmentData.specialist_email,
        subject: language === 'fr'
          ? `Nouveau rendez-vous - ${appointmentData.patient_name}`
          : `New appointment - ${appointmentData.patient_name}`,
        body: `
          ${language === 'fr' ? 'Bonjour' : 'Hello'},
          
          ${language === 'fr' 
            ? 'Un nouveau rendez-vous a été réservé par'
            : 'A new appointment has been booked by'} ${appointmentData.patient_name}.
          
          ${language === 'fr' ? 'Date' : 'Date'}: ${format(new Date(appointmentData.appointment_date), "d MMMM yyyy 'à' HH:mm", { locale })}
          ${language === 'fr' ? 'Type' : 'Type'}: ${t.sessionTypes[appointmentData.session_type]}
          ${appointmentData.notes ? `\n${language === 'fr' ? 'Motif' : 'Reason'}: ${appointmentData.notes}` : ''}
          
          ${language === 'fr' 
            ? 'Connectez-vous à votre tableau de bord pour plus de détails.'
            : 'Log in to your dashboard for more details.'}
        `
      });

      return appointment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
      setCurrentStep(5); // Success step
    },
  });

  const handleConfirm = () => {
    if (!selectedSpecialist || !selectedDate || !selectedTime || !selectedType) return;

    const appointmentDateTime = new Date(selectedDate);
    const [hours, minutes] = selectedTime.split(':');
    appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    createAppointmentMutation.mutate({
      patient_email: user.email,
      patient_name: user.full_name,
      specialist_email: selectedSpecialist.created_by,
      specialist_name: selectedSpecialist.full_name,
      appointment_date: appointmentDateTime.toISOString(),
      duration_minutes: 60,
      session_type: selectedType,
      status: 'pending',
      notes: reason || null,
      notes_encrypted: false
    });
  };

  const getAvailableSlots = () => {
    if (!selectedSpecialist || !selectedDate) return [];
    
    const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][selectedDate.getDay()];
    const dayAvailability = selectedSpecialist.availability?.find(a => a.day === dayOfWeek);
    
    return dayAvailability?.slots || [];
  };

  const linkedSpecialistEmails = patientLinks.map(link => link.therapist_email);
  const linkedSpecialists = specialists.filter(s => linkedSpecialistEmails.includes(s.created_by));
  const otherSpecialists = specialists.filter(s => !linkedSpecialistEmails.includes(s.created_by));

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        >
          <Card className="border-none shadow-2xl">
            <CardHeader className="relative">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Fermer"
                onClick={onClose}
                className="absolute right-4 top-4"
              >
                <X className="w-5 h-5" />
              </Button>
              <CardTitle className="text-2xl">{t.title}</CardTitle>
              
              {/* Progress Steps */}
              <div className="flex items-center gap-2 mt-4">
                {[1, 2, 3, 4].map(step => (
                  <div key={step} className="flex items-center flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      currentStep >= step 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                        : 'bg-gray-200 text-gray-400'
                    }`}>
                      {currentStep > step ? <CheckCircle className="w-5 h-5" /> : step}
                    </div>
                    {step < 4 && (
                      <div className={`flex-1 h-1 mx-1 ${
                        currentStep > step ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </CardHeader>

            <CardContent className="p-6">
              {/* Step 1: Select Specialist */}
              {currentStep === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <h3 className="font-bold text-lg text-gray-900 mb-4">{t.step1}</h3>
                  
                  {linkedSpecialists.length > 0 && (
                    <>
                      <p className="text-sm text-gray-600 font-medium">{t.linkedSpecialists}</p>
                      <div className="space-y-2">
                        {linkedSpecialists.map(spec => (
                          <Card
                            key={spec.id}
                            className={`cursor-pointer transition-all ${
                              selectedSpecialist?.id === spec.id
                                ? 'border-2 border-blue-500 bg-blue-50'
                                : 'border hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedSpecialist(spec)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                                  <span className="text-white font-bold">
                                    {spec.full_name?.[0]?.toUpperCase()}
                                  </span>
                                </div>
                                <div className="flex-1">
                                  <p className="font-bold text-gray-900">{spec.full_name}</p>
                                  <p className="text-sm text-gray-600">{spec.profession_type}</p>
                                  <div className="flex gap-1 mt-1">
                                    {spec.specialties?.slice(0, 2).map((specialty, i) => (
                                      <Badge key={i} variant="secondary" className="text-xs">
                                        {specialty}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                {selectedSpecialist?.id === spec.id && (
                                  <CheckCircle className="w-6 h-6 text-blue-500" />
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </>
                  )}

                  {otherSpecialists.length > 0 && (
                    <>
                      <p className="text-sm text-gray-600 font-medium mt-6">{t.otherSpecialists}</p>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {otherSpecialists.map(spec => (
                          <Card
                            key={spec.id}
                            className={`cursor-pointer transition-all ${
                              selectedSpecialist?.id === spec.id
                                ? 'border-2 border-blue-500 bg-blue-50'
                                : 'border hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedSpecialist(spec)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
                                  <span className="text-white font-bold">
                                    {spec.full_name?.[0]?.toUpperCase()}
                                  </span>
                                </div>
                                <div className="flex-1">
                                  <p className="font-bold text-gray-900">{spec.full_name}</p>
                                  <p className="text-sm text-gray-600">{spec.profession_type}</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </>
                  )}

                  <Button
                    onClick={() => setCurrentStep(2)}
                    disabled={!selectedSpecialist}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white mt-6"
                  >
                    {t.next}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </motion.div>
              )}

              {/* Step 2: Select Date & Time */}
              {currentStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <h3 className="font-bold text-lg text-gray-900 mb-4">{t.step2}</h3>
                  
                  {/* Date Selection */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      {t.selectDate}
                    </label>
                    <div className="grid grid-cols-7 gap-2">
                      {Array.from({ length: 14 }).map((_, i) => {
                        const date = addDays(new Date(), i);
                        const isSelected = selectedDate && isSameDay(date, selectedDate);
                        
                        return (
                          <button
                            key={i}
                            onClick={() => setSelectedDate(date)}
                            className={`p-3 rounded-lg text-center transition-all ${
                              isSelected
                                ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg'
                                : 'bg-gray-50 hover:bg-gray-100'
                            }`}
                          >
                            <p className="text-xs font-medium">
                              {format(date, 'EEE', { locale })}
                            </p>
                            <p className="text-lg font-bold">
                              {format(date, 'd')}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Selection */}
                  {selectedDate && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        {t.selectTime}
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {getAvailableSlots().map((slot, i) => {
                          const [start, end] = slot.split('-');
                          const isSelected = selectedTime === start;
                          
                          return (
                            <button
                              key={i}
                              onClick={() => setSelectedTime(start)}
                              className={`p-3 rounded-lg transition-all ${
                                isSelected
                                  ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg'
                                  : 'bg-gray-50 hover:bg-gray-100'
                              }`}
                            >
                              <Clock className="w-4 h-4 mx-auto mb-1" />
                              <p className="text-sm font-bold">{start}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <Button
                      onClick={() => setCurrentStep(1)}
                      variant="outline"
                      className="flex-1"
                    >
                      {t.previous}
                    </Button>
                    <Button
                      onClick={() => setCurrentStep(3)}
                      disabled={!selectedDate || !selectedTime}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                    >
                      {t.next}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Session Type & Reason */}
              {currentStep === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <h3 className="font-bold text-lg text-gray-900 mb-4">{t.step3}</h3>
                  
                  {/* Session Type */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      {t.selectType}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {filterVisibleSessionTypes(selectedSpecialist?.session_types || []).map(type => {
                        const Icon = sessionTypeIcons[type];
                        const isSelected = selectedType === type;
                        
                        return (
                          <Card
                            key={type}
                            className={`cursor-pointer transition-all ${
                              isSelected
                                ? 'border-2 border-blue-500 bg-blue-50'
                                : 'border hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedType(type)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center gap-2">
                                <div className={`w-10 h-10 bg-gradient-to-br ${sessionTypeColors[type]} rounded-lg flex items-center justify-center`}>
                                  <Icon className="w-5 h-5 text-white" />
                                </div>
                                <p className="text-sm font-medium text-gray-900">
                                  {t.sessionTypes[type]}
                                </p>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reason */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      {t.addReason}
                    </label>
                    <Textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={t.reasonPlaceholder}
                      className="min-h-[100px]"
                    />
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button
                      onClick={() => setCurrentStep(2)}
                      variant="outline"
                      className="flex-1"
                    >
                      {t.previous}
                    </Button>
                    <Button
                      onClick={() => setCurrentStep(4)}
                      disabled={!selectedType}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                    >
                      {t.next}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Confirmation */}
              {currentStep === 4 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <h3 className="font-bold text-lg text-gray-900 mb-4">{t.confirmationTitle}</h3>
                  
                  <div className="space-y-3 bg-gray-50 p-6 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">{t.specialist}:</span>
                      <span className="font-bold text-gray-900">{selectedSpecialist.full_name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">{t.date}:</span>
                      <span className="font-bold text-gray-900">
                        {format(selectedDate, "d MMMM yyyy", { locale })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">{t.time}:</span>
                      <span className="font-bold text-gray-900">{selectedTime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">{t.type}:</span>
                      <Badge className="bg-blue-100 text-blue-800">
                        {t.sessionTypes[selectedType]}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">{t.duration}:</span>
                      <span className="font-bold text-gray-900">60 {t.minutes}</span>
                    </div>
                    {reason && (
                      <div className="pt-3 border-t">
                        <p className="text-gray-600 mb-1">{t.reason}:</p>
                        <p className="text-sm text-gray-700 italic">"{reason}"</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button
                      onClick={() => setCurrentStep(3)}
                      variant="outline"
                      className="flex-1"
                    >
                      {t.previous}
                    </Button>
                    <Button
                      onClick={handleConfirm}
                      disabled={createAppointmentMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                    >
                      {createAppointmentMutation.isPending ? t.booking : t.confirm}
                      <Send className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 5: Success */}
              {currentStep === 5 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.success}</h3>
                  <p className="text-gray-600 mb-6">{t.confirmationSent}</p>
                  <Button
                    onClick={onClose}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                  >
                    Fermer
                  </Button>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function isSameDay(date1, date2) {
  return date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear();
}