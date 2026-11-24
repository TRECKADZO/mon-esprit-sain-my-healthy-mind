import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import SmartBookingSystem from "@/components/appointments/SmartBookingSystem";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

export default function BookAppointment() {
  const [language, setLanguage] = useState("fr");
  const [preSelectedSpecialist, setPreSelectedSpecialist] = useState(null);
  const navigate = useNavigate();

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  // Même source que l'annuaire, pour retrouver le spécialiste présélectionné.
  // Pas de initialData : sinon la liste est jugée « fraîche » et n'est jamais chargée
  // (le cache mémoire est perdu au rechargement de la page de réservation).
  const { data: therapists = [], isLoading: isLoadingTherapists } = useQuery({
    queryKey: ['activeSpecialists'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getActiveSpecialists', {});
      return response.data?.items || [];
    },
  });

  useEffect(() => {
    if (settings?.[0]?.language) {
      setLanguage(settings[0].language);
    }

    const params = new URLSearchParams(window.location.search);
    const therapistId = params.get('therapist');
    
    if (therapistId && therapists.length > 0) {
      const therapist = therapists.find(t => t.id === therapistId);
      if (therapist) {
        setPreSelectedSpecialist(therapist);
      }
    }
  }, [settings, therapists]);

  const handleClose = () => {
    navigate(-1);
  };

  // Le spécialiste vient de l'annuaire : on attend de le retrouver avant
  // d'ouvrir le formulaire, pour ne pas afficher « choisissez un spécialiste ».
  const therapistId = new URLSearchParams(window.location.search).get("therapist");
  if (therapistId && isLoadingTherapists) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <SmartBookingSystem
      open={true}
      onClose={handleClose}
      language={language}
      preSelectedSpecialist={preSelectedSpecialist}
    />
  );
}