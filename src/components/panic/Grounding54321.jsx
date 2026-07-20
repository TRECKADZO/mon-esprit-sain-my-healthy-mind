import { useState } from 'react';

const STEPS = [
  { count: 5, sense: 'choses que vous voyez', icon: '👁️', color: 'from-blue-400 to-blue-500' },
  { count: 4, sense: 'choses que vous pouvez toucher', icon: '✋', color: 'from-teal-400 to-teal-500' },
  { count: 3, sense: 'choses que vous entendez', icon: '👂', color: 'from-purple-400 to-purple-500' },
  { count: 2, sense: 'choses que vous sentez', icon: '👃', color: 'from-orange-400 to-orange-500' },
  { count: 1, sense: 'chose que vous goûtez', icon: '👅', color: 'from-pink-400 to-pink-500' },
];

export default function Grounding54321({ onComplete }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${current.color} flex items-center justify-center shadow-lg`}>
        <span className="text-4xl">{current.icon}</span>
      </div>
      <h3 className="text-2xl font-bold text-gray-800 text-center">
        Nommez {current.count} {current.sense}
      </h3>
      <p className="text-sm text-gray-500 text-center max-w-xs">
        Prenez votre temps. Respirez entre chaque élément.
      </p>
      <div className="flex items-center gap-2">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all ${
              i === step ? 'bg-blue-500 w-8' : i < step ? 'bg-blue-300 w-2' : 'bg-gray-200 w-2'
            }`}
          />
        ))}
      </div>
      <button
        onClick={() => (step < 4 ? setStep(step + 1) : onComplete?.())}
        className="px-8 py-3 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors shadow-md"
      >
        {step < 4 ? 'Continuer' : 'Terminer'}
      </button>
    </div>
  );
}