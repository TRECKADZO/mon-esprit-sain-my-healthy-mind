/**
 * Parcours guidé « Avancer avec ce que je ressens » — 7 jours.
 * Inspiré de l'ACT (Thérapie d'Acceptation et d'Engagement).
 * Format compatible avec SessionPlayer : ton simple, mobile, connexion faible.
 */

const day1 = {
  number: 1,
  title_fr: "Ce contre quoi je me bats",
  title_en: "What I am fighting",
  objective_fr: "Prendre conscience de la lutte intérieure.",
  objective_en: "Become aware of the inner struggle.",
  duration_min: 12,
  lesson_fr: [
    "Une grande partie de notre énergie passe à vouloir supprimer ce qui nous dérange : l'anxiété, la tristesse, la honte, les pensées négatives. On essaie de ne plus y penser, de se changer les idées, de se raisonner.",
    "Cette lutte est naturelle : personne n'a envie de souffrir. Mais elle a un coût. Plus on pousse une émotion, plus elle prend de la place, et pendant ce temps la vie se met parfois en pause.",
    "Aujourd'hui, il ne s'agit de rien changer. Juste de regarder, honnêtement, ce contre quoi vous vous battez et ce que cette bataille vous prend."
  ],
  lesson_en: [
    "A lot of our energy goes into trying to remove what bothers us: anxiety, sadness, shame, negative thoughts. We try not to think about it, to distract ourselves, to reason ourselves out of it.",
    "This struggle is natural: nobody wants to suffer. But it has a cost. The more we push an emotion away, the more space it takes, and meanwhile life sometimes gets put on hold.",
    "Today is not about changing anything. Just looking honestly at what you are fighting and what that fight takes from you."
  ],
  exercises: [
    {
      id: "act_d1_avoid",
      type: "reflection",
      title_fr: "Ce que j'essaie d'éviter",
      title_en: "What I try to avoid",
      prompt_fr: "Quelles émotions ou pensées essayez-vous le plus d'éviter ou de faire taire ?",
      prompt_en: "Which emotions or thoughts do you most try to avoid or silence?"
    },
    {
      id: "act_d1_cost",
      type: "reflection",
      title_fr: "Ce que la lutte m'a coûté",
      title_en: "What the fight has cost me",
      prompt_fr: "Qu'est-ce que cette lutte vous a déjà coûté : énergie, temps, occasions, relations ?",
      prompt_en: "What has this fight already cost you: energy, time, opportunities, relationships?"
    }
  ],
  key_message_fr: "Ce que je pousse revient plus fort. Je peux arrêter de pousser.",
  key_message_en: "What I push comes back stronger. I can stop pushing."
};

const day2 = {
  number: 2,
  title_fr: "L'acceptation n'est pas la résignation",
  title_en: "Acceptance is not resignation",
  objective_fr: "Comprendre la vraie signification de l'acceptation.",
  objective_en: "Understand what acceptance really means.",
  duration_min: 12,
  lesson_fr: [
    "Accepter ne veut pas dire être d'accord avec la souffrance, ni abandonner, ni trouver ça juste. Cela ne veut pas dire non plus que rien ne changera.",
    "Accepter, c'est arrêter de se battre contre ce qui est déjà là, maintenant. L'émotion est présente : la nier demande des forces, la reconnaître en demande moins.",
    "Cette énergie récupérée peut ensuite aller ailleurs : dans une action, une présence, une relation. L'acceptation n'est pas un abandon, c'est un déplacement de l'effort."
  ],
  lesson_en: [
    "Accepting does not mean agreeing with suffering, giving up, or thinking it is fair. It does not mean nothing will ever change either.",
    "Accepting means stopping the fight against what is already here, right now. The emotion is present: denying it takes strength, acknowledging it takes less.",
    "That recovered energy can then go elsewhere: into an action, a presence, a relationship. Acceptance is not surrender, it is moving the effort."
  ],
  exercises: [
    {
      id: "act_d2_emotion",
      type: "reflection",
      title_fr: "Une émotion difficile, maintenant",
      title_en: "One difficult emotion, right now",
      prompt_fr: "Nommez une émotion difficile présente en ce moment. Où la sentez-vous dans votre corps ?",
      prompt_en: "Name one difficult emotion present right now. Where do you feel it in your body?"
    },
    {
      id: "act_d2_allow",
      type: "scale",
      title_fr: "Je la laisse exister quelques minutes",
      title_en: "Letting it exist for a few minutes",
      prompt_fr: "Prenez deux ou trois minutes pour simplement laisser cette émotion exister, sans la chasser ni la nourrir. Puis indiquez son intensité.",
      prompt_en: "Take two or three minutes to simply let this emotion exist, without chasing it or feeding it. Then rate its intensity.",
      hint_fr: "1 = presque rien · 10 = très intense",
      hint_en: "1 = almost nothing · 10 = very intense"
    }
  ],
  key_message_fr: "Accepter, c'est arrêter de me battre contre ce qui est déjà là.",
  key_message_en: "Accepting means stopping the fight with what is already here."
};

const day3 = {
  number: 3,
  title_fr: "Prendre de la distance avec mes pensées",
  title_en: "Stepping back from my thoughts",
  objective_fr: "Apprendre à ne plus fusionner avec ses pensées (défusion).",
  objective_en: "Learn to stop fusing with your thoughts (defusion).",
  duration_min: 12,
  lesson_fr: [
    "Une pensée n'est pas un fait. « Je vais échouer » n'est pas une prédiction, c'est une phrase produite par un esprit inquiet. Elle peut être vraie, fausse, ou simplement une hypothèse.",
    "La défusion consiste à mettre un peu d'espace entre soi et la pensée, sans la combattre. On ne dit plus « je suis nul », on dit « je suis en train d'avoir la pensée que je suis nul ».",
    "Puis on va un cran plus loin : « je remarque que mon esprit me raconte l'histoire que je suis nul ». La pensée est toujours là, mais elle n'occupe plus tout le terrain."
  ],
  lesson_en: [
    "A thought is not a fact. « I will fail » is not a prediction, it is a sentence produced by a worried mind. It can be true, false, or simply a hypothesis.",
    "Defusion means putting some space between yourself and the thought, without fighting it. You no longer say « I am worthless », you say « I am having the thought that I am worthless ».",
    "Then one step further: « I notice my mind is telling me the story that I am worthless ». The thought is still there, but it no longer takes up all the ground."
  ],
  exercises: [
    {
      id: "act_d3_thought",
      type: "reflection",
      title_fr: "La pensée qui revient",
      title_en: "The thought that keeps coming",
      prompt_fr: "Écrivez une pensée difficile telle qu'elle arrive, avec ses mots exacts.",
      prompt_en: "Write a difficult thought exactly as it arrives, in its own words."
    },
    {
      id: "act_d3_defusion",
      type: "cognitive",
      title_fr: "Les deux reformulations",
      title_en: "The two reformulations",
      prompt_fr: "Réécrivez-la deux fois : « Je suis en train d'avoir la pensée que… » puis « Je remarque que mon esprit me raconte l'histoire que… »",
      prompt_en: "Rewrite it twice: « I am having the thought that… » then « I notice my mind is telling me the story that… »"
    }
  ],
  key_message_fr: "Je ne suis pas mes pensées, je les remarque.",
  key_message_en: "I am not my thoughts, I notice them."
};

const day4 = {
  number: 4,
  title_fr: "Mes valeurs : ce qui compte vraiment",
  title_en: "My values: what truly matters",
  objective_fr: "Clarifier ce qui est important, au-delà des objectifs à atteindre.",
  objective_en: "Clarify what matters, beyond goals to achieve.",
  duration_min: 14,
  lesson_fr: [
    "Les valeurs sont des directions, pas des objectifs. « Être un parent présent », « prendre soin de ma santé », « être honnête », « apprendre » : on ne les termine jamais, on les nourrit.",
    "Une valeur n'est pas ce que les autres attendent de vous, ni ce qui ferait bonne impression. C'est ce qui compte pour vous, même quand personne ne regarde.",
    "Elles servent de boussole : quand une décision est difficile, elles indiquent une direction possible."
  ],
  lesson_en: [
    "Values are directions, not goals. « Being a present parent », « taking care of my health », « being honest », « learning »: you never finish them, you feed them.",
    "A value is not what others expect from you, nor what would look good. It is what matters to you, even when nobody is watching.",
    "They work as a compass: when a decision is hard, they point to a possible direction."
  ],
  exercises: [
    {
      id: "act_d4_domains",
      type: "reflection",
      title_fr: "Mes 2 ou 3 domaines importants",
      title_en: "My 2 or 3 important areas",
      prompt_fr: "Choisissez deux ou trois domaines qui comptent pour vous : famille, travail, santé, amitiés, développement personnel, spiritualité…",
      prompt_en: "Choose two or three areas that matter to you: family, work, health, friendships, personal growth, spirituality…"
    },
    {
      id: "act_d4_values",
      type: "reflection",
      title_fr: "Ce qui compte vraiment pour moi",
      title_en: "What truly matters to me",
      prompt_fr: "Pour chacun de ces domaines, écrivez ce qui compte vraiment pour vous, en une phrase.",
      prompt_en: "For each of these areas, write what truly matters to you, in one sentence."
    }
  ],
  key_message_fr: "Mes valeurs sont une direction, pas une performance.",
  key_message_en: "My values are a direction, not a performance."
};

const day5 = {
  number: 5,
  title_fr: "Agir même quand c'est inconfortable",
  title_en: "Acting even when it is uncomfortable",
  objective_fr: "Comprendre et pratiquer l'action engagée.",
  objective_en: "Understand and practise committed action.",
  duration_min: 12,
  lesson_fr: [
    "On attend souvent de se sentir bien, calme ou motivé avant d'agir. En ACT, l'ordre s'inverse : on agit d'abord, dans la direction de ses valeurs, et le sentiment suit parfois.",
    "L'inconfort n'est pas un signal d'arrêt. Il peut être présent pendant l'action, sans l'empêcher. On ne cherche pas à le supprimer, on avance avec lui.",
    "La clé est la taille de l'action : une toute petite chose, faisable dans les 24 à 48 heures, même imparfaitement."
  ],
  lesson_en: [
    "We often wait to feel good, calm or motivated before acting. In ACT the order is reversed: you act first, in the direction of your values, and the feeling sometimes follows.",
    "Discomfort is not a stop signal. It can be present during the action without preventing it. You do not try to remove it, you move with it.",
    "The key is the size of the action: one very small thing, doable within 24 to 48 hours, even imperfectly."
  ],
  exercises: [
    {
      id: "act_d5_action",
      type: "planning",
      title_fr: "Ma petite action engagée",
      title_en: "My small committed action",
      prompt_fr: "Choisissez une valeur d'hier, puis écrivez une toute petite action concrète à réaliser dans les prochaines 24 à 48 heures.",
      prompt_en: "Pick one of yesterday's values, then write one very small concrete action to do within the next 24 to 48 hours."
    },
    {
      id: "act_d5_when",
      type: "planning",
      title_fr: "Quand, et avec quel inconfort ?",
      title_en: "When, and with what discomfort?",
      prompt_fr: "Notez le moment prévu, et l'inconfort que vous acceptez d'emporter avec vous (peur du jugement, gêne, fatigue…).",
      prompt_en: "Note the planned moment, and the discomfort you agree to carry with you (fear of judgement, awkwardness, tiredness…)"
    }
  ],
  key_message_fr: "Je n'ai pas besoin d'aller bien pour avancer.",
  key_message_en: "I do not need to feel good to move forward."
};

const day6 = {
  number: 6,
  title_fr: "Revenir au moment présent",
  title_en: "Coming back to the present moment",
  objective_fr: "S'ancrer ici et maintenant, en lien avec l'acceptation.",
  objective_en: "Anchor yourself here and now, in line with acceptance.",
  duration_min: 12,
  lesson_fr: [
    "L'esprit passe son temps ailleurs : dans les regrets d'hier, les inquiétudes de demain, les scénarios. Ce vagabondage crée une souffrance qui n'est pas toujours nécessaire.",
    "Revenir au présent ne veut pas dire faire disparaître les pensées. C'est simplement ramener l'attention sur ce qui est là : le souffle, les sons, le contact des pieds au sol.",
    "C'est un entraînement, pas une performance. Chaque retour de l'attention est déjà la pratique."
  ],
  lesson_en: [
    "The mind spends its time elsewhere: in yesterday's regrets, tomorrow's worries, scenarios. That wandering creates suffering that is not always necessary.",
    "Coming back to the present does not mean making thoughts disappear. It simply means bringing attention to what is here: the breath, sounds, the contact of your feet on the floor.",
    "It is training, not a performance. Every time attention comes back is already the practice."
  ],
  exercises: [
    {
      id: "act_d6_anchor",
      type: "timed_guide",
      title_fr: "Ancrage guidé (3 min)",
      title_en: "Guided grounding (3 min)",
      description_fr: "Installez-vous confortablement, puis laissez-vous guider. Vous pouvez activer la voix en haut du guide.",
      description_en: "Settle comfortably, then let yourself be guided. You can turn on the voice at the top of the guide.",
      steps: [
        {
          seconds: 30,
          fr: "Asseyez-vous, les pieds au sol. Prenez trois respirations lentes, sans forcer.",
          en: "Sit down, feet on the floor. Take three slow breaths, without forcing."
        },
        {
          seconds: 40,
          fr: "Portez attention au contact de vos pieds avec le sol, puis à vos mains posées sur vos cuisses.",
          en: "Notice the contact of your feet with the floor, then your hands resting on your thighs."
        },
        {
          seconds: 40,
          fr: "Écoutez les sons autour de vous, sans les nommer ni les juger. Ils sont là, simplement.",
          en: "Listen to the sounds around you, without naming or judging them. They are simply there."
        },
        {
          seconds: 40,
          fr: "Remarquez une émotion ou une pensée présente. Laissez-la exister, comme un nuage qui passe.",
          en: "Notice an emotion or thought that is present. Let it exist, like a passing cloud."
        },
        {
          seconds: 30,
          fr: "Revenez à votre souffle, puis à la pièce autour de vous. Vous êtes ici, maintenant.",
          en: "Come back to your breath, then to the room around you. You are here, now."
        }
      ]
    },
    {
      id: "act_d6_notice",
      type: "reflection",
      title_fr: "Ce que j'ai remarqué",
      title_en: "What I noticed",
      prompt_fr: "Qu'avez-vous remarqué pendant cet ancrage : sensations, pensées, émotions ?",
      prompt_en: "What did you notice during this grounding practice: sensations, thoughts, emotions?"
    }
  ],
  key_message_fr: "Ici et maintenant, je peux laisser passer ce qui est là.",
  key_message_en: "Here and now, I can let what is here pass through."
};

const day7 = {
  number: 7,
  title_fr: "Faire le point et choisir ma direction",
  title_en: "Looking back and choosing my direction",
  objective_fr: "Consolider les apprentissages et choisir la suite.",
  objective_en: "Consolidate what you learned and choose what comes next.",
  duration_min: 15,
  lesson_fr: [
    "Vous avez traversé sept jours : regarder la lutte, laisser exister, prendre de la distance, clarifier vos valeurs, agir, revenir au présent.",
    "Rien de tout cela ne supprime la douleur, et ce n'est pas le but. Ce qui change, c'est la relation que vous entretenez avec elle, et l'énergie que vous récupérez pour ce qui compte.",
    "Les jours difficiles reviendront : ce n'est pas un échec. Revenir à un exercice déjà fait suffit. Si la souffrance vous empêche de dormir, de travailler ou de voir du monde, parlez-en à un professionnel."
  ],
  lesson_en: [
    "You have been through seven days: looking at the struggle, letting it exist, stepping back, clarifying your values, acting, coming back to the present.",
    "None of this removes pain, and that is not the goal. What changes is your relationship with it, and the energy you get back for what matters.",
    "Hard days will come back: that is not failure. Going back to an exercise you already did is enough. If suffering stops you from sleeping, working or seeing people, talk to a professional."
  ],
  exercises: [
    {
      id: "act_d7_review",
      type: "reflection",
      title_fr: "Mon bilan",
      title_en: "My review",
      prompt_fr: "Quelle lutte acceptez-vous de desserrer un peu ? Quelle valeur voulez-vous nourrir davantage ?",
      prompt_en: "Which fight are you willing to loosen a little? Which value do you want to feed more?"
    },
    {
      id: "act_d7_commitment",
      type: "planning",
      title_fr: "Mon engagement pour les 7 prochains jours",
      title_en: "My commitment for the next 7 days",
      prompt_fr: "Écrivez un petit engagement concret pour les 7 prochains jours, et quand vous le ferez.",
      prompt_en: "Write one small concrete commitment for the next 7 days, and when you will do it."
    }
  ],
  key_message_fr: "J'avance avec ce que je ressens, pas contre.",
  key_message_en: "I move forward with what I feel, not against it."
};

export const ACT_JOURNEY = {
  key: "act_7days",
  title_fr: "Avancer avec ce que je ressens",
  title_en: "Moving forward with what I feel",
  subtitle_fr: "Parcours guidé de 7 jours",
  subtitle_en: "7-day guided journey",
  description_fr:
    "Sept jours inspirés de la thérapie d'acceptation et d'engagement : moins lutter contre ses pensées et ses émotions, et avancer vers ce qui compte vraiment. 10 à 15 minutes par jour.",
  description_en:
    "Seven days inspired by acceptance and commitment therapy: fighting less against your thoughts and emotions, and moving toward what truly matters. 10 to 15 minutes a day.",
  intro_bullets_fr: [
    "Un thème par jour, expliqué simplement",
    "Un exercice d'écriture ou de pratique à faire tout de suite",
    "Vos valeurs et vos engagements conservés dans votre espace",
    "Un bilan personnalisé au 7e jour"
  ],
  intro_bullets_en: [
    "One theme a day, explained simply",
    "One writing or practice exercise to do right away",
    "Your values and commitments kept in your space",
    "A personal review on day 7"
  ],
  total_sessions: 7,
  tools_exercise_id: "act_d7_commitment",
  theme: {
    page: "from-emerald-50 via-teal-50 to-cyan-50",
    hero: "from-emerald-600 via-teal-600 to-cyan-600",
    button: "from-emerald-600 to-teal-600",
    bar: "from-emerald-400 to-teal-500",
    soft: "border-emerald-100",
    chip: "bg-emerald-100 text-emerald-700",
    text: "text-emerald-700",
    ring: "border-emerald-300 bg-emerald-50",
    card: "border-emerald-200 bg-emerald-50",
    cardText: "text-emerald-900"
  },
  sessions: [day1, day2, day3, day4, day5, day6, day7]
};

export default ACT_JOURNEY;