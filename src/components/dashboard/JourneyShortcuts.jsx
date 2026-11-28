import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Compass, ClipboardList, Brain, ChevronRight, Sparkles } from "lucide-react";

const T = {
  fr: {
    anxiety: "Mieux gérer mon anxiété",
    anxietyHint: "7 jours guidés",
    anxietyProgress: (day) => `Jour ${day} sur 7`,
    anxietyDone: "Parcours terminé",
    cbt: "Transformer mes pensées négatives",
    cbtHint: "7 jours guidés",
    cbtProgress: (day) => `Jour ${day} sur 7`,
    cbtDone: "Parcours terminé",
    act: "Avancer avec ce que je ressens",
    actHint: "7 jours guidés",
    actProgress: (day) => `Jour ${day} sur 7`,
    actDone: "Parcours terminé",
    prep: "Préparer ma 1re séance",
    prepHint: "Notes et questions",
    prepSaved: "Vos notes sont gardées"
  },
  en: {
    anxiety: "Managing my anxiety better",
    anxietyHint: "7 guided days",
    anxietyProgress: (day) => `Day ${day} of 7`,
    anxietyDone: "Journey completed",
    cbt: "Reshaping my negative thoughts",
    cbtHint: "7 guided days",
    cbtProgress: (day) => `Day ${day} of 7`,
    cbtDone: "Journey completed",
    act: "Moving forward with what I feel",
    actHint: "7 guided days",
    actProgress: (day) => `Day ${day} of 7`,
    actDone: "Journey completed",
    prep: "Prepare my first session",
    prepHint: "Notes and questions",
    prepSaved: "Your notes are kept"
  }
};

const useJourneyEnrollment = (user, programKey) =>
  useQuery({
    queryKey: ["journeyEnrollment", programKey, user?.email],
    queryFn: async () => {
      const rows = await base44.entities.UserProgramEnrollment.filter({
        user_email: user.email,
        program_key: programKey
      });
      return rows[0] || null;
    },
    enabled: !!user?.email
  });

export default function JourneyShortcuts({ user, language }) {
  const t = T[language] || T.fr;
  const { data: enrollment } = useJourneyEnrollment(user, "anxiety_7days");
  const { data: cbtEnrollment } = useJourneyEnrollment(user, "cbt_7days");
  const { data: actEnrollment } = useJourneyEnrollment(user, "act_7days");

  if (user?.profile_type === "specialist") return null;

  const hintFor = (item, hint, progress, done) => {
    if (!item) return hint;
    if (item.status === "completed") return done;
    return progress(Math.min(item.current_session || 1, 7));
  };

  const cards = [
    {
      to: createPageUrl("Anxiety7Days"),
      icon: Compass,
      title: t.anxiety,
      hint: hintFor(enrollment, t.anxietyHint, t.anxietyProgress, t.anxietyDone),
      tint: "bg-amber-50 text-amber-700"
    },
    {
      to: createPageUrl("PenseesNegatives7Days"),
      icon: Brain,
      title: t.cbt,
      hint: hintFor(cbtEnrollment, t.cbtHint, t.cbtProgress, t.cbtDone),
      tint: "bg-violet-50 text-violet-700"
    },
    {
      to: createPageUrl("Act7Days"),
      icon: Sparkles,
      title: t.act,
      hint: hintFor(actEnrollment, t.actHint, t.actProgress, t.actDone),
      tint: "bg-emerald-50 text-emerald-700"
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