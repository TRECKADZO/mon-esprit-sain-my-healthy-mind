/**
 * Parcours guidé « Mieux gérer mon anxiété » — 7 jours.
 * Format compatible avec SessionPlayer (séances numérotées + exercices).
 * Ton simple, concret, adapté à un usage mobile et à une connexion faible.
 */

const day1 = {
  number: 1,
  title_fr: "Comprendre mon anxiété",
  title_en: "Understanding my anxiety",
  objective_fr: "Reconnaître ce qu'est l'anxiété et repérer une situation qui la déclenche.",
  objective_en: "Recognise what anxiety is and spot one situation that triggers it.",
  duration_min: 12,
  lesson_fr: [
    "L'anxiété est une réaction normale : c'est votre corps qui se prépare à faire face à un danger ou à une inquiétude. Elle devient gênante quand elle arrive trop souvent, trop fort, ou même quand il n'y a pas de danger réel.",
    "Le stress est souvent lié à une situation précise (un examen, une dispute) et baisse quand la situation se règle. L'anxiété, elle, peut rester après : les pensées continuent de tourner et le corps reste en alerte.",
    "Vous n'êtes ni faible, ni « fou ». Votre corps essaie de vous protéger, mais il se trompe parfois de moment. Comprendre ce mécanisme, c'est déjà commencer à le calmer."
  ],
  lesson_en: [
    "Anxiety is a normal reaction: your body getting ready to face a danger or a worry. It becomes a problem when it comes too often, too strongly, or even when there is no real danger.",
    "Stress is usually tied to a specific situation (an exam, an argument) and eases when it passes. Anxiety can stay afterwards: thoughts keep spinning and the body stays on alert.",
    "You are not weak, and you are not « crazy ». Your body is trying to protect you, but sometimes it gets the timing wrong. Understanding this is already the start of calming it."
  ],
  exercises: [
    {
      id: "a7_d1_scale",
      type: "scale",
      title_fr: "Mini auto-évaluation",
      title_en: "Quick self-check",
      prompt_fr: "En ce moment, à quel point vous sentez-vous anxieux(se) ?",
      prompt_en: "Right now, how anxious do you feel?",
      hint_fr: "1 = calme · 10 = très anxieux(se)",
      hint_en: "1 = calm · 10 = very anxious"
    },
    {
      id: "a7_d1_situation",
      type: "reflection",
      title_fr: "Une situation de ma journée",
      title_en: "A situation from my day",
      prompt_fr: "Notez une situation de la journée qui vous a rendu anxieux(se) : où étiez-vous, que s'est-il passé, qu'avez-vous ressenti dans le corps ?",
      prompt_en: "Write down one situation today that made you anxious: where were you, what happened, what did you feel in your body?"
    }
  ],
  key_message_fr: "Nommer ce que je ressens, c'est déjà reprendre un peu de contrôle.",
  key_message_en: "Naming what I feel is already taking back some control."
};

const day2 = {
  number: 2,
  title_fr: "Observer sans juger",
  title_en: "Observing without judging",
  objective_fr: "Repérer les signes de l'anxiété dans le corps et les observer sans jugement.",
  objective_en: "Notice the signs of anxiety in your body and observe them without judgement.",
  duration_min: 12,
  lesson_fr: [
    "L'anxiété se manifeste à trois endroits : le corps (cœur qui bat vite, ventre serré, épaules tendues), les pensées (« et si… ») et les émotions (peur, irritation, impatience).",
    "Souvent, on essaie de chasser ces sensations, et elles reviennent plus fort. Une autre voie est possible : observer, simplement remarquer, sans se juger.",
    "Ce scan corporel de 3 minutes vous apprend à repérer les signes tôt, avant que l'anxiété ne prenne toute la place."
  ],
  lesson_en: [
    "Anxiety shows up in three places: the body (fast heartbeat, tight stomach, tense shoulders), thoughts (« what if… ») and emotions (fear, irritability, impatience).",
    "We often try to push these sensations away, and they come back stronger. There is another way: observing, simply noticing, without judging.",
    "This 3-minute body scan trains you to notice the signs early, before anxiety takes up all the space."
  ],
  exercises: [
    {
      id: "a7_d2_scan",
      type: "timed_guide",
      title_fr: "Scan corporel guidé (3 min)",
      title_en: "Guided body scan (3 min)",
      description_fr: "Installez-vous, puis laissez-vous guider. Vous pouvez activer la voix en haut du guide.",
      description_en: "Get comfortable, then let yourself be guided. You can turn the voice on at the top of the guide.",
      steps: [
        {
          fr: "Asseyez-vous confortablement, les pieds au sol. Fermez les yeux si vous le pouvez. Respirez normalement.",
          en: "Sit comfortably, feet on the floor. Close your eyes if you can. Breathe normally.",
          seconds: 30
        },
        {
          fr: "Portez votre attention sur vos pieds. Sentez le contact avec le sol, la chaleur, peut-être des picotements. Sans juger, juste remarquer.",
          en: "Bring your attention to your feet. Feel the contact with the floor, the warmth, maybe tingling. No judging, just noticing.",
          seconds: 45
        },
        {
          fr: "Montez doucement vers les jambes, puis le ventre et la poitrine. Remarquez ce qui est tendu, ce qui est calme. Laissez le ventre se gonfler à l'inspiration.",
          en: "Move slowly up to your legs, then your belly and chest. Notice what is tense, what is calm. Let your belly expand as you breathe in.",
          seconds: 60
        },
        {
          fr: "Continuez vers les épaules, la mâchoire et le front. Relâchez ce qui peut l'être : les épaules descendent, la mâchoire se desserre.",
          en: "Continue to your shoulders, jaw and forehead. Release what can be released: shoulders drop, jaw softens.",
          seconds: 45
        },
        {
          fr: "Prenez une grande respiration. Remarquez votre corps entier, ici, maintenant. Ouvrez les yeux doucement.",
          en: "Take one deep breath. Notice your whole body, here, now. Open your eyes gently.",
          seconds: 30
        }
      ]
    },
    {
      id: "a7_d2_notes",
      type: "reflection",
      title_fr: "Ce que j'ai remarqué",
      title_en: "What I noticed",
      prompt_fr: "Qu'avez-vous remarqué dans votre corps pendant le scan ? Une zone tendue, une zone plus détendue ?",
      prompt_en: "What did you notice in your body during the scan? A tense area, a more relaxed one?"
    }
  ],
  key_message_fr: "Observer n'est pas juger. Remarquer suffit pour commencer à se calmer.",
  key_message_en: "Observing is not judging. Noticing is enough to begin calming down."
};

const day3 = {
  number: 3,
  title_fr: "Réguler mon souffle",
  title_en: "Steadying my breath",
  objective_fr: "Utiliser la respiration lente pour calmer le corps en quelques minutes.",
  objective_en: "Use slow breathing to calm your body in a few minutes.",
  duration_min: 12,
  lesson_fr: [
    "Quand vous êtes anxieux(se), la respiration devient courte et rapide. C'est une réaction automatique du corps, pas un manque de volonté.",
    "Ralentir la respiration, surtout l'expiration, envoie un signal de calme au cerveau : le cœur ralentit, les muscles se relâchent. C'est l'un des moyens les plus rapides d'apaiser le corps, partout, sans matériel.",
    "La respiration 4-6 : inspirez 4 secondes, puis expirez 6 secondes. L'expiration plus longue que l'inspiration est la clé."
  ],
  lesson_en: [
    "When you are anxious, your breathing becomes short and fast. That is an automatic body reaction, not a lack of willpower.",
    "Slowing your breathing, especially the out-breath, sends a calm signal to the brain: the heart slows, muscles relax. It is one of the fastest ways to settle the body, anywhere, with no equipment.",
    "4-6 breathing: breathe in for 4 seconds, then out for 6 seconds. The out-breath being longer than the in-breath is the key."
  ],
  exercises: [
    {
      id: "a7_d3_breathing",
      type: "breathing",
      title_fr: "Respiration lente (3 min)",
      title_en: "Slow breathing (3 min)",
      description_fr: "Suivez le cercle : inspirez, retenez brièvement, puis expirez plus longtemps. Si vous êtes étourdi(e), respirez normalement quelques instants.",
      description_en: "Follow the circle: breathe in, hold briefly, then breathe out for longer. If you feel dizzy, breathe normally for a moment.",
      duration_seconds: 180
    },
    {
      id: "a7_d3_after",
      type: "reflection",
      title_fr: "Après la respiration",
      title_en: "After breathing",
      prompt_fr: "Qu'est-ce qui a changé dans votre corps ou dans vos pensées après cet exercice ?",
      prompt_en: "What changed in your body or your thoughts after this exercise?"
    }
  ],
  key_message_fr: "Votre souffle est un outil toujours avec vous, même sans réseau.",
  key_message_en: "Your breath is a tool that is always with you, even without a network."
};

const day4 = {
  number: 4,
  title_fr: "Calmer mon mental",
  title_en: "Calming my mind",
  objective_fr: "Repérer une pensée anxieuse et la reformuler avec plus de justesse.",
  objective_en: "Spot an anxious thought and reframe it more fairly.",
  duration_min: 12,
  lesson_fr: [
    "Une pensée anxieuse ressemble souvent à une question sans fin : « et si j'échoue ? et si on me juge ? ». Plus on essaie de la repousser, plus elle revient.",
    "On peut apprendre à prendre de la distance : au lieu de croire la pensée, on la remarque. « J'ai la pensée que je vais échouer » n'est pas la même chose que « je vais échouer ».",
    "Reformuler ne veut pas dire se mentir. C'est chercher une version plus juste et plus utile, celle qu'on dirait à un ami."
  ],
  lesson_en: [
    "An anxious thought often looks like an endless question: « what if I fail? what if they judge me? ». The more you push it away, the more it returns.",
    "You can learn to step back: instead of believing the thought, you notice it. « I am having the thought that I will fail » is not the same as « I will fail ».",
    "Reframing is not lying to yourself. It is looking for a version that is fairer and more useful, the one you would say to a friend."
  ],
  exercises: [
    {
      id: "a7_d4_thought",
      type: "reflection",
      title_fr: "Ma pensée anxieuse",
      title_en: "My anxious thought",
      prompt_fr: "Écrivez la pensée qui vous inquiète le plus en ce moment, exactement comme elle arrive.",
      prompt_en: "Write the thought that worries you most right now, exactly as it arrives."
    },
    {
      id: "a7_d4_reframe",
      type: "cognitive",
      title_fr: "Je la mets à distance",
      title_en: "Stepping back from it",
      prompt_fr: "Relisez-la en ajoutant « Je remarque que j'ai la pensée que… ». Puis écrivez une version plus juste : que diriez-vous à un ami dans la même situation ?",
      prompt_en: "Read it again adding « I notice I am having the thought that… ». Then write a fairer version: what would you say to a friend in the same situation?"
    }
  ],
  key_message_fr: "Je ne suis pas mes pensées. Je peux les regarder passer.",
  key_message_en: "I am not my thoughts. I can watch them pass."
};

const day5 = {
  number: 5,
  title_fr: "Agir malgré la peur",
  title_en: "Acting despite fear",
  objective_fr: "Choisir une petite action évitée et prévoir de la réaliser.",
  objective_en: "Choose one small avoided action and plan to do it.",
  duration_min: 12,
  lesson_fr: [
    "Quand une situation fait peur, on a envie de l'éviter. Sur le moment, ça soulage. Mais chaque évitement apprend au cerveau que la situation est vraiment dangereuse, et l'anxiété grandit.",
    "La solution n'est pas d'affronter tout d'un coup, mais de faire un tout petit pas, répété. C'est ce qui réapprend au cerveau que ça se passe mieux que prévu.",
    "Choisissez une action si petite qu'elle paraît presque trop facile. C'est exactement ce qu'il faut."
  ],
  lesson_en: [
    "When something feels frightening, we want to avoid it. It brings relief at that moment. But every avoidance teaches the brain that the situation really is dangerous, and anxiety grows.",
    "The answer is not to face everything at once, but to take one very small step, repeated. That is what teaches the brain that things go better than expected.",
    "Choose an action so small it almost feels too easy. That is exactly right."
  ],
  exercises: [
    {
      id: "a7_d5_avoided",
      type: "reflection",
      title_fr: "Une petite chose que j'évite",
      title_en: "One small thing I avoid",
      prompt_fr: "Quelle petite chose évitez-vous à cause de l'anxiété ? (appeler quelqu'un, poser une question, sortir, répondre à un message…)",
      prompt_en: "What small thing do you avoid because of anxiety? (calling someone, asking a question, going out, replying to a message…)"
    },
    {
      id: "a7_d5_step",
      type: "planning",
      title_fr: "Mon premier pas",
      title_en: "My first step",
      prompt_fr: "Décrivez une version très petite et faisable : quoi, quand, où, avec qui ?",
      prompt_en: "Describe a very small, doable version: what, when, where, with whom?"
    }
  ],
  key_message_fr: "Chaque petit pas réalisé est une preuve que je peux avancer malgré la peur.",
  key_message_en: "Every small step taken is proof that I can move forward despite fear."
};

const day6 = {
  number: 6,
  title_fr: "Prendre soin de mon corps",
  title_en: "Taking care of my body",
  objective_fr: "Choisir une petite habitude de santé qui réduit l'anxiété.",
  objective_en: "Choose one small healthy habit that reduces anxiety.",
  duration_min: 12,
  lesson_fr: [
    "Le corps et l'esprit sont liés. Le manque de sommeil, l'immobilité, les repas sautés et trop de café augmentent la sensation d'anxiété.",
    "Pas besoin de tout changer. Une seule petite habitude tenue quelques jours fait déjà une différence : se coucher un peu plus tôt, marcher 10 minutes, boire de l'eau, éviter le café après 16 h.",
    "Choisissez une habitude réaliste pour votre quotidien, pas la plus impressionnante."
  ],
  lesson_en: [
    "Body and mind are linked. Too little sleep, sitting still, skipped meals and too much coffee all increase the feeling of anxiety.",
    "You do not need to change everything. One small habit kept for a few days already makes a difference: going to bed a little earlier, walking 10 minutes, drinking water, avoiding coffee after 4 pm.",
    "Choose a habit that fits your real daily life, not the most impressive one."
  ],
  exercises: [
    {
      id: "a7_d6_habit",
      type: "reflection",
      title_fr: "Mon habitude",
      title_en: "My habit",
      prompt_fr: "Quelle petite habitude allez-vous mettre en place cette semaine ? Soyez précis(e).",
      prompt_en: "Which small habit will you put in place this week? Be specific."
    },
    {
      id: "a7_d6_reminder",
      type: "planning",
      title_fr: "Mon rappel",
      title_en: "My reminder",
      prompt_fr: "Comment allez-vous vous en souvenir ? (alarme, un proche, un mot affiché, un moment fixe de la journée)",
      prompt_en: "How will you remember it? (alarm, someone close, a note on the wall, a fixed moment of the day)"
    }
  ],
  key_message_fr: "Prendre soin de mon corps, c'est aussi prendre soin de mon esprit.",
  key_message_en: "Taking care of my body is also taking care of my mind."
};

const day7 = {
  number: 7,
  title_fr: "Faire le point & continuer",
  title_en: "Looking back & moving on",
  objective_fr: "Faire le bilan de la semaine et choisir les outils à garder.",
  objective_en: "Review the week and choose the tools to keep.",
  duration_min: 15,
  lesson_fr: [
    "Vous avez traversé 7 jours. Ce n'est pas magique : l'anxiété ne disparaît pas en une semaine. Mais vous avez maintenant des outils et une meilleure connaissance de vous.",
    "Les jours difficiles reviendront. Ce n'est pas un échec : c'est normal. L'important est de savoir quoi faire quand ça arrive.",
    "Si l'anxiété vous empêche de travailler, de dormir ou de sortir, parlez-en à un professionnel. Demander de l'aide est une force, pas une faiblesse."
  ],
  lesson_en: [
    "You have been through 7 days. It is not magic: anxiety does not disappear in a week. But you now have tools and you know yourself a little better.",
    "Hard days will come back. That is not failure: it is normal. What matters is knowing what to do when it happens.",
    "If anxiety stops you from working, sleeping or going out, talk to a professional. Asking for help is strength, not weakness."
  ],
  exercises: [
    {
      id: "a7_d7_review",
      type: "reflection",
      title_fr: "Mon bilan",
      title_en: "My review",
      prompt_fr: "Qu'est-ce qui a changé en 7 jours ? Qu'avez-vous appris sur vous ?",
      prompt_en: "What has changed in 7 days? What did you learn about yourself?"
    },
    {
      id: "a7_d7_tools",
      type: "planning",
      title_fr: "Mes 2 outils à garder",
      title_en: "My 2 tools to keep",
      prompt_fr: "Choisissez 2 outils (respiration, scan corporel, reformulation, petits pas, habitude de vie) et notez quand vous les utiliserez.",
      prompt_en: "Choose 2 tools (breathing, body scan, reframing, small steps, a healthy habit) and write when you will use them."
    }
  ],
  key_message_fr: "Je repars avec des outils. Je peux y revenir quand j'en ai besoin.",
  key_message_en: "I leave with tools. I can come back to them whenever I need."
};

export const ANXIETY_JOURNEY = {
  key: "anxiety_7days",
  title_fr: "Mieux gérer mon anxiété",
  title_en: "Managing my anxiety better",
  subtitle_fr: "Parcours guidé de 7 jours",
  subtitle_en: "7-day guided journey",
  description_fr:
    "Un thème par jour, un exercice court. Pour comprendre votre anxiété et découvrir des outils simples à utiliser partout, même avec une connexion faible.",
  description_en:
    "One theme per day, one short exercise. To understand your anxiety and learn simple tools you can use anywhere, even on a weak connection.",
  total_sessions: 7,
  tools_exercise_id: "a7_d7_tools",
  color: "from-amber-500 to-orange-600",
  theme: {
    page: "from-amber-50 via-orange-50 to-rose-50",
    hero: "from-amber-500 via-orange-500 to-rose-500",
    button: "from-amber-500 to-orange-600",
    bar: "from-amber-400 to-orange-500",
    soft: "border-amber-100",
    chip: "bg-amber-100 text-amber-700",
    text: "text-amber-700",
    ring: "border-amber-300 bg-amber-50",
    card: "border-amber-200 bg-amber-50",
    cardText: "text-amber-900"
  },
  sessions: [day1, day2, day3, day4, day5, day6, day7]
};