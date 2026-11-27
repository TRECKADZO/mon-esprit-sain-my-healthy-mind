import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Check, PencilLine, ClipboardList } from "lucide-react";

export const CHECKLIST_ITEMS = [
  {
    id: "questions",
    fr: "J'ai noté mes questions principales",
    en: "I wrote down my main questions"
  },
  {
    id: "info",
    fr: "J'ai réuni les informations utiles (traitements, antécédents)",
    en: "I gathered useful information (treatments, history)"
  },
  {
    id: "duration",
    fr: "Je sais combien de temps dure la séance",
    en: "I know how long the session lasts"
  },
  {
    id: "travel",
    fr: "J'ai prévu comment m'y rendre ou me connecter",
    en: "I planned how to get there or connect"
  },
  {
    id: "after",
    fr: "J'ai gardé un peu de temps après la séance",
    en: "I kept a little time after the session"
  },
  {
    id: "pace",
    fr: "Je me rappelle : je peux parler à mon rythme",
    en: "I remember: I can speak at my own pace"
  }
];

const T = {
  fr: {
    prepTitle: "B. Comment me préparer",
    prepIntro: "Quatre questions pour arriver avec l'essentiel en tête. Écrivez quelques mots suffisent, ce n'est pas un examen.",
    fields: [
      { key: "motivation", label: "Qu'est-ce qui m'a poussé à consulter maintenant ?", placeholder: "Ex. : je dors mal depuis un mois, je n'arrive plus à me concentrer au travail…" },
      { key: "main_problems", label: "Quels sont les principaux problèmes que je rencontre ?", placeholder: "Ex. : inquiétudes constantes, crises le matin, disputes à la maison…" },
      { key: "duration", label: "Depuis quand cela dure-t-il ?", placeholder: "Ex. : depuis environ 3 mois, plus fort depuis deux semaines…" },
      { key: "desired_change", label: "Qu'est-ce que j'aimerais comme changement ?", placeholder: "Ex. : dormir mieux, sortir sans avoir peur, reprendre le travail…" }
    ],
    toolsTitle: "E. Mes outils pratiques",
    checklistTitle: "Checklist « Je suis prêt(e) »",
    questionsLabel: "Mes questions pour la séance",
    questionsPlaceholder: "Ex. : combien de séances faudra-t-il ? Que faire si je n'arrive pas à parler ? Proposez-vous des séances vidéo ?",
    afterLabel: "Ce que j'ai retenu après la séance",
    afterPlaceholder: "Ce que le professionnel m'a expliqué, ce que je dois faire d'ici la prochaine fois, comment je me sens en sortant…",
    keep: "Vos notes sont enregistrées dans votre espace personnel. Vous pouvez les relire avant chaque rendez-vous."
  },
  en: {
    prepTitle: "B. How to prepare",
    prepIntro: "Four questions to arrive with the essentials in mind. A few words are enough, this is not a test.",
    fields: [
      { key: "motivation", label: "What made me seek help now?", placeholder: "E.g. I have slept badly for a month, I can't focus at work…" },
      { key: "main_problems", label: "What are the main problems I am facing?", placeholder: "E.g. constant worry, difficult mornings, arguments at home…" },
      { key: "duration", label: "How long has this been going on?", placeholder: "E.g. about 3 months, worse for two weeks…" },
      { key: "desired_change", label: "What change would I like to see?", placeholder: "E.g. sleep better, go out without fear, get back to work…" }
    ],
    toolsTitle: "E. My practical tools",
    checklistTitle: "« I am ready » checklist",
    questionsLabel: "My questions for the session",
    questionsPlaceholder: "E.g. how many sessions will I need? What if I can't talk? Do you offer video sessions?",
    afterLabel: "What I took away from the session",
    afterPlaceholder: "What the professional explained, what I should do before next time, how I feel leaving…",
    keep: "Your notes are saved in your personal space. You can read them again before each appointment."
  }
};

export default function ConsultationNotesForm({ language, form, setField, checklist = [], toggleCheck }) {
  const t = T[language] || T.fr;

  return (
    <div className="space-y-4">
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <PencilLine className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-gray-900">{t.prepTitle}</h2>
          </div>
          <p className="text-xs leading-relaxed text-gray-500">{t.prepIntro}</p>

          {t.fields.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <Label htmlFor={`prep-${field.key}`} className="text-sm font-medium text-gray-800">
                {field.label}
              </Label>
              <Textarea
                id={`prep-${field.key}`}
                value={form[field.key] || ""}
                onChange={(e) => setField(field.key, e.target.value)}
                placeholder={field.placeholder}
                rows={3}
                className="min-h-[88px] resize-y bg-white text-[15px] leading-relaxed"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ClipboardList className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-gray-900">{t.toolsTitle}</h2>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-800">{t.checklistTitle}</p>
            {CHECKLIST_ITEMS.map((item) => {
              const checked = checklist.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  aria-pressed={checked}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    checked ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-white"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-300 bg-white"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className="text-sm leading-relaxed text-gray-700">{item[language] || item.fr}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prep-questions" className="text-sm font-medium text-gray-800">
              {t.questionsLabel}
            </Label>
            <Textarea
              id="prep-questions"
              value={form.questions_to_ask || ""}
              onChange={(e) => setField("questions_to_ask", e.target.value)}
              placeholder={t.questionsPlaceholder}
              rows={4}
              className="min-h-[110px] resize-y bg-white text-[15px] leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prep-after" className="text-sm font-medium text-gray-800">
              {t.afterLabel}
            </Label>
            <Textarea
              id="prep-after"
              value={form.after_notes || ""}
              onChange={(e) => setField("after_notes", e.target.value)}
              placeholder={t.afterPlaceholder}
              rows={4}
              className="min-h-[110px] resize-y bg-white text-[15px] leading-relaxed"
            />
          </div>

          <p className="text-xs leading-relaxed text-gray-500">{t.keep}</p>
        </CardContent>
      </Card>
    </div>
  );
}