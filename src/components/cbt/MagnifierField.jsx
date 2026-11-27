import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { MAGNIFIER_DISTORTIONS } from "@/lib/cbtContent";

export default function MagnifierField({ step, form, setForm }) {
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  if (step.type === "textarea") {
    return (
      <Textarea
        value={form[step.id] || ""}
        onChange={(e) => set(step.id, e.target.value)}
        placeholder={step.placeholder}
        rows={4}
        className="mt-1 text-base"
      />
    );
  }

  if (step.type === "emotion") {
    return (
      <div className="mt-1 space-y-4">
        <Input
          value={form.emotion}
          onChange={(e) => set("emotion", e.target.value)}
          placeholder="Ex : inquiétude, honte, colère…"
          className="h-12 text-base"
        />
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-gray-600">Intensité</span>
            <span className="font-semibold text-gray-900">{form.intensity}/10</span>
          </div>
          <Slider
            value={[form.intensity]}
            min={1}
            max={10}
            step={1}
            onValueChange={([v]) => set("intensity", v)}
          />
        </div>
      </div>
    );
  }

  if (step.type === "distortion") {
    return (
      <div className="mt-1 flex flex-wrap gap-2">
        {MAGNIFIER_DISTORTIONS.map((d) => {
          const active = form.distortion === d.value;
          return (
            <button
              key={d.value}
              type="button"
              onClick={() => set("distortion", d.value)}
              className={`rounded-full border px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "border-purple-500 bg-purple-50 text-purple-700"
                  : "border-gray-200 bg-white text-gray-700"
              }`}
            >
              {d.label}
            </button>
          );
        })}
      </div>
    );
  }

  if (step.type === "alternative") {
    return (
      <div className="mt-1 space-y-3">
        <Textarea
          value={form.alternative}
          onChange={(e) => set("alternative", e.target.value)}
          rows={4}
          placeholder="Ex : Il veut peut-être me parler d'un nouveau dossier. Je n'ai aucun signe de problème."
          className="text-base"
        />
        <div>
          <p className="text-sm text-gray-500">Un fait qui contredit cette pensée (facultatif)</p>
          <Input
            value={form.evidence_against}
            onChange={(e) => set("evidence_against", e.target.value)}
            placeholder="Ex : Je n'ai jamais reçu de reproche sur mon travail."
            className="mt-1 h-12 text-base"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-gray-600">Intensité maintenant</span>
        <span className="font-semibold text-gray-900">{form.after}/10</span>
      </div>
      <Slider
        value={[form.after]}
        min={1}
        max={10}
        step={1}
        onValueChange={([v]) => set("after", v)}
      />
    </div>
  );
}