import React from "react";
import { Users, Target, FlaskConical, BookMarked, ShieldAlert, ExternalLink, CalendarClock } from "lucide-react";

const labels = {
  fr: {
    about: "À propos de ce parcours",
    audience: "À qui s'adresse ce parcours",
    objectives: "Objectifs",
    evidence: "Ce que dit la recherche",
    sources: "Sources vérifiables",
    safety: "À savoir",
    cadence: "Rythme conseillé",
    doi: "doi.org",
    consult: "Consulter",
  },
  en: {
    about: "About this pathway",
    audience: "Who this pathway is for",
    objectives: "Objectives",
    evidence: "What the research says",
    sources: "Verifiable sources",
    safety: "Good to know",
    cadence: "Recommended pace",
    doi: "doi.org",
    consult: "Open",
  },
};

const Block = ({ icon: Icon, title, children }) => (
  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
    <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-700">
      <Icon className="h-4 w-4 text-purple-500" />
      {title}
    </h3>
    {children}
  </div>
);

export default function PathwayContentSections({ pathway, language = "fr", compact = false }) {
  if (!pathway) return null;
  const t = labels[language] || labels.fr;
  const isFr = language !== "en";

  const description = isFr ? pathway.description_fr : pathway.description_en;
  const audience = (isFr ? pathway.audience_fr : pathway.audience_en) || [];
  const objectives = (isFr ? pathway.objectives_fr : pathway.objectives_en) || [];
  const evidence = (isFr ? pathway.evidence_fr : pathway.evidence_en) || [];
  const cadence = isFr ? pathway.cadence_fr : pathway.cadence_en;
  const safety = isFr ? pathway.safety_fr : pathway.safety_en;
  const references = pathway.references || [];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-700">
          <BookMarked className="h-4 w-4 text-purple-500" />
          {t.about}
        </h3>
        <p className="text-gray-700 leading-relaxed">{description}</p>
        {cadence && (
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
            <CalendarClock className="h-4 w-4" />
            {cadence}
          </p>
        )}
      </div>

      {!compact && (
        <div className="grid gap-4 md:grid-cols-2">
          {audience.length > 0 && (
            <Block icon={Users} title={t.audience}>
              <ul className="space-y-1.5">
                {audience.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-purple-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {objectives.length > 0 && (
            <Block icon={Target} title={t.objectives}>
              <ul className="space-y-1.5">
                {objectives.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <span className="font-semibold text-purple-500">{i + 1}.</span>
                    {item}
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>
      )}

      {evidence.length > 0 && (
        <Block icon={FlaskConical} title={t.evidence}>
          <ul className="space-y-2">
            {evidence.map((item, i) => (
              <li key={i} className="text-sm text-gray-700 leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </Block>
      )}

      {references.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-700">
            <BookMarked className="h-4 w-4 text-purple-500" />
            {t.sources}
          </h3>
          <ol className="space-y-2.5">
            {references.map((ref, i) => {
              const href = ref.doi ? `https://doi.org/${ref.doi}` : ref.url;
              return (
                <li key={i} className="text-sm text-gray-600 leading-snug">
                  <span className="font-medium text-gray-800">
                    {i + 1}. {ref.authors} ({ref.year}).
                  </span>{" "}
                  {ref.title}. <span className="italic">{ref.source}</span>.
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-1 inline-flex items-center gap-1 font-medium text-purple-600 hover:underline"
                    >
                      {ref.doi ? t.doi : t.consult}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {safety && (
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <ShieldAlert className="h-5 w-5 flex-shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-semibold text-amber-800">{t.safety}</p>
            <p className="text-sm text-amber-800/90 leading-relaxed">{safety}</p>
          </div>
        </div>
      )}
    </div>
  );
}