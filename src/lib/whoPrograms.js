/**
 * Contenu clinique des programmes OMS
 * Step-by-Step (SbS) : 5 sessions pour la dépression
 * Doing What Matters (DWM) : 5 sessions pour le stress/anxiété
 * Basé sur les protocoles OMS validés par RCT
 */

export const STEP_BY_STEP_SESSIONS = [
  {
    number: 1,
    title_fr: "Comprendre la dépression",
    title_en: "Understanding Depression",
    objective_fr: "Apprendre ce qu'est la dépression et comment elle affecte nos actions",
    objective_en: "Learn what depression is and how it affects our actions",
    duration_min: 20,
    technique: "psychoeducation",
    story_fr: "Rencontrez Amara. Depuis quelques semaines, elle se sent lourde, sans énergie. Elle a arrêté de voir ses amis et évite les activités qu'elle aimait. Ce que ressent Amara a un nom : la dépression. Et la bonne nouvelle ? Elle peut être traitée.",
    story_en: "Meet Amara. For a few weeks, she's felt heavy and without energy. She stopped seeing friends and avoids activities she used to enjoy. What Amara feels has a name: depression. And the good news? It can be treated.",
    exercises: [
      {
        id: "sbs_1_breathing",
        type: "breathing",
        title_fr: "Respiration lente (3 min)",
        title_en: "Slow breathing (3 min)",
        description_fr: "Inspirez lentement pendant 4 secondes, retenez 2 secondes, expirez pendant 6 secondes. Répétez 5 fois.",
        description_en: "Breathe in slowly for 4 seconds, hold for 2, breathe out for 6 seconds. Repeat 5 times.",
        duration_seconds: 180,
        audio_cue: true
      },
      {
        id: "sbs_1_reflection",
        type: "reflection",
        title_fr: "Mon observation",
        title_en: "My observation",
        prompt_fr: "Listez 2 activités que vous faisiez avant et que vous avez arrêtées ces dernières semaines.",
        prompt_en: "List 2 activities you used to do that you've stopped doing recently.",
      }
    ],
    key_message_fr: "La dépression n'est pas une faiblesse. C'est une condition médicale qui répond au traitement.",
    key_message_en: "Depression is not a weakness. It's a medical condition that responds to treatment."
  },
  {
    number: 2,
    title_fr: "Reprendre les activités",
    title_en: "Getting Back to Activities",
    objective_fr: "Identifier une activité simple à reprendre cette semaine (activation comportementale)",
    objective_en: "Identify one simple activity to restart this week (behavioural activation)",
    duration_min: 25,
    technique: "behavioural_activation",
    story_fr: "Amara se souvient qu'elle aimait marcher dans le parc. Elle décide d'y aller demain matin, même juste 10 minutes. Ce petit pas vers une activité agréable est au cœur de la thérapie.",
    story_en: "Amara remembers she used to enjoy walks in the park. She decides to go tomorrow morning, even just 10 minutes. This small step toward an enjoyable activity is at the heart of therapy.",
    exercises: [
      {
        id: "sbs_2_activity_list",
        type: "activity_planning",
        title_fr: "Ma liste d'activités",
        title_en: "My activity list",
        prompt_fr: "Choisissez 3 activités qui vous ont procuré du plaisir ou un sentiment d'accomplissement. Notez-les.",
        prompt_en: "Choose 3 activities that have given you pleasure or a sense of accomplishment. Write them down.",
        categories: ["social", "physical", "creative", "relaxing"]
      },
      {
        id: "sbs_2_schedule",
        type: "scheduling",
        title_fr: "Planifier mon activité",
        title_en: "Schedule my activity",
        prompt_fr: "Choisissez UNE activité. Quand allez-vous la faire cette semaine ? Soyez précis : jour, heure, lieu.",
        prompt_en: "Choose ONE activity. When will you do it this week? Be specific: day, time, place.",
      },
      {
        id: "sbs_2_breathing",
        type: "breathing",
        title_fr: "Respiration lente (3 min)",
        title_en: "Slow breathing (3 min)",
        description_fr: "Pratiquez la respiration lente apprise en session 1.",
        description_en: "Practice the slow breathing from session 1.",
        duration_seconds: 180
      }
    ],
    key_message_fr: "Commencer petit, c'est commencer. Une seule activité peut briser le cycle de la dépression.",
    key_message_en: "Starting small is starting. One activity can break the depression cycle."
  },
  {
    number: 3,
    title_fr: "Identifier mes forces",
    title_en: "Identifying My Strengths",
    objective_fr: "Reconnaître ses ressources personnelles et pratiquer le dialogue intérieur positif",
    objective_en: "Recognize personal resources and practice positive self-talk",
    duration_min: 25,
    technique: "strengths_positive_selftalk",
    story_fr: "Amara a fait sa marche dans le parc. Elle s'en veut de n'y être restée que 5 minutes. Mais son eCounsellor lui rappelle : elle Y est allée. C'est une vraie réussite.",
    story_en: "Amara went for her walk. She feels bad for only staying 5 minutes. But her eCounsellor reminds her: she WENT. That's a real achievement.",
    exercises: [
      {
        id: "sbs_3_strengths",
        type: "reflection",
        title_fr: "Mes forces personnelles",
        title_en: "My personal strengths",
        prompt_fr: "Listez 3 choses que vous faites bien ou des qualités que vous avez, même petites. Demandez à quelqu'un de confiance si vous êtes bloqué(e).",
        prompt_en: "List 3 things you do well or qualities you have, even small ones. Ask someone you trust if you're stuck.",
      },
      {
        id: "sbs_3_selftalk",
        type: "cognitive",
        title_fr: "Parler gentiment à soi-même",
        title_en: "Speaking kindly to yourself",
        prompt_fr: "Pensez à quelque chose de difficile récemment. Qu'auriez-vous dit à un ami dans cette situation ? Dites-vous la même chose.",
        prompt_en: "Think of something difficult recently. What would you tell a friend in this situation? Say the same to yourself.",
      },
      {
        id: "sbs_3_breathing",
        type: "breathing",
        title_fr: "Respiration lente (3 min)",
        title_en: "Slow breathing (3 min)",
        duration_seconds: 180
      }
    ],
    key_message_fr: "Vous avez des ressources. Les reconnaître aide à remonter la pente.",
    key_message_en: "You have resources. Recognizing them helps you get back on track."
  },
  {
    number: 4,
    title_fr: "Soutien social",
    title_en: "Social Support",
    objective_fr: "Identifier une personne de soutien et renforcer les liens sociaux",
    objective_en: "Identify a support person and strengthen social connections",
    duration_min: 20,
    technique: "social_support",
    story_fr: "Amara pensait être un fardeau pour les autres. Mais quand elle a finalement parlé à sa cousine, celle-ci était heureuse d'avoir de ses nouvelles. Parler à quelqu'un fait partie du traitement.",
    story_en: "Amara thought she was a burden to others. But when she finally spoke to her cousin, her cousin was glad to hear from her. Talking to someone is part of the treatment.",
    exercises: [
      {
        id: "sbs_4_support_map",
        type: "reflection",
        title_fr: "Ma carte de soutien",
        title_en: "My support map",
        prompt_fr: "Qui sont les personnes de votre vie sur qui vous pouvez compter ? Listez 1 à 3 personnes. À quelle fréquence les voyez-vous ?",
        prompt_en: "Who are the people in your life you can count on? List 1 to 3 people. How often do you see them?",
      },
      {
        id: "sbs_4_connection",
        type: "behavioral",
        title_fr: "Prendre contact",
        title_en: "Reaching out",
        prompt_fr: "Choisissez une personne de votre liste. Comment allez-vous la contacter cette semaine ? (appel, message, visite)",
        prompt_en: "Choose one person from your list. How will you contact them this week? (call, message, visit)",
      }
    ],
    key_message_fr: "Nous ne guérissons pas seuls. Un lien social, même petit, protège.",
    key_message_en: "We don't heal alone. Even one social connection protects."
  },
  {
    number: 5,
    title_fr: "Maintenir les progrès",
    title_en: "Maintaining Progress",
    objective_fr: "Créer un plan de prévention des rechutes et célébrer les progrès",
    objective_en: "Create a relapse prevention plan and celebrate progress",
    duration_min: 30,
    technique: "relapse_prevention",
    story_fr: "Amara se sent mieux. Elle sait maintenant que les moments difficiles peuvent revenir. Mais elle a des outils : ses activités, sa respiration, ses forces et ses proches.",
    story_en: "Amara feels better. She now knows that difficult times may return. But she has tools: her activities, her breathing, her strengths, and her people.",
    exercises: [
      {
        id: "sbs_5_warning_signs",
        type: "reflection",
        title_fr: "Mes signaux d'alerte",
        title_en: "My warning signs",
        prompt_fr: "Quels sont les premiers signes qui indiquent que vous commencez à ne plus aller bien ? (sommeil, isolement, perte d'intérêt...)",
        prompt_en: "What are the first signs that you're starting to struggle? (sleep, isolation, loss of interest...)",
      },
      {
        id: "sbs_5_action_plan",
        type: "planning",
        title_fr: "Mon plan d'action",
        title_en: "My action plan",
        prompt_fr: "Si ces signes apparaissent, que ferez-vous ? Notez 3 actions concrètes.",
        prompt_en: "If these signs appear, what will you do? Write 3 concrete actions.",
      },
      {
        id: "sbs_5_celebration",
        type: "reflection",
        title_fr: "Célébrer mes progrès",
        title_en: "Celebrating my progress",
        prompt_fr: "Regardez votre chemin parcouru. Qu'est-ce qui a changé depuis la session 1 ? Qu'êtes-vous fier(ère) d'avoir accompli ?",
        prompt_en: "Look at the progress you've made. What has changed since session 1? What are you proud of accomplishing?",
      },
      {
        id: "sbs_5_breathing",
        type: "breathing",
        title_fr: "Respiration lente — votre outil pour la vie",
        title_en: "Slow breathing — your lifelong tool",
        duration_seconds: 180
      }
    ],
    key_message_fr: "Vous avez les outils. Continuez à les utiliser. Cherchez de l'aide si nécessaire. Vous méritez de vous sentir bien.",
    key_message_en: "You have the tools. Keep using them. Seek help if needed. You deserve to feel well."
  }
];

export const DOING_WHAT_MATTERS_SESSIONS = [
  {
    number: 1,
    title_fr: "Ancrage — Rester dans le moment présent",
    title_en: "Grounding — Staying in the present moment",
    objective_fr: "Apprendre la technique d'ancrage pour réduire l'anxiété immédiate",
    objective_en: "Learn the grounding technique to reduce immediate anxiety",
    duration_min: 15,
    technique: "grounding_mindfulness",
    description_fr: "Quand le stress devient écrasant, notre esprit plonge dans le passé ou le futur. L'ancrage nous ramène ici et maintenant.",
    description_en: "When stress becomes overwhelming, our minds dive into the past or future. Grounding brings us back to here and now.",
    exercises: [
      {
        id: "dwm_1_54321",
        type: "grounding",
        title_fr: "Exercice 5-4-3-2-1",
        title_en: "5-4-3-2-1 Exercise",
        description_fr: "Nommez : 5 choses que vous voyez, 4 que vous touchez, 3 que vous entendez, 2 que vous sentez (odorat), 1 que vous goûtez.",
        description_en: "Name: 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.",
        duration_seconds: 120
      },
      {
        id: "dwm_1_breathing",
        type: "breathing",
        title_fr: "Respiration ancrante",
        title_en: "Anchoring breath",
        description_fr: "Inspirez 4 sec, expirez 4 sec. Sentez vos pieds sur le sol pendant que vous respirez.",
        description_en: "Breathe in 4 sec, breathe out 4 sec. Feel your feet on the floor as you breathe.",
        duration_seconds: 120
      }
    ],
    key_message_fr: "L'ancrage vous sort de la spirale du stress. Pratiquez-le chaque jour.",
    key_message_en: "Grounding gets you out of the stress spiral. Practice it every day."
  },
  {
    number: 2,
    title_fr: "Se détacher — Observer sans être emporté",
    title_en: "Unhooking — Observing without being swept away",
    objective_fr: "Apprendre à prendre de la distance avec les pensées difficiles",
    objective_en: "Learn to step back from difficult thoughts",
    duration_min: 20,
    technique: "defusion_act",
    description_fr: "Les pensées stressantes sont comme des vagues. Vous n'avez pas à vous y noyer. Vous pouvez les observer depuis le rivage.",
    description_en: "Stressful thoughts are like waves. You don't have to drown in them. You can observe them from the shore.",
    exercises: [
      {
        id: "dwm_2_leaves",
        type: "visualization",
        title_fr: "Les feuilles sur la rivière",
        title_en: "Leaves on a river",
        description_fr: "Imaginez une rivière. Chaque pensée difficile, placez-la sur une feuille et regardez-la s'éloigner doucement. Vous n'avez pas à la suivre.",
        description_en: "Imagine a river. For each difficult thought, place it on a leaf and watch it float away gently. You don't have to follow it.",
        duration_seconds: 180
      },
      {
        id: "dwm_2_naming",
        type: "cognitive",
        title_fr: "Nommer la pensée",
        title_en: "Naming the thought",
        prompt_fr: "Quand une pensée stressante arrive, essayez de dire : 'J'ai la pensée que...' plutôt que 'C'est vrai que...' Comment ça change les choses ?",
        prompt_en: "When a stressful thought arrives, try saying: 'I'm having the thought that...' instead of 'It's true that...' How does that change things?",
      }
    ],
    key_message_fr: "Vous n'êtes pas vos pensées. Vous pouvez les observer sans être contrôlé par elles.",
    key_message_en: "You are not your thoughts. You can observe them without being controlled by them."
  },
  {
    number: 3,
    title_fr: "Agir selon ses valeurs",
    title_en: "Acting on Values",
    objective_fr: "Identifier ce qui compte vraiment et agir dans cette direction malgré le stress",
    objective_en: "Identify what truly matters and act toward it despite stress",
    duration_min: 25,
    technique: "values_act",
    description_fr: "Même dans les moments difficiles, certaines choses comptent pour nous. Identifier ces valeurs nous donne une direction quand tout semble flou.",
    description_en: "Even in difficult times, some things matter to us. Identifying these values gives us direction when everything seems blurry.",
    exercises: [
      {
        id: "dwm_3_values",
        type: "reflection",
        title_fr: "Ce qui compte pour moi",
        title_en: "What matters to me",
        prompt_fr: "Dans les domaines suivants, qu'est-ce qui compte vraiment pour vous ? Famille, amis, travail, santé, communauté.",
        prompt_en: "In the following areas, what truly matters to you? Family, friends, work, health, community.",
        categories: ["family", "friendship", "work", "health", "community", "spirituality"]
      },
      {
        id: "dwm_3_action",
        type: "planning",
        title_fr: "Une petite action de valeur",
        title_en: "One small value-based action",
        prompt_fr: "Choisissez UNE valeur et UNE petite action que vous pouvez faire cette semaine qui va dans son sens.",
        prompt_en: "Choose ONE value and ONE small action you can do this week that aligns with it.",
      }
    ],
    key_message_fr: "Le stress ne disparaît pas toujours. Mais vous pouvez continuer à avancer vers ce qui compte.",
    key_message_en: "Stress doesn't always disappear. But you can keep moving toward what matters."
  },
  {
    number: 4,
    title_fr: "Prendre soin de soi",
    title_en: "Taking Care of Yourself",
    objective_fr: "Développer des comportements de soin de soi durables",
    objective_en: "Develop sustainable self-care behaviors",
    duration_min: 20,
    technique: "self_compassion_selfcare",
    description_fr: "Prendre soin de soi n'est pas de l'égoïsme. C'est la base qui permet de prendre soin des autres et de faire face au stress.",
    description_en: "Taking care of yourself is not selfish. It's the foundation that allows you to care for others and face stress.",
    exercises: [
      {
        id: "dwm_4_self_compassion",
        type: "reflection",
        title_fr: "La main sur le cœur",
        title_en: "Hand on heart",
        description_fr: "Posez une main sur votre cœur. Dites-vous : 'La souffrance fait partie de la vie. Je ne suis pas seul(e). Puissé-je être gentil(le) avec moi-même.'",
        description_en: "Place a hand on your heart. Say to yourself: 'Suffering is part of life. I am not alone. May I be kind to myself.'",
        duration_seconds: 120
      },
      {
        id: "dwm_4_routine",
        type: "planning",
        title_fr: "Ma routine de soin",
        title_en: "My care routine",
        prompt_fr: "Identifiez 3 choses simples que vous pouvez faire régulièrement pour prendre soin de vous (sommeil, repas, mouvement, nature, repos).",
        prompt_en: "Identify 3 simple things you can do regularly to take care of yourself (sleep, meals, movement, nature, rest).",
      }
    ],
    key_message_fr: "Se donner de la compassion n'est pas une faiblesse. C'est un acte de sagesse.",
    key_message_en: "Giving yourself compassion is not weakness. It's an act of wisdom."
  },
  {
    number: 5,
    title_fr: "Être présent — La pleine attention",
    title_en: "Being Present — Full Attention",
    objective_fr: "Intégrer la pleine conscience dans la vie quotidienne pour un mieux-être durable",
    objective_en: "Integrate mindfulness into daily life for lasting wellbeing",
    duration_min: 25,
    technique: "mindfulness_integration",
    description_fr: "Nous passons beaucoup de temps dans notre tête — planifier, ruminer. Être présent, c'est savourer ce qui se passe maintenant.",
    description_en: "We spend a lot of time in our heads — planning, ruminating. Being present means savoring what's happening now.",
    exercises: [
      {
        id: "dwm_5_mindful_activity",
        type: "mindfulness",
        title_fr: "Activité en pleine conscience",
        title_en: "Mindful activity",
        description_fr: "Choisissez une activité simple (manger, marcher, faire la vaisselle). Faites-la en portant toute votre attention à ce que vous voyez, sentez, touchez. Si votre esprit part, ramenez-le doucement.",
        description_en: "Choose a simple activity (eating, walking, doing dishes). Do it while bringing full attention to what you see, feel, touch. If your mind wanders, gently bring it back.",
        duration_seconds: 300
      },
      {
        id: "dwm_5_integration",
        type: "planning",
        title_fr: "Mon plan d'intégration",
        title_en: "My integration plan",
        prompt_fr: "Parmi toutes les techniques apprises (ancrage, détachement, valeurs, soin de soi, pleine conscience), lesquelles vous ont le plus aidé ? Comment allez-vous les intégrer à votre quotidien ?",
        prompt_en: "Among all the techniques learned (grounding, unhooking, values, self-care, mindfulness), which helped you most? How will you integrate them into your daily life?",
      }
    ],
    key_message_fr: "Vous avez maintenant une boîte à outils complète. Utilisez-la. Revenez-y. Elle est à vous.",
    key_message_en: "You now have a complete toolkit. Use it. Return to it. It belongs to you."
  }
];

export const PROGRAMS_META = {
  step_by_step: {
    key: "step_by_step",
    title_fr: "Step-by-Step",
    title_en: "Step-by-Step",
    subtitle_fr: "Programme OMS contre la dépression",
    subtitle_en: "WHO Programme for Depression",
    description_fr: "Un programme guidé de 5 sessions pour comprendre et traiter la dépression. Basé sur l'activation comportementale, validé par des essais cliniques randomisés dans plusieurs pays.",
    description_en: "A guided 5-session program to understand and treat depression. Based on behavioural activation, validated by randomized controlled trials across multiple countries.",
    duration_weeks: 5,
    total_sessions: 5,
    target: "depression",
    color: "from-blue-500 to-indigo-600",
    lightColor: "from-blue-50 to-indigo-50",
    icon: "🌱",
    min_score: 3,
    who_validated: true,
    sessions: STEP_BY_STEP_SESSIONS
  },
  doing_what_matters: {
    key: "doing_what_matters",
    title_fr: "Faire ce qui compte",
    title_en: "Doing What Matters",
    subtitle_fr: "Programme OMS pour le stress et l'anxiété",
    subtitle_en: "WHO Programme for Stress & Anxiety",
    description_fr: "Un programme de 5 sessions pour gérer le stress et l'anxiété avec des techniques issues de la thérapie d'acceptation et d'engagement (ACT). Conçu pour les situations d'adversité.",
    description_en: "A 5-session program to manage stress and anxiety with techniques from Acceptance and Commitment Therapy (ACT). Designed for situations of adversity.",
    duration_weeks: 5,
    total_sessions: 5,
    target: "stress_anxiety",
    color: "from-teal-500 to-emerald-600",
    lightColor: "from-teal-50 to-emerald-50",
    icon: "🌿",
    min_score: 3,
    who_validated: true,
    sessions: DOING_WHAT_MATTERS_SESSIONS
  }
};

export const TRIAGE_QUESTIONS = [
  {
    id: "phq4_q1",
    domain: "depression",
    text_fr: "Au cours des 2 dernières semaines, avez-vous eu peu d'intérêt ou de plaisir à faire des choses ?",
    text_en: "Over the last 2 weeks, have you had little interest or pleasure in doing things?",
    options_fr: ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    options_en: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: "phq4_q2",
    domain: "depression",
    text_fr: "Au cours des 2 dernières semaines, vous êtes-vous senti(e) déprimé(e), sans espoir ?",
    text_en: "Over the last 2 weeks, have you felt down, depressed, or hopeless?",
    options_fr: ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    options_en: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: "phq4_q3",
    domain: "anxiety",
    text_fr: "Au cours des 2 dernières semaines, vous êtes-vous senti(e) nerveux/nerveuse, anxieux/anxieuse ?",
    text_en: "Over the last 2 weeks, have you felt nervous, anxious, or on edge?",
    options_fr: ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    options_en: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: "phq4_q4",
    domain: "anxiety",
    text_fr: "Au cours des 2 dernières semaines, n'avez-vous pas pu vous arrêter de vous inquiéter ou contrôler vos inquiétudes ?",
    text_en: "Over the last 2 weeks, have you been unable to stop or control worrying?",
    options_fr: ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    options_en: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  }
];

export function computeTriage(answers) {
  const total = answers.reduce((s, v) => s + v, 0);
  const depression = answers[0] + answers[1];
  const anxiety = answers[2] + answers[3];

  let severity;
  if (total <= 2) severity = "minimal";
  else if (total <= 5) severity = "mild";
  else if (total <= 8) severity = "moderate";
  else severity = "severe";

  let recommended;
  if (total <= 2) recommended = "none";
  else if (severity === "severe") recommended = "professional_referral";
  else if (depression >= anxiety && depression >= 3) recommended = "step_by_step";
  else if (anxiety >= depression && anxiety >= 3) recommended = "doing_what_matters";
  else recommended = "both";

  return {
    total_score: total,
    depression_subscale: depression,
    anxiety_subscale: anxiety,
    severity,
    recommended_program: recommended
  };
}