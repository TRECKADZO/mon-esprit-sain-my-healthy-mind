import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { MAGNIFIER_STEPS } from "@/lib/cbtContent";
import MagnifierField from "@/components/cbt/MagnifierField";
import MagnifierResult from "@/components/cbt/MagnifierResult";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";

const EMPTY = {
  situation: "",
  thought: "",
  emotion: "",
  intensity: 5,
  distortion: "none",
  evidence_against: "",
  alternative: "",
  after: 5,
};

export default function ThoughtMagnifier({ user }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);

  const step = MAGNIFIER_STEPS[stepIndex];
  const isLast = stepIndex === MAGNIFIER_STEPS.length - 1;

  const canContinue = () => {
    if (step.id === "situation") return form.situation.trim().length > 0;
    if (step.id === "thought") return form.thought.trim().length > 0;
    if (step.id === "emotion") return form.emotion.trim().length > 0;
    if (step.id === "alternative") return form.alternative.trim().length > 0;
    return true;
  };

  const save = async () => {
    setSaving(true);
    try {
      await base44.entities.ThoughtRecord.create({
        user_email: user.email,
        date: new Date().toISOString(),
        situation: form.situation,
        automatic_thought: form.thought,
        emotions: [{ emotion: form.emotion, intensity: Number(form.intensity) }],
        cognitive_distortion: form.distortion,
        evidence_against: form.evidence_against,
        balanced_thought: form.alternative,
        outcome_intensity: Number(form.after),
      });
      setSaved({ ...form });
    } finally {
      setSaving(false);
    }
  };

  const restart = () => {
    setSaved(null);
    setForm(EMPTY);
    setStepIndex(0);
  };

  if (saved) return <MagnifierResult result={saved} onRestart={restart} />;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50">
          <Search className="h-5 w-5 text-purple-600" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-purple-600">
            Étape {stepIndex + 1} sur {MAGNIFIER_STEPS.length}
          </p>
          <p className="text-sm font-semibold text-gray-900">{step.title}</p>
        </div>
      </div>

      <div className="mb-4 flex gap-1">
        {MAGNIFIER_STEPS.map((s, i) => (
          <span
            key={s.id}
            className={`h-1.5 flex-1 rounded-full ${i <= stepIndex ? "bg-purple-500" : "bg-gray-200"}`}
          />
        ))}
      </div>

      <h2 className="text-lg font-bold leading-snug text-gray-900">{step.question}</h2>
      {step.hint && <p className="mt-1 text-sm text-gray-500">{step.hint}</p>}

      <div className="mt-3">
        <MagnifierField step={step} form={form} setForm={setForm} />
      </div>

      <div className="mt-5 flex items-center gap-2">
        {stepIndex > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setStepIndex(stepIndex - 1)}
            className="h-12 shrink-0"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Retour
          </Button>
        )}
        <Button
          type="button"
          disabled={!canContinue() || saving}
          onClick={() => (isLast ? save() : setStepIndex(stepIndex + 1))}
          className="h-12 flex-1 bg-gradient-to-r from-purple-500 to-blue-500"
        >
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLast ? "Enregistrer" : "Continuer"}
          {!isLast && <ChevronRight className="ml-1 h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}