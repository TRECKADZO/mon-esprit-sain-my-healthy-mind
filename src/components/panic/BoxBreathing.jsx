import { useState, useEffect } from 'react';

const PHASES = [
  { label: 'Inspirer', scale: 1.5 },
  { label: 'Retenir', scale: 1.5 },
  { label: 'Expirer', scale: 1 },
  { label: 'Retenir', scale: 1 },
];

export default function BoxBreathing({ onComplete }) {
  const [phase, setPhase] = useState(0);
  const [count, setCount] = useState(4);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          const nextPhase = (phase + 1) % 4;
          setPhase(nextPhase);
          if (nextPhase === 0) setCycles((cy) => cy + 1);
          return 4;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div
        className="w-40 h-40 rounded-full bg-gradient-to-br from-blue-400 to-teal-400 flex items-center justify-center shadow-xl"
        style={{ transform: `scale(${PHASES[phase].scale})`, transition: 'transform 4s ease-in-out' }}
      >
        <span className="text-white text-5xl font-bold">{count}</span>
      </div>
      <p className="text-xl font-semibold text-gray-700">{PHASES[phase].label}</p>
      <p className="text-sm text-gray-400">
        {cycles} cycle{cycles !== 1 ? 's' : ''} complété{cycles !== 1 ? 's' : ''}
      </p>
      <button
        onClick={onComplete}
        className="px-6 py-2 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors"
      >
        Terminer
      </button>
    </div>
  );
}