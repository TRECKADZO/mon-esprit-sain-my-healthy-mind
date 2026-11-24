import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { MobileSelect } from '@/components/ui/mobile-select';
import { Loader2 } from 'lucide-react';

const ICONS = ['✅', '❤️', '⭐', '🌙', '☀️', '💧', '🏃', '📖', '🧘', '🥗', '💊', '📝'];
const COLORS = [
  { value: 'blue', class: 'bg-blue-500' },
  { value: 'green', class: 'bg-green-500' },
  { value: 'purple', class: 'bg-purple-500' },
  { value: 'orange', class: 'bg-orange-500' },
  { value: 'pink', class: 'bg-pink-500' },
  { value: 'teal', class: 'bg-teal-500' },
];

export default function HabitForm({ user, onSaved }) {
  const [form, setForm] = useState({ name: '', description: '', icon: '✅', color: 'blue', frequency: 'daily', target_per_week: 7 });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await base44.entities.Habit.create({
        user_email: user.email,
        ...form,
        target_per_week: Number(form.target_per_week),
        is_active: true,
        streak_days: 0,
      });
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Nom de l'habitude</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Méditer 10 min" required className="mt-1" />
      </div>
      <div>
        <Label>Description (optionnel)</Label>
        <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Pourquoi cette habitude ?" className="mt-1" />
      </div>
      <div>
        <Label>Icône</Label>
        <div className="flex flex-wrap gap-2 mt-1">
          {ICONS.map((icon) => (
            <button
              key={icon}
              type="button"
              onClick={() => setForm({ ...form, icon })}
              className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                form.icon === icon ? 'bg-blue-100 ring-2 ring-blue-400' : 'bg-gray-100'
              }`}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label>Couleur</Label>
        <div className="flex gap-2 mt-1">
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setForm({ ...form, color: c.value })}
              className={`w-8 h-8 rounded-full ${c.class} transition-all ${
                form.color === c.value ? 'ring-2 ring-offset-2 ring-gray-400' : ''
              }`}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Fréquence</Label>
          <MobileSelect
            value={form.frequency}
            onValueChange={(value) => setForm({ ...form, frequency: value })}
            options={[
              { value: "daily", label: "Quotidienne" },
              { value: "weekly", label: "Hebdomadaire" },
            ]}
            className="mt-1"
          />
        </div>
        <div>
          <Label>Objectif / semaine</Label>
          <Input type="number" min="1" max="7" value={form.target_per_week} onChange={(e) => setForm({ ...form, target_per_week: e.target.value })} className="mt-1" />
        </div>
      </div>
      <Button type="submit" disabled={saving} className="w-full bg-gradient-to-r from-orange-500 to-teal-500">
        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        Créer l'habitude
      </Button>
    </form>
  );
}