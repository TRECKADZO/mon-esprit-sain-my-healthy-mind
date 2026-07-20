import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Grounding54321 from '@/components/panic/Grounding54321';
import BoxBreathing from '@/components/panic/BoxBreathing';
import { Button } from '@/components/ui/button';
import { LifeBuoy, Waves, Eye, Sparkles, Loader2, Check } from 'lucide-react';

const AFFIRMATIONS = [
  'Ce moment va passer. Vous êtes en sécurité.',
  'Respirer lentement aide votre corps à se calmer.',
  'Vous avez déjà traversé cela avant. Vous y arriverez encore.',
  "L'anxiété n'est pas dangereuse. C'est juste une émotion.",
  'Vous êtes ici, maintenant. Le présent est sûr.',
  'Chaque respiration vous ramène au calme.',
];

export default function PanicSOS() {
  const [beforeIntensity, setBeforeIntensity] = useState(5);
  const [afterIntensity, setAfterIntensity] = useState(5);
  const [activeTechnique, setActiveTechnique] = useState(null);
  const [triedTechnique, setTriedTechnique] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [affirmationIndex, setAffirmationIndex] = useState(0);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.entities.PanicSession.create({
        user_email: user?.email || 'anonymous',
        triggered_at: new Date().toISOString(),
        technique_used: activeTechnique || 'multiple',
        intensity_before: beforeIntensity,
        intensity_after: afterIntensity,
        duration_seconds: 0,
        notes: '',
      });
      setCompleted(true);
      queryClient.invalidateQueries(['panicSessions']);
    } finally {
      setSaving(false);
    }
  };

  const techniques = [
    { id: 'grounding', label: 'Ancrage 5-4-3-2-1', desc: 'Reconnectez-vous à vos sens', icon: Eye, color: 'from-blue-500 to-cyan-500' },
    { id: 'breathing', label: 'Respiration carrée', desc: '4-4-4-4 pour ralentir', icon: Waves, color: 'from-teal-500 to-green-500' },
    { id: 'affirmations', label: 'Affirmations', desc: 'Rassurez votre esprit', icon: Sparkles, color: 'from-purple-500 to-pink-500' },
  ];

  const handleTechniqueComplete = () => {
    setActiveTechnique(null);
    setTriedTechnique(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-teal-50 p-4 md:p-6">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center pt-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-teal-500 rounded-3xl shadow-lg mb-3">
            <LifeBuoy className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SOS Panique</h1>
          <p className="text-sm text-gray-500 mt-1">Vous êtes en sécurité. Prenons un moment ensemble.</p>
        </div>

        {completed ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Bravo</h2>
            <p className="text-sm text-gray-500 mt-1">Vous avez traversé ce moment.</p>
            <Button
              onClick={() => {
                setCompleted(false);
                setTriedTechnique(false);
                setBeforeIntensity(5);
                setAfterIntensity(5);
              }}
              className="mt-6 bg-gradient-to-r from-blue-500 to-teal-500"
            >
              Retour
            </Button>
          </div>
        ) : activeTechnique === 'grounding' ? (
          <div className="bg-white rounded-2xl shadow-lg p-5">
            <Grounding54321 onComplete={handleTechniqueComplete} />
          </div>
        ) : activeTechnique === 'breathing' ? (
          <div className="bg-white rounded-2xl shadow-lg p-5">
            <BoxBreathing onComplete={handleTechniqueComplete} />
          </div>
        ) : activeTechnique === 'affirmations' ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <Sparkles className="w-10 h-10 text-purple-500 mx-auto mb-4" />
            <p className="text-lg text-gray-800 font-medium leading-relaxed">{AFFIRMATIONS[affirmationIndex]}</p>
            <button
              onClick={() => setAffirmationIndex((i) => (i + 1) % AFFIRMATIONS.length)}
              className="mt-6 px-6 py-2 rounded-xl bg-purple-100 text-purple-700 font-medium hover:bg-purple-200 transition-colors"
            >
              Suivante
            </button>
            <div className="mt-4">
              <Button onClick={handleTechniqueComplete} variant="outline">
                Terminer
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-sm p-5">
              <p className="text-sm font-medium text-gray-700 mb-3">Comment évaluez-vous votre anxiété ?</p>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={beforeIntensity}
                  onChange={(e) => setBeforeIntensity(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-2xl font-bold text-blue-600 w-8 text-center">{beforeIntensity}</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-gray-500 text-center">Choisissez une technique :</p>
              {techniques.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTechnique(t.id)}
                  className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all text-left"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center shadow-sm flex-shrink-0`}>
                    <t.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{t.label}</p>
                    <p className="text-xs text-gray-500">{t.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {triedTechnique && (
              <div className="bg-white rounded-2xl shadow-sm p-5">
                <p className="text-sm font-medium text-gray-700 mb-3">Et maintenant, comment évaluez-vous votre anxiété ?</p>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={afterIntensity}
                    onChange={(e) => setAfterIntensity(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-2xl font-bold text-teal-600 w-8 text-center">{afterIntensity}</span>
                </div>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full mt-4 bg-gradient-to-r from-blue-500 to-teal-500"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Enregistrer la session
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}