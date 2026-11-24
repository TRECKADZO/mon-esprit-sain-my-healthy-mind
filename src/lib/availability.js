import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";

/**
 * Types de consultation réellement proposés par un spécialiste un jour donné.
 * Priorité aux créneaux déclarés (SpecialistAvailability), puis aux
 * disponibilités du profil, puis aux jours ouvrés par défaut.
 */
export const getAvailableTypesForDay = (therapist, date, availability = []) => {
  if (!therapist || !date) return [];
  const day = format(date, "EEEE", { locale: enUS }).toLowerCase();
  const own = availability.filter((a) => a.specialist_email === therapist.user_email);
  const profileTypes = filterVisibleSessionTypes(therapist.session_types || []);
  const configured = own.filter((a) => a.is_active !== false && a.day_of_week === day);

  if (configured.length > 0) {
    return filterVisibleSessionTypes([
      ...new Set(
        configured.flatMap((a) =>
          a.session_types_allowed?.length ? a.session_types_allowed : profileTypes
        )
      ),
    ]);
  }
  if (own.length > 0) return [];

  const profileDay = (therapist.availability || []).find(
    (d) => (d.day || "").toLowerCase() === day
  );
  if (profileDay?.slots?.length) return profileTypes;
  if (["monday", "tuesday", "wednesday", "thursday", "friday"].includes(day)) {
    return profileTypes;
  }
  return [];
};