import { Flame, Check } from 'lucide-react';

const COLOR_MAP = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  purple: 'bg-purple-500',
  orange: 'bg-orange-500',
  pink: 'bg-pink-500',
  teal: 'bg-teal-500',
};

export default function HabitCard({ habit, checkedToday, weekStatus, onToggle, onDelete }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl ${COLOR_MAP[habit.color] || 'bg-blue-500'} flex items-center justify-center text-xl shadow-sm`}>
            {habit.icon}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{habit.name}</p>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              {habit.streak_days > 0 && (
                <span className="flex items-center gap-0.5 text-orange-500 font-medium">
                  <Flame className="w-3 h-3" /> {habit.streak_days}j
                </span>
              )}
              <span>{weekStatus?.filter(Boolean).length || 0}/{habit.target_per_week} cette semaine</span>
            </div>
          </div>
        </div>
        <button
          onClick={onToggle}
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
            checkedToday
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-400 hover:bg-gray-200 border-2 border-dashed border-gray-300'
          }`}
        >
          <Check className="w-6 h-6" />
        </button>
      </div>
      <div className="flex gap-1.5 mt-3">
        {weekStatus?.map((checked, i) => (
          <div
            key={i}
            className={`flex-1 h-2 rounded-full ${checked ? COLOR_MAP[habit.color] || 'bg-blue-500' : 'bg-gray-200'}`}
          />
        ))}
      </div>
      {onDelete && (
        <button onClick={onDelete} className="text-xs text-red-400 hover:text-red-600 mt-2">
          Supprimer
        </button>
      )}
    </div>
  );
}