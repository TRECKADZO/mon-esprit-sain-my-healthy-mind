import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Compass, ClipboardList, ChevronRight } from "lucide-react";

const T = {
  fr: {
    anxiety: "Mieux gérer mon anxiété",
    anxietyHint: "7 jours guidés",
    anxietyProgress: (day) => `Jour ${day} sur 7`,
    anxietyDone: "Parcours terminé",
    prep: "Préparer ma 1re séance",
    prepHint: "Notes et questions",
    prepSaved: "Vos notes sont gardées"
  },
  en: {
    anxiety: "Managing my anxiety better",
    anxietyHint: "7 guided days",
    anxietyProgress: (day) => `Day ${day} of 7`,
    anxietyDone: "Journey completed",
    prep: "Prepare my first session",
    prepHint: "Notes and questions",
    prepSaved: "Your notes are kept"
  }
};

export default function JourneyShortcuts({ user, language }) {
  const t = T[language] || T.fr;

  const { data: enrollment } = useQuery({
    queryKey: ["anxietyEnrollment", user?.email],
    queryFn: async () => {
      const rows = await base44.entities.UserProgramEnrollment.filter({
        user_email: user.email,
        program_key: "anxiety_7days"
      });
      return rows[0] || null;
    },
    enabled: !!user?.email
  });

  if (user?.profile_type === "specialist") return null;

  const anxietyHint = enrollment
    ? enrollment.status === "completed"
      ? t.anxietyDone
      : t.anxietyProgress(Math.min(enrollment.current_session || 1, 7))
    : t.anxietyHint;

  const cards = [
    {
      to: createPageUrl("Anxiety7Days"),
      icon: Compass,
      title: t.anxiety,
      hint: anxietyHint,
      tint: "bg-amber-50 text-amber-700"
    },
    {
      to: createPageUrl("FirstConsultation"),
      icon: ClipboardList,
      title: t.prep,
      hint: t.prepSaved,
      tint: "bg-indigo-50 text-indigo-700"
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {cards.map((card) => (
        <Link
          key={card.to}
          to={card.to}
          className="flex min-h-[84px] items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm transition-colors hover:border-gray-300 active:scale-[.99]"
        >
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.tint}`}>
            <card.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-tight text-gray-900">{card.title}</span>
            <span className="mt-0.5 block text-xs text-gray-500">{card.hint}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}