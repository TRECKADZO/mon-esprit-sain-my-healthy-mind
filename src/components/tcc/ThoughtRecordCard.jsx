import { Badge } from '@/components/ui/badge';

const DISTORTION_LABELS = {
  none: 'Aucune',
  catastrophizing: 'Catastrophisation',
  all_or_nothing: 'Tout ou rien',
  overgeneralization: 'Surgénéralisation',
  mind_reading: 'Lecture de pensée',
  fortune_telling: 'Prédiction',
  emotional_reasoning: 'Raisonnement émotionnel',
  should_statements: 'Je dois / Il faut',
  labeling: 'Étiquetage',
  personalization: 'Personnalisation',
  other: 'Autre',
};

export default function ThoughtRecordCard({ record, onDelete }) {
  const emotion = record.emotions?.[0];
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-400">{new Date(record.date).toLocaleString('fr-FR')}</span>
        {record.cognitive_distortion && record.cognitive_distortion !== 'none' && (
          <Badge className="bg-purple-100 text-purple-700 text-xs">
            {DISTORTION_LABELS[record.cognitive_distortion] || record.cognitive_distortion}
          </Badge>
        )}
      </div>
      <p className="text-sm font-medium text-gray-900 mb-1">📍 {record.situation}</p>
      <p className="text-sm text-gray-600 mb-2">💭 {record.automatic_thought}</p>
      {emotion && (
        <p className="text-xs text-gray-500 mb-2">
          Émotion: {emotion.emotion} ({emotion.intensity}/10) → {record.outcome_intensity}/10
        </p>
      )}
      {record.balanced_thought && (
        <p className="text-sm text-teal-700 bg-teal-50 rounded-lg px-3 py-2">
          ✨ {record.balanced_thought}
        </p>
      )}
      {onDelete && (
        <button onClick={() => onDelete(record)} className="text-xs text-red-400 hover:text-red-600 mt-2">
          Supprimer
        </button>
      )}
    </div>
  );
}