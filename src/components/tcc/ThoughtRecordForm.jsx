import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { MobileSelect } from '@/components/ui/mobile-select';

const DISTORTIONS = [
  { value: 'none', label: 'Aucune' },
  { value: 'catastrophizing', label: 'Catastrophisation', desc: 'Imaginer le pire' },
  { value: 'all_or_nothing', label: 'Tout ou rien', desc: 'Noir ou blanc' },
  { value: 'overgeneralization', label: 'Surgénéralisation', desc: 'Toujours / Jamais' },
  { value: 'mind_reading', label: 'Lecture de pensée', desc: 'Assumer ce que les autres pensent' },
  { value: 'fortune_telling', label: 'Prédiction', desc: 'Prédire négativement' },
  { value: 'emotional_reasoning', label: 'Raisonnement émotionnel', desc: 'Je le ressens = c\'est vrai' },
  { value: 'should_statements', label: 'Je dois / Il faut', desc: 'Règles rigides' },
  { value: 'labeling', label: 'Étiquetage', desc: 'Se définir par un label' },
  { value: 'personalization', label: 'Personnalisation', desc: 'Se blâmer pour tout' },
  { value: 'other', label: 'Autre' },
];

export default function ThoughtRecordForm({ user, onSaved }) {
  const [form, setForm] = useState({
    situation: '',
    automatic_thought: '',
    emotion: '',
    intensity: 5,
    distortion: 'none',
    evidence_for: '',
    evidence_against: '',
    balanced_thought: '',
    outcome_intensity: 3,
  });
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await base44.entities.ThoughtRecord.create({
        user_email: user.email,
        date: new Date().toISOString(),
        situation: form.situation,
        automatic_thought: form.automatic_thought,
        emotions: [{ emotion: form.emotion, intensity: Number(form.intensity) }],
        cognitive_distortion: form.distortion,
        evidence_for: form.evidence_for,
        evidence_against: form.evidence_against,
        balanced_thought: form.balanced_thought,
        outcome_intensity: Number(form.outcome_intensity),
      });
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <Label>1. Situation — Que s'est-il passé ?</Label>
        <Textarea value={form.situation} onChange={update('situation')} placeholder="Décrivez la situation..." required className="mt-1" />
      </div>
      <div>
        <Label>2. Pensée automatique — Qu'est-ce qui vous traversait l'esprit ?</Label>
        <Textarea value={form.automatic_thought} onChange={update('automatic_thought')} placeholder="Ma pensée automatique..." required className="mt-1" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>3. Émotion principale</Label>
          <Input value={form.emotion} onChange={update('emotion')} placeholder="Ex: anxiété" className="mt-1" />
        </div>
        <div>
          <Label>Intensité (1-10)</Label>
          <Input type="number" min="1" max="10" value={form.intensity} onChange={update('intensity')} className="mt-1" />
        </div>
      </div>
      <div>
        <Label>4. Distorsion cognitive</Label>
        <MobileSelect
          className="mt-1 border-input"
          value={form.distortion}
          onValueChange={(v) => update('distortion')({ target: { value: v } })}
          options={DISTORTIONS.map((d) => ({
            value: d.value,
            label: `${d.label}${d.desc ? ` — ${d.desc}` : ''}`,
          }))}
        />
      </div>
      <div>
        <Label>5. Preuves qui soutiennent la pensée</Label>
        <Textarea value={form.evidence_for} onChange={update('evidence_for')} placeholder="Qu'est-ce qui supporte cette pensée ?" className="mt-1" />
      </div>
      <div>
        <Label>6. Preuves qui contredisent la pensée</Label>
        <Textarea value={form.evidence_against} onChange={update('evidence_against')} placeholder="Qu'est-ce qui contredit cette pensée ?" className="mt-1" />
      </div>
      <div>
        <Label>7. Pensée équilibrée — Une alternative réaliste</Label>
        <Textarea value={form.balanced_thought} onChange={update('balanced_thought')} placeholder="Une pensée plus nuancée et réaliste..." className="mt-1" />
      </div>
      <div>
        <Label>8. Comment évaluez-vous votre émotion maintenant (1-10) ?</Label>
        <Input type="number" min="1" max="10" value={form.outcome_intensity} onChange={update('outcome_intensity')} className="mt-1" />
      </div>
      <Button type="submit" disabled={saving} className="w-full bg-gradient-to-r from-purple-500 to-blue-500">
        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        Enregistrer
      </Button>
    </form>
  );
}