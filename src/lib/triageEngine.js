/**
 * Triage Engine — mappe le type de test + la sévérité vers :
 *   - un niveau de priorité (low / medium / high / urgent)
 *   - des spécialités de thérapeutes recommandées
 *   - des tags d'exercices prioritaires
 *   - des domaines d'articles prioritaires
 *   - une action recommandée (resources / therapy / emergency)
 */

/** Mapping test → domaine clinique principal */
const TEST_DOMAIN_MAP = {
  "PHQ-9":       { domain: "depression",  urgentThreshold: "moderate" },
  "PHQ-2":       { domain: "depression",  urgentThreshold: "moderate" },
  "GAD-7":       { domain: "anxiety",     urgentThreshold: "moderate" },
  "DASS":        { domain: "mixed",       urgentThreshold: "moderate" },
  "PCL-5":       { domain: "trauma",      urgentThreshold: "mild"     },
  "WHO-5":       { domain: "wellbeing",   urgentThreshold: "moderate" },
  "K10":         { domain: "distress",    urgentThreshold: "moderate" },
  "PSS-10":      { domain: "stress",      urgentThreshold: "moderate" },
  "COPSOQ":      { domain: "work_stress", urgentThreshold: "moderate" },
  "JCQ":         { domain: "work_stress", urgentThreshold: "moderate" },
  "UWES-9":      { domain: "burnout",     urgentThreshold: "moderate" },
  "ERI":         { domain: "work_stress", urgentThreshold: "moderate" },
  "JAWS":        { domain: "burnout",     urgentThreshold: "moderate" },
  "MAYO-WBI":    { domain: "burnout",     urgentThreshold: "moderate" },
  "NIOSH":       { domain: "work_stress", urgentThreshold: "moderate" },
  "SATIN":       { domain: "work_stress", urgentThreshold: "moderate" },
  "COPSOQ-FULL": { domain: "work_stress", urgentThreshold: "moderate" },
  "CDC-WORKSITE":{ domain: "wellbeing",   urgentThreshold: "severe"   },
  "WEMWBS":      { domain: "wellbeing",   urgentThreshold: "moderate" },
  "DIENER":      { domain: "wellbeing",   urgentThreshold: "severe"   },
  "AUDIT":       { domain: "substance",   urgentThreshold: "mild"     },
};

const SEVERITY_ORDER = ["minimal", "mild", "moderate", "moderately_severe", "severe"];

function severityIndex(s) {
  return SEVERITY_ORDER.indexOf(s);
}

/** Détermine le niveau de priorité global */
export function getPriorityLevel(testType, severity) {
  const info = TEST_DOMAIN_MAP[testType] || { domain: "wellbeing", urgentThreshold: "moderate" };
  const thresholdIdx = severityIndex(info.urgentThreshold);
  const severityIdx  = severityIndex(severity);

  if (severity === "severe" || severity === "moderately_severe") return "urgent";
  if (severityIdx >= thresholdIdx) return "high";
  if (severity === "mild") return "medium";
  return "low";
}

/** Spécialités de thérapeutes recommandées selon domaine + sévérité */
export function getRecommendedSpecialties(testType, severity) {
  const info = TEST_DOMAIN_MAP[testType] || { domain: "wellbeing" };

  const specialtyMap = {
    depression:   ["Dépression", "TCC", "Psychothérapie", "Psychiatrie"],
    anxiety:      ["Anxiété", "TCC", "Phobies", "Troubles anxieux"],
    mixed:        ["Dépression", "Anxiété", "TCC", "Psychiatrie"],
    trauma:       ["Trauma", "EMDR", "TSPT", "Psychiatrie"],
    wellbeing:    ["Bien-être", "Coaching", "Psychologie positive"],
    distress:     ["Stress", "TCC", "Burn-out", "Psychothérapie"],
    stress:       ["Stress", "Mindfulness", "TCC"],
    work_stress:  ["Burn-out", "Stress au travail", "Coaching", "Psychologie du travail"],
    burnout:      ["Burn-out", "Stress au travail", "Coaching", "Psychologie du travail"],
    substance:    ["Addiction", "Alcoologie", "Psychiatrie"],
  };

  return specialtyMap[info.domain] || ["Psychothérapie"];
}

/** Textes de l'appel à l'action de redirection (FR + EN) */
export const TRIAGE_REDIRECT_LABELS = {
  urgent: {
    fr: {
      title: "Consultation recommandée",
      message: "Votre score indique un niveau qui bénéficierait d'un accompagnement professionnel. Nous avons présélectionné des thérapeutes adaptés à votre situation.",
      cta: "Voir les thérapeutes recommandés",
      badge: "Recommandé"
    },
    en: {
      title: "Professional Support Recommended",
      message: "Your score suggests a level that would benefit from professional support. We've pre-selected therapists suited to your situation.",
      cta: "View recommended therapists",
      badge: "Recommended"
    }
  },
  high: {
    fr: {
      title: "Un professionnel peut vous aider",
      message: "Parler à un thérapeute spécialisé peut être très bénéfique. Voici des professionnels dont les spécialités correspondent à votre évaluation.",
      cta: "Consulter un thérapeute",
      badge: "Suggéré"
    },
    en: {
      title: "A Professional Can Help",
      message: "Talking to a specialist can be very beneficial. Here are professionals whose specialties match your assessment.",
      cta: "Consult a therapist",
      badge: "Suggested"
    }
  },
  medium: {
    fr: {
      title: "Ressources & accompagnement",
      message: "Des exercices et articles personnalisés vous attendent. Si vous souhaitez aller plus loin, des thérapeutes sont disponibles.",
      cta: "Explorer les thérapeutes",
      badge: "Optionnel"
    },
    en: {
      title: "Resources & Support",
      message: "Personalised exercises and articles are waiting for you. If you'd like to go further, therapists are available.",
      cta: "Explore therapists",
      badge: "Optional"
    }
  },
  low: null // Pas de redirection pour niveau minimal
};

/**
 * Construit l'URL vers la page Therapy avec les filtres pré-remplis.
 * Les spécialités sont passées en query string pour que Therapy.jsx puisse les lire.
 */
export function buildTherapyUrl(testType, severity) {
  const specialties = getRecommendedSpecialties(testType, severity);
  const params = new URLSearchParams({
    from_assessment: "1",
    specialty: specialties[0] || "",
    domain: TEST_DOMAIN_MAP[testType]?.domain || "wellbeing",
    severity
  });
  return `/Therapy?${params.toString()}`;
}