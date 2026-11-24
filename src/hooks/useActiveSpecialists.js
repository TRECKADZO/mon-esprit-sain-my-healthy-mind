import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// Champs jamais affichés publiquement (documents privés du spécialiste)
const PRIVATE_FIELDS = ["license_number", "diploma_url", "license_url"];

const toPublicProfile = (therapist) => {
  const clean = { ...therapist };
  PRIVATE_FIELDS.forEach((field) => { delete clean[field]; });
  return clean;
};

/**
 * Annuaire des spécialistes.
 * La fonction serveur reste la source principale (elle écarte les profils sans
 * compte), mais elle exige une session : pour un visiteur non connecté, on lit
 * directement les profils publics afin que la page ne soit jamais vide.
 */
const loadSpecialists = async () => {
  try {
    const response = await base44.functions.invoke("getActiveSpecialists", {});
    const items = response?.data?.items;
    if (Array.isArray(items) && items.length > 0) return items;
  } catch (error) {
    console.warn("getActiveSpecialists indisponible, lecture directe de l'annuaire", error);
  }
  const therapists = await base44.entities.Therapist.list("-created_date", 100);
  return therapists.map(toPublicProfile);
};

export default function useActiveSpecialists() {
  return useQuery({ queryKey: ["activeSpecialists"], queryFn: loadSpecialists });
}