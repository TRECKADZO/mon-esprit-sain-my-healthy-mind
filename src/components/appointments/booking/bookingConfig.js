import { Video, Phone, MessageCircle, MapPin } from "lucide-react";
import { SUBSCRIPTIONS_ENABLED } from "@/lib/launchMode";

// Phase de test : aucun abonnement du spécialiste n'est requis, un spécialiste
// listé dans l'annuaire est donc toujours réservable. Une fois le modèle
// d'affaires actif, seuls les profils explicitement marqués comme non abonnés
// sont exclus.
export const isSpecialistBookable = (specialist) => {
  if (!specialist) return false;
  if (!SUBSCRIPTIONS_ENABLED) return true;
  return specialist.is_subscribed !== false;
};

export const bookingTranslations = {
  fr: {
    title: "Réserver un rendez-vous",
    stepSlot: "Créneau",
    stepConfirm: "Confirmation",
    chooseSpecialist: "Choisir un spécialiste",
    changeSpecialist: "Changer",
    needSpecialist: "Choisissez d'abord votre spécialiste dans la section Spécialistes, puis revenez réserver votre créneau.",
    goToSpecialists: "Voir les spécialistes",
    selectDate: "Choisissez une date",
    calendarLabel: "Calendrier",
    selectTime: "Choisissez un créneau",
    consultationType: "Type de consultation",
    from: "Dès",
    continue: "Continuer",
    back: "Retour",
    confirm: "Confirmer le rendez-vous",
    confirming: "Confirmation...",
    reason: "Motif de consultation (optionnel)",
    reasonPlaceholder: "Décrivez brièvement la raison de votre consultation...",
    summary: "Récapitulatif",
    success: "Rendez-vous confirmé !",
    confirmationSent: "Une confirmation a été envoyée par email",
    viewAppointments: "Voir mes rendez-vous",
    noSpecialists: "Aucun spécialiste disponible pour le moment.",
    noAvailability: "Aucun créneau disponible ce jour-là",
    noDate: "Aucune disponibilité dans les 14 prochains jours",
    specialist: "Spécialiste",
    date: "Date",
    time: "Heure",
    type: "Type",
    price: "Tarif",
    duration: "min",
    sessionTypes: {
      video: "Consultation vidéo",
      phone: "Consultation téléphonique",
      chat: "Consultation par chat",
      in_person: "Consultation en présentiel"
    }
  },
  en: {
    title: "Book an appointment",
    stepSlot: "Time slot",
    stepConfirm: "Confirmation",
    chooseSpecialist: "Choose a specialist",
    changeSpecialist: "Change",
    needSpecialist: "First choose your specialist in the Specialists section, then come back to pick your time slot.",
    goToSpecialists: "See specialists",
    selectDate: "Choose a date",
    calendarLabel: "Calendar",
    selectTime: "Choose a time slot",
    consultationType: "Consultation type",
    from: "From",
    continue: "Continue",
    back: "Back",
    confirm: "Confirm appointment",
    confirming: "Confirming...",
    reason: "Reason for consultation (optional)",
    reasonPlaceholder: "Briefly describe the reason for your consultation...",
    summary: "Summary",
    success: "Appointment confirmed!",
    confirmationSent: "A confirmation has been sent by email",
    viewAppointments: "View my appointments",
    noSpecialists: "No specialist available at the moment.",
    noAvailability: "No time slot available that day",
    noDate: "No availability in the next 14 days",
    specialist: "Specialist",
    date: "Date",
    time: "Time",
    type: "Type",
    price: "Price",
    duration: "min",
    sessionTypes: {
      video: "Video consultation",
      phone: "Phone consultation",
      chat: "Chat consultation",
      in_person: "In-person consultation"
    }
  }
};

export const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

export const getPrice = (specialist, sessionType) => {
  if (specialist?.session_prices && specialist.session_prices[sessionType]) {
    return specialist.session_prices[sessionType];
  }
  return specialist?.price_per_session || 0;
};