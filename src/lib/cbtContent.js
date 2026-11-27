/**
 * Contenu pédagogique des outils inspirés de la TCC.
 * Volontairement simple et concret, avec des exemples proches du quotidien
 * (famille, entourage, argent, école, pression sociale).
 */

export const CBT_QUOTE =
  "Ce ne sont pas les événements qui nous font souffrir le plus, mais la façon dont on les interprète et ce qu'on fait ensuite.";

export const CYCLE_STEPS = [
  "Une pensée difficile arrive",
  "Une émotion forte monte",
  "On évite ou on se replie",
  "La peur se renforce",
];

export const CBT_PRINCIPLES = [
  {
    title: "Pensées automatiques",
    text: "Des pensées rapides, souvent négatives, qui traversent l'esprit sans qu'on les remarque.",
  },
  {
    title: "Pièges de la pensée",
    text: "Des raccourcis de raisonnement : tout ou rien, catastrophisme, lecture de pensée…",
  },
  {
    title: "Cercle vicieux",
    text: "Une pensée difficile, une émotion forte, un évitement : la peur se renforce au lieu de diminuer.",
  },
  {
    title: "Exposition par petits pas",
    text: "Se confronter progressivement à ce qu'on évite, pour que la peur baisse d'elle-même.",
  },
  {
    title: "Remettre une pensée à l'épreuve",
    text: "Chercher les faits, puis une lecture plus réaliste et plus juste de la situation.",
  },
  {
    title: "Reprendre de petites activités",
    text: "Refaire des choses simples même sans envie : c'est souvent l'action qui ramène l'élan.",
  },
];

export const DISTORTIONS = [
  {
    value: "catastrophizing",
    label: "Catastrophisation",
    short: "Imaginer tout de suite le pire",
    text: "On saute directement à la conséquence la plus grave, comme si elle était certaine.",
    example: "Mon responsable veut me voir demain : je vais perdre mon travail et je ne pourrai plus payer l'école des enfants.",
  },
  {
    value: "all_or_nothing",
    label: "Tout ou rien",
    short: "Noir ou blanc, sans nuance",
    text: "Une situation est soit parfaite, soit un échec total. Il n'y a pas d'entre-deux.",
    example: "Si je n'ai pas la meilleure note, alors je suis nul.",
  },
  {
    value: "overgeneralization",
    label: "Surgénéralisation",
    short: "« Toujours », « jamais », « tout le monde »",
    text: "Un seul événement devient une règle qui s'applique partout et pour toujours.",
    example: "Il est arrivé en retard une fois : il n'est jamais fiable.",
  },
  {
    value: "mind_reading",
    label: "Lecture de pensée",
    short: "Croire savoir ce que les autres pensent",
    text: "On devine les intentions des autres sans preuve, et souvent en négatif.",
    example: "Ma tante ne m'a pas salué : elle me méprise.",
  },
  {
    value: "fortune_telling",
    label: "Prédiction",
    short: "Annoncer l'avenir comme s'il était écrit",
    text: "On prédit un résultat négatif et on agit comme s'il était déjà certain.",
    example: "Cet entretien ne servira à rien, je ne serai jamais pris.",
  },
  {
    value: "emotional_reasoning",
    label: "Raisonnement émotionnel",
    short: "« Je le ressens, donc c'est vrai »",
    text: "L'émotion devient la preuve de la pensée, même sans fait pour l'appuyer.",
    example: "Je me sens coupable, donc j'ai forcément mal agi.",
  },
  {
    value: "should_statements",
    label: "« Je dois », « il faut »",
    short: "Des règles rigides et exigeantes",
    text: "Des obligations très strictes envers soi et les autres, qui laissent peu de place à l'humain.",
    example: "Un bon fils doit subvenir à toute la famille, sans jamais se plaindre.",
  },
  {
    value: "labeling",
    label: "Étiquetage",
    short: "Se définir par une étiquette",
    text: "Un comportement ponctuel devient une identité : « je suis… » au lieu de « j'ai fait… ».",
    example: "J'ai remis cette tâche à demain : je suis un paresseux.",
  },
  {
    value: "personalization",
    label: "Personnalisation",
    short: "Se sentir responsable de tout",
    text: "On s'attribue la cause d'un événement alors que d'autres facteurs comptent aussi.",
    example: "Mon frère a échoué : c'est parce que je ne l'ai pas assez aidé.",
  },
  {
    value: "other",
    label: "Autre",
    short: "Un piège qui vous ressemble",
    text: "Parfois la pensée se tord d'une façon très personnelle, sans entrer dans une case.",
    example: "Ce que je pense est vrai parce que je le pense depuis longtemps.",
  },
];

export const DISTORTION_LABEL = DISTORTIONS.reduce((acc, d) => {
  acc[d.value] = d.label;
  return acc;
}, { none: "Aucun piège repéré" });

export const MAGNIFIER_DISTORTIONS = [
  { value: "none", label: "Je ne sais pas encore" },
  ...DISTORTIONS.map((d) => ({ value: d.value, label: d.label })),
];

export const MAGNIFIER_STEPS = [
  {
    id: "situation",
    title: "La situation",
    question: "Que s'est-il passé ?",
    hint: "Les faits seulement : où, quand, avec qui.",
    type: "textarea",
    placeholder: "Ex : Mon responsable m'a demandé de le voir demain matin.",
  },
  {
    id: "thought",
    title: "La pensée",
    question: "Quelle pensée est passée dans ma tête ?",
    hint: "La phrase exacte, même si elle paraît dure.",
    type: "textarea",
    placeholder: "Ex : Je vais perdre mon travail.",
  },
  {
    id: "emotion",
    title: "L'émotion",
    question: "Qu'avez-vous ressenti, et à quel point ?",
    hint: "Nommer l'émotion l'aide déjà à descendre.",
    type: "emotion",
  },
  {
    id: "distortion",
    title: "Le piège",
    question: "Quel piège de la pensée reconnaissez-vous ?",
    hint: "Si vous hésitez, choisissez « je ne sais pas encore ».",
    type: "distortion",
  },
  {
    id: "alternative",
    title: "Une autre lecture",
    question: "Quelle autre interprétation est aussi réaliste ?",
    hint: "Pas plus positive pour être positive : simplement plus juste.",
    type: "alternative",
  },
  {
    id: "after",
    title: "Après",
    question: "Comment vous sentez-vous maintenant ?",
    hint: "L'émotion n'a pas besoin de disparaître pour s'alléger.",
    type: "after",
  },
];