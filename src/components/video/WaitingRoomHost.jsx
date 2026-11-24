import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Check, User, X } from "lucide-react";

const copy = {
  fr: {
    title: "Salle d'attente",
    empty: "Personne en salle d'attente pour le moment.",
    since: "depuis",
    admit: "Admettre",
    decline: "Refuser",
    minutes: "min"
  },
  en: {
    title: "Waiting room",
    empty: "Nobody in the waiting room yet.",
    since: "for",
    admit: "Admit",
    decline: "Decline",
    minutes: "min"
  }
};

export default function WaitingRoomHost({ channelName, language = "fr", onAdmit }) {
  const t = copy[language] || copy.fr;
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    if (!channelName) return undefined;
    let cancelled = false;

    const load = async () => {
      const page = await base44.entities.VideoWaitingRoom.filter(
        { channel_name: channelName, status: "waiting" },
        { sort: "-joined_at", limit: 5 }
      );
      if (!cancelled) setPatients(Array.isArray(page) ? page : page.items || []);
    };

    load();
    const interval = setInterval(load, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [channelName]);

  const handleAdmit = async (record) => {
    await base44.entities.VideoWaitingRoom.update(record.id, {
      status: "admitted",
      admitted_at: new Date().toISOString()
    });
    setPatients((list) => list.filter((item) => item.id !== record.id));
    onAdmit?.(record);
  };

  const handleDecline = async (record) => {
    await base44.entities.VideoWaitingRoom.update(record.id, { status: "declined" });
    setPatients((list) => list.filter((item) => item.id !== record.id));
  };

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 space-y-2">
      <p className="text-sm font-semibold text-blue-900">{t.title}</p>

      {patients.length === 0 ? (
        <p className="text-sm text-blue-700">{t.empty}</p>
      ) : (
        patients.map((record) => (
          <div
            key={record.id}
            className="flex items-center gap-2 rounded-lg bg-white p-2 border border-blue-100"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {record.patient_name || record.patient_email}
              </p>
              <p className="text-xs text-gray-500">
                {t.since}{" "}
                {record.joined_at
                  ? `${Math.max(
                      1,
                      Math.round((Date.now() - new Date(record.joined_at).getTime()) / 60000)
                    )} ${t.minutes}`
                  : ""}
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => handleAdmit(record)}
              className="h-8 bg-green-600 hover:bg-green-700 text-white flex-shrink-0"
            >
              <Check className="w-3.5 h-3.5 mr-1" />
              {t.admit}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleDecline(record)}
              className="h-8 text-gray-600 flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))
      )}
    </div>
  );
}