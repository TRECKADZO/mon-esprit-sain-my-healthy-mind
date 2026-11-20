import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

/**
 * Patients réellement rattachés au spécialiste connecté :
 * liens patient-thérapeute actifs + patients déjà venus en consultation.
 */
export default function useSpecialistPatients(user) {
  const email = user?.email;
  const isSpecialist = user?.profile_type === "specialist";

  return useQuery({
    queryKey: ["certificatePatients", email],
    queryFn: async () => {
      if (!email) return [];

      const [links, appointments] = await Promise.all([
        base44.entities.PatientTherapistLink.filter({ therapist_email: email }),
        base44.entities.Appointment.filter({ specialist_email: email })
      ]);

      const map = new Map();

      (links || [])
        .filter((l) => !l.status || l.status === "active")
        .forEach((l) => {
          if (l.patient_email) map.set(l.patient_email, l.patient_name || l.patient_email);
        });

      (appointments || []).forEach((a) => {
        if (a.patient_email && !map.has(a.patient_email)) {
          map.set(a.patient_email, a.patient_name || a.patient_email);
        }
      });

      return Array.from(map, ([patientEmail, name]) => ({ email: patientEmail, name }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },
    enabled: !!email && isSpecialist,
    initialData: []
  });
}