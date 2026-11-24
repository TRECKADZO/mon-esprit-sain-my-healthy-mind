import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Clock, Loader2, PhoneOff, User } from "lucide-react";

const copy = {
  fr: {
    title: "Salle d'attente",
    subtitle: "Vous êtes dans la salle d'attente. Le thérapeute va vous recevoir, restez sur cette page.",
    waitingFor: "En attente de",
    elapsed: "Temps d'attente",
    leave: "Quitter la salle d'attente",
    declined: "Le thérapeute ne peut pas vous recevoir pour le moment.",
    declinedHint: "Vous pouvez le contacter par message ou réessayer plus tard.",
    close: "Fermer"
  },
  en: {
    title: "Waiting room",
    subtitle: "You are in the waiting room. The therapist will let you in shortly, please stay on this page.",
    waitingFor: "Waiting for",
    elapsed: "Waiting time",
    leave: "Leave waiting room",
    declined: "The therapist cannot see you right now.",
    declinedHint: "You can message them or try again later.",
    close: "Close"
  }
};

export default function VideoWaitingRoom({
  channelName,
  patientName,
  patientEmail,
  specialistEmail,
  appointmentId,
  language = "fr",
  onAdmitted,
  onCancel
}) {
  const t = copy[language] || copy.fr;
  const [recordId, setRecordId] = useState(null);
  const [declined, setDeclined] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const admittedRef = useRef(false);
  const onAdmittedRef = useRef(onAdmitted);
  onAdmittedRef.current = onAdmitted;

  // Entrée en salle d'attente
  useEffect(() => {
    let cancelled = false;
    base44.entities.VideoWaitingRoom
      .create({
        channel_name: channelName,
        patient_email: patientEmail,
        patient_name: patientName,
        specialist_email: specialistEmail,
        appointment_id: appointmentId || "",
        status: "waiting",
        joined_at: new Date().toISOString()
      })
      .then((record) => {
        if (!cancelled) setRecordId(record.id);
      });
    return () => {
      cancelled = true;
    };
  }, [channelName, patientEmail, specialistEmail, appointmentId, patientName]);

  // Sortie de la salle si le patient ferme sans avoir été admis
  useEffect(() => {
    if (!recordId) return undefined;
    return () => {
      if (!admittedRef.current) {
        base44.entities.VideoWaitingRoom.update(recordId, { status: "left" }).catch(() => {});
      }
    };
  }, [recordId]);

  // Le thérapeute admet (ou refuse) le patient
  useEffect(() => {
    if (!recordId || declined) return undefined;
    const interval = setInterval(async () => {
      const record = await base44.entities.VideoWaitingRoom.get(recordId);
      if (record?.status === "admitted") {
        admittedRef.current = true;
        onAdmittedRef.current?.();
      } else if (record?.status === "declined") {
        setDeclined(true);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [recordId, declined]);

  useEffect(() => {
    if (declined) return undefined;
    const interval = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(interval);
  }, [declined]);

  const formatElapsed = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleLeave = async () => {
    if (recordId) {
      await base44.entities.VideoWaitingRoom.update(recordId, { status: "left" });
    }
    onCancel?.();
  };

  if (declined) {
    return (
      <div className="fixed inset-0 z-[60] bg-gray-900 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
            <PhoneOff className="w-8 h-8 text-red-400" />
          </div>
          <p className="text-white font-semibold mb-2">{t.declined}</p>
          <p className="text-gray-400 text-sm mb-5">{t.declinedHint}</p>
          <Button onClick={() => onCancel?.()}>{t.close}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] bg-gray-900 flex flex-col items-center justify-center px-6 text-center">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4">
        <User className="w-10 h-10 text-white" />
      </div>
      <p className="text-white font-semibold text-lg">{patientName}</p>
      <p className="text-gray-400 text-sm mt-1 mb-6">
        {t.waitingFor} {t.title.toLowerCase()}
      </p>

      <Loader2 className="w-8 h-8 text-blue-400 animate-spin mb-4" />
      <p className="text-white font-medium mb-1">{t.title}</p>
      <p className="text-gray-400 text-sm max-w-xs mb-5">{t.subtitle}</p>

      <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full mb-6">
        <Clock className="w-4 h-4 text-white/70" />
        <span className="text-white/90 text-sm font-mono">
          {t.elapsed} · {formatElapsed(elapsed)}
        </span>
      </div>

      <Button
        variant="outline"
        onClick={handleLeave}
        className="bg-transparent border-gray-600 text-white hover:bg-gray-800"
      >
        <PhoneOff className="w-4 h-4 mr-2" />
        {t.leave}
      </Button>
    </div>
  );
}