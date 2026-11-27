// Liste de référence des spécialités proposées aux professionnels.
// La valeur enregistrée dans Therapist.specialties est le libellé français :
// les filtres de recherche du répertoire s'appuient donc sur ces mêmes valeurs.
export const SPECIALTY_GROUPS = [
  {
    fr: "Troubles et difficultés",
    en: "Conditions and difficulties",
    items: [
      { value: "Anxiété", fr: "Anxiété", en: "Anxiety" },
      { value: "Troubles anxieux", fr: "Troubles anxieux", en: "Anxiety disorders" },
      { value: "Dépression", fr: "Dépression", en: "Depression" },
      { value: "Stress", fr: "Stress", en: "Stress" },
      { value: "Burn-out", fr: "Burn-out", en: "Burnout" },
      { value: "Stress au travail", fr: "Stress au travail", en: "Work stress" },
      { value: "Trauma", fr: "Trauma", en: "Trauma" },
      { value: "TSPT", fr: "Stress post-traumatique (TSPT)", en: "Post-traumatic stress (PTSD)" },
      { value: "Phobies", fr: "Phobies", en: "Phobias" },
      { value: "TOC", fr: "Troubles obsessionnels compulsifs", en: "Obsessive-compulsive disorder" },
      { value: "Addiction", fr: "Addictions", en: "Addictions" },
      { value: "Alcoologie", fr: "Alcoologie", en: "Alcohol dependence" },
      { value: "Troubles du sommeil", fr: "Troubles du sommeil", en: "Sleep disorders" },
      { value: "Troubles alimentaires", fr: "Troubles alimentaires", en: "Eating disorders" },
      { value: "Deuil et perte", fr: "Deuil et perte", en: "Grief and loss" },
      { value: "Estime de soi", fr: "Estime de soi", en: "Self-esteem" },
      { value: "Gestion des émotions", fr: "Gestion des émotions", en: "Emotion regulation" }
    ]
  },
  {
    fr: "Approches et publics",
    en: "Approaches and audiences",
    items: [
      { value: "TCC", fr: "TCC (thérapies cognitives et comportementales)", en: "CBT" },
      { value: "EMDR", fr: "EMDR", en: "EMDR" },
      { value: "Psychothérapie", fr: "Psychothérapie", en: "Psychotherapy" },
      { value: "Psychiatrie", fr: "Psychiatrie", en: "Psychiatry" },
      { value: "Psychologie positive", fr: "Psychologie positive", en: "Positive psychology" },
      { value: "Mindfulness", fr: "Méditation pleine conscience", en: "Mindfulness" },
      { value: "Coaching", fr: "Coaching", en: "Coaching" },
      { value: "Psychologie du travail", fr: "Psychologie du travail", en: "Work psychology" },
      { value: "Bien-être", fr: "Bien-être", en: "Wellbeing" },
      { value: "Thérapie de couple", fr: "Thérapie de couple", en: "Couples therapy" },
      { value: "Thérapie familiale", fr: "Thérapie familiale", en: "Family therapy" },
      { value: "Enfants et adolescents", fr: "Enfants et adolescents", en: "Children and adolescents" },
      { value: "Thérapie de groupe", fr: "Thérapie de groupe", en: "Group therapy" }
    ]
  }
];

export const SPECIALTIES = SPECIALTY_GROUPS.flatMap((group) => group.items);

export const SPECIALTY_VALUES = SPECIALTIES.map((item) => item.value);

// Certains profils enregistrés contiennent plusieurs spécialités dans une seule
// chaîne séparée par des virgules : on les éclate pour l'affichage et les filtres.
export const normalizeSpecialties = (list) => {
  if (!Array.isArray(list)) return [];
  const flat = list
    .flatMap((entry) => (typeof entry === "string" ? entry.split(/[,;]/) : []))
    .map((entry) => entry.trim())
    .filter(Boolean);
  return [...new Set(flat)];
};

export const getSpecialtyLabel = (value, language = "fr") => {
  const item = SPECIALTIES.find((specialty) => specialty.value === value);
  if (!item) return value;
  return language === "fr" ? item.fr : item.en;
};