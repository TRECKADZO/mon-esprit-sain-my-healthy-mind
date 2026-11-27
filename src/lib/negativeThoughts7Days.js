/**
 * Parcours guidé « Transformer mes pensées négatives » — 7 jours.
 * Inspiré de la TCC, dans un format compatible avec SessionPlayer.
 * Ton simple, concret, pensé pour un usage mobile et une connexion faible.
 */

const day1 = {
  number: 1,
  title_fr: "Repérer mes pensées automatiques",
  title_en: "Spotting automatic thoughts",
  objective_fr: "Identifier les pensées qui passent sans qu'on les remarque.",
  objective_en: "Notice the thoughts that pass without being noticed.",
  duration_min: 12,
  lesson_fr: [
    "Une pensée automatique est une phrase rapide qui traverse l'esprit sans qu'on la choisisse : « je vais échouer », « on va se moquer de moi », « je n'y arriverai jamais ».",
    "Ces pensées arrivent si vite qu'on les prend pour la réalité. Pourtant une pensée n'est pas un fait : c'est une interprétation, souvent apprise au fil des années.",
    "Aujourd'hui, il ne s'agit pas de les changer, seulement de les entendre. On ne peut pas discuter avec une pensée qu'on n'a pas remarquée."
  ],
  lesson_en: [
    "An automatic thought is a quick sentence that crosses your mind without you choosing it: « I will fail », « they will laugh at me », « I will never manage ».",
    "These thoughts come so fast that we take them for reality. Yet a thought is not a fact: it is an interpretation, often learned over the years.",
    "Today is not about changing them, only about hearing them. You cannot question a thought you have not noticed."
  ],
  exercises: [
    {
      id: "nt_d1_scale",
      type: "scale",
      title_fr: "Où j'en suis aujourd'hui",
      title_en: "Where I am today",
      prompt_fr: "En ce moment, à quel point vos pensées négatives vous pèsent-elles ?",
      prompt_en: "Right now, how much do your negative thoughts weigh on you?",
      hint_fr: "1 = très peu · 10 = énormément",
      hint_en: "1 = very little · 10 = a lot"
    },
    {
      id: "nt_d1_notes",
      type: "reflection",
      title_fr: "Les phrases de ma journée",
      title_en: "Today's sentences",
      prompt_fr: "Notez deux ou trois phrases qui vous ont traversé l'esprit aujourd'hui, même les plus courtes.",
      prompt_en: "Write down two or three sentences that crossed your mind today, even the shortest ones."
    }
  ],
  key_message_fr: "Je ne suis pas obligé(e) de croire tout ce que je pense.",
  key_message_en: "I do not have to believe everything I think."
};

const day2 = {
  number: 2,
  title_fr: "Le piège dans la pensée",
  title_en: "The trap inside the thought",
  objective_fr: "Reconnaître la forme exagérée que prend une pensée répétée.",
  objective_en: "Recognise the exaggerated shape a repeated thought takes.",
  duration_min: 12,
  lesson_fr: [
    "Quand une pensée revient souvent, elle prend une forme exagérée : tout ou rien (« si je rate, je suis nul »), catastrophisation (« ça va être un désastre »), lecture de pensée (« elle me méprise »), ou règles rigides (« je dois toujours être fort »).",
    "Ces raccourcis sont humains : le cerveau simplifie pour aller vite. Les repérer ne sert pas à se juger, mais à retrouver un peu de marge.",
    "Un même événement peut recevoir plusieurs lectures. Le piège, c'est de n'en voir qu'une."
  ],
  lesson_en: [
    "When a thought keeps coming back, it takes an exaggerated shape: all or nothing (« if I fail, I am worthless »), catastrophising (« it will be a disaster »), mind reading (« she looks down on me »), or rigid rules (« I must always be strong »).",
    "These shortcuts are human: the brain simplifies to go fast. Spotting them is not about judging yourself, it is about getting some room back.",
    "The same event can be read in several ways. The trap is seeing only one."
  ],
  exercises: [
    {
      id: "nt_d2_thought",
      type: "reflection",
      title_fr: "Une pensée de ces derniers jours",
      title_en: "A thought from the last few days",
      prompt_fr: "Choisissez une pensée négative de ces derniers jours et écrivez-la exactement comme elle arrive.",
      prompt_en: "Pick a negative thought from the last few days and write it exactly as it arrives."
    },
    {
      id: "nt_d2_trap",
      type: "cognitive",
      title_fr: "Quelle forme prend-elle ?",
      title_en: "What shape does it take?",
      prompt_fr: "Tout ou rien, catastrophe, lecture de pensée, « je dois »… ? Puis notez ce qui se passe ensuite dans votre corps et dans vos actions.",
      prompt_en: "All or nothing, catastrophe, mind reading, « I must »…? Then note what happens next in your body and in your actions."
    }
  ],
  key_message_fr: "Repérer le piège, c'est déjà sortir du piège.",
  key_message_en: "Spotting the trap is already stepping out of it."
};

const day3 = {
  number: 3,
  title_fr: "Mettre la pensée sous la loupe",
  title_en: "Putting the thought under the magnifier",
  objective_fr: "Confronter une pensée aux faits, pas à l'émotion.",
  objective_en: "Test a thought against the facts, not the emotion.",
  duration_min: 12,
  lesson_fr: [
    "Une pensée se discute avec des faits. On cherche : qu'est-ce qui appuie cette pensée ? Qu'est-ce qui la contredit ?",
    "Souvent, la pensée a peu de preuves et beaucoup de peur. Les faits, eux, sont vérifiables : une fois où ça s'est mieux passé, un compliment reçu, une compétence réelle.",
    "Une question utile : que diriez-vous à un ami qui vous dit exactement cela ?"
  ],
  lesson_en: [
    "A thought is tested with facts. Ask: what supports this thought? What contradicts it?",
    "Often the thought has little evidence and a lot of fear. Facts are checkable: a time it went better, a compliment received, a real skill.",
    "A useful question: what would you say to a friend who told you exactly this?"
  ],
  exercises: [
    {
      id: "nt_d3_for",
      type: "reflection",
      title_fr: "Ce qui appuie la pensée",
      title_en: "What supports the thought",
      prompt_fr: "Un fait vérifiable qui appuie cette pensée (pas une impression, un vrai élément).",
      prompt_en: "One checkable fact that supports this thought (not a feeling, a real element)."
    },
    {
      id: "nt_d3_against",
      type: "cognitive",
      title_fr: "Ce qui la contredit",
      title_en: "What contradicts it",
      prompt_fr: "Un fait qui la contredit : une fois où ça s'est mieux passé, quelque chose que vous avez réussi, un retour positif reçu.",
      prompt_en: "One fact that contradicts it: a time it went better, something you managed, positive feedback you received."
    }
  ],
  key_message_fr: "Une pensée se discute avec des faits, pas avec la peur.",
  key_message_en: "A thought is tested with facts, not with fear."
};

const day4 = {
  number: 4,
  title_fr: "Une autre version de l'histoire",
  title_en: "Another version of the story",
  objective_fr: "Écrire une pensée plus juste, sans se mentir.",
  objective_en: "Write a fairer thought, without lying to yourself.",
  duration_min: 12,
  lesson_fr: [
    "Reformuler ne veut pas dire voir tout en rose. C'est écrire une phrase plus juste, qui tient compte des faits que vous venez de repérer.",
    "Exemple : « Je vais échouer » devient « C'est difficile, je ne suis pas sûr(e) d'y arriver, et j'ai déjà réussi des choses comparables ».",
    "La nouvelle phrase n'a pas besoin d'être parfaite. Elle doit simplement être un peu plus vraie que l'ancienne."
  ],
  lesson_en: [
    "Reframing is not about seeing everything in pink. It is writing a fairer sentence that takes into account the facts you just found.",
    "Example: « I will fail » becomes « This is hard, I am not sure I will manage, and I have already handled similar things ».",
    "The new sentence does not need to be perfect. It only needs to be a little truer than the old one."
  ],
  exercises: [
    {
      id: "nt_d4_alternative",
      type: "cognitive",
      title_fr: "Ma pensée reformulée",
      title_en: "My reframed thought",
      prompt_fr: "Écrivez votre pensée, puis en dessous une version plus juste et réaliste.",
      prompt_en: "Write your thought, then below it a fairer, more realistic version."
    },
    {
      id: "nt_d4_scale",
      type: "scale",
      title_fr: "Après avoir écrit",
      title_en: "After writing",
      prompt_fr: "Après avoir écrit cette nouvelle version, à quel point l'émotion est-elle forte ?",
      prompt_en: "After writing this new version, how strong is the emotion?",
      hint_fr: "1 = presque rien · 10 = très forte",
      hint_en: "1 = almost nothing · 10 = very strong"
    }
  ],
  key_message_fr: "Je peux garder les faits et changer la conclusion.",
  key_message_en: "I can keep the facts and change the conclusion."
};

const day5 = {
  number: 5,
  title_fr: "Agir autrement",
  title_en: "Acting differently",
  objective_fr: "Choisir une petite action au lieu de se retirer.",
  objective_en: "Choose one small action instead of withdrawing.",
  duration_min: 12,
  lesson_fr: [
    "Les pensées négatives poussent souvent à se retirer : annuler, ne pas répondre, rester seul(e). Sur le moment ça soulage, mais le retrait nourrit ensuite la tristesse et la pensée négative.",
    "L'action fonctionne dans l'autre sens : une petite activité réalisée, même sans envie, ramène souvent un peu d'élan et des preuves contraires.",
    "Choisissez quelque chose de très petit : un message envoyé, dix minutes de marche, un appel, une tâche commencée."
  ],
  lesson_en: [
    "Negative thoughts often push you to withdraw: cancel, stop replying, stay alone. It relieves you at that moment, but the withdrawal then feeds the sadness and the negative thought.",
    "Action works the other way: one small activity done, even without wanting to, often brings back some energy and contrary evidence.",
    "Choose something very small: one message sent, ten minutes of walking, one call, one task started."
  ],
  exercises: [
    {
      id: "nt_d5_action",
      type: "planning",
      title_fr: "Mon petit pas",
      title_en: "My small step",
      prompt_fr: "Une petite action que vous évitez en ce moment : quoi, quand, où ?",
      prompt_en: "One small action you are avoiding right now: what, when, where?"
    },
    {
      id: "nt_d5_after",
      type: "reflection",
      title_fr: "Comment je le saurai",
      title_en: "How I will know",
      prompt_fr: "À quoi verrez-vous que vous l'avez faite ? Et comment pensez-vous vous sentir après ?",
      prompt_en: "How will you know you did it? And how do you think you will feel afterwards?"
    }
  ],
  key_message_fr: "L'élan vient souvent après le premier pas, pas avant.",
  key_message_en: "Momentum usually comes after the first step, not before."
};

const day6 = {
  number: 6,
  title_fr: "Les mots que je me dis",
  title_en: "The words I say to myself",
  objective_fr: "Repérer l'auto-critique et se parler avec justesse.",
  objective_en: "Spot self-criticism and speak to yourself fairly.",
  duration_min: 12,
  lesson_fr: [
    "Il y a une différence entre « j'ai raté cela » et « je suis un raté ». La première phrase décrit un fait, la seconde devient une identité.",
    "Beaucoup d'entre nous ont appris à se parler plus durement qu'à leurs proches, parfois par éducation, par peur de décevoir ou sous la pression de l'entourage.",
    "Se parler avec justesse n'est pas de la faiblesse : c'est ce qui permet de continuer à avancer sans s'épuiser."
  ],
  lesson_en: [
    "There is a difference between « I failed at this » and « I am a failure ». The first describes a fact, the second becomes an identity.",
    "Many of us learned to speak to ourselves more harshly than to our loved ones, sometimes through upbringing, fear of disappointing, or pressure from those around us.",
    "Speaking to yourself fairly is not weakness: it is what lets you keep going without wearing yourself out."
  ],
  exercises: [
    {
      id: "nt_d6_self_talk",
      type: "reflection",
      title_fr: "Ma phrase la plus dure",
      title_en: "My harshest sentence",
      prompt_fr: "Quelle phrase dure vous dites-vous le plus souvent ?",
      prompt_en: "Which harsh sentence do you say to yourself most often?"
    },
    {
      id: "nt_d6_rewrite",
      type: "cognitive",
      title_fr: "Comme à quelqu'un que j'aime",
      title_en: "As to someone I love",
      prompt_fr: "Réécrivez cette phrase comme vous la diriez à une personne qui compte pour vous.",
      prompt_en: "Rewrite that sentence the way you would say it to someone who matters to you."
    }
  ],
  key_message_fr: "Je peux être exigeant(e) avec moi sans être cruel(le).",
  key_message_en: "I can be demanding with myself without being cruel."
};

const day7 = {
  number: 7,
  title_fr: "Faire le point & continuer",
  title_en: "Looking back & moving on",
  objective_fr: "Faire le bilan de la semaine et garder les outils utiles.",
  objective_en: "Review the week and keep the useful tools.",
  duration_min: 15,
  lesson_fr: [
    "Vous avez traversé sept jours. Les pensées négatives ne disparaissent pas en une semaine : ce qui change, c'est que vous savez maintenant les reconnaître et les travailler.",
    "Les jours difficiles reviendront, et ce n'est pas un échec. Revenir à un exercice déjà fait est déjà une victoire.",
    "Si ces pensées vous empêchent de dormir, de travailler ou de voir du monde depuis plusieurs semaines, parlez-en à un professionnel. Demander de l'aide est une force."
  ],
  lesson_en: [
    "You have been through seven days. Negative thoughts do not disappear in a week: what changes is that you now know how to recognise them and work on them.",
    "Hard days will come back, and that is not failure. Going back to an exercise you already did is already a win.",
    "If these thoughts stop you from sleeping, working or seeing people for several weeks, talk to a professional. Asking for help is strength."
  ],
  exercises: [
    {
      id: "nt_d7_review",
      type: "reflection",
      title_fr: "Mon bilan",
      title_en: "My review",
      prompt_fr: "Qu'est-ce qui a changé en sept jours ? Quelle pensée voyez-vous maintenant autrement ?",
      prompt_en: "What has changed in seven days? Which thought do you now see differently?"
    },
    {
      id: "nt_d7_tools",
      type: "planning",
      title_fr: "Mes 2 outils à garder",
      title_en: "My 2 tools to keep",
      prompt_fr: "Choisissez deux outils (repérer la pensée, chercher les faits, écrire une version plus juste, agir malgré l'envie de se retirer, se parler avec justesse) et notez quand vous les utiliserez.",
      prompt_en: "Choose two tools (spotting the thought, looking for facts, writing a fairer version, acting despite the urge to withdraw, speaking to yourself fairly) and note when you will use them."
    }
  ],
  key_message_fr: "J'ai des outils. Je peux y revenir quand j'en ai besoin.",
  key_message_en: "I have tools. I can come back to them whenever I need."
};

export const NEGATIVE_THOUGHTS_JOURNEY = {
  key: "cbt_7days",
  title_fr: "Transformer mes pensées négatives",
  title_en: "Reshaping my negative thoughts",
  subtitle_fr: "Parcours guidé de 7 jours",
  subtitle_en: "7-day guided journey",
  description_fr:
    "Sept jours pour apprendre à repérer une pensée négative, la mettre à l'épreuve des faits et retrouver une lecture plus juste. Des outils inspirés de la TCC, en 10 à 15 minutes par jour.",
  description_en:
    "Seven days to learn how to spot a negative thought, test it against the facts and find a fairer reading. Tools inspired by CBT, in 10 to 15 minutes a day.",
  intro_bullets_fr: [
    "Un thème par jour, expliqué simplement",
    "Un exercice court à faire tout de suite",
    "Des outils à réutiliser quand une pensée pèse",
    "Un bilan personnalisé au 7e jour"
  ],
  intro_bullets_en: [
    "One theme a day, explained simply",
    "One short exercise to do right away",
    "Tools to reuse when a thought weighs on you",
    "A personal review on day 7"
  ],
  total_sessions: 7,
  tools_exercise_id: "nt_d7_tools",
  theme: {
    page: "from-violet-50 via-purple-50 to-indigo-50",
    hero: "from-violet-600 via-purple-600 to-indigo-600",
    button: "from-violet-600 to-indigo-600",
    bar: "from-violet-400 to-indigo-500",
    soft: "border-violet-100",
    chip: "bg-violet-100 text-violet-700",
    text: "text-violet-700",
    ring: "border-violet-300 bg-violet-50",
    card: "border-violet-200 bg-violet-50",
    cardText: "text-violet-900"
  },
  sessions: [day1, day2, day3, day4, day5, day6, day7]
};

export default NEGATIVE_THOUGHTS_JOURNEY;