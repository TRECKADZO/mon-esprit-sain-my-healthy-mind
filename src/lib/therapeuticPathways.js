import { Zap, Moon, Brain, Award, Heart, Target } from "lucide-react";

/**
 * Parcours thérapeutiques prédéfinis.
 * Contenu éducatif structuré : description longue, public cible, objectifs,
 * données probantes et références scientifiques vérifiables (DOI ou lien officiel).
 * Les étapes sont copiées dans l'entité PathwayStep au démarrage du parcours.
 */

const OMS_TROUBLES_MENTAUX = {
  authors: "Organisation mondiale de la santé (OMS)",
  year: 2022,
  title: "Troubles mentaux : aide-mémoire",
  source: "OMS, Genève",
  url: "https://www.who.int/fr/news-room/fact-sheets/detail/mental-disorders",
};

const OMS_STRESS = {
  authors: "Organisation mondiale de la santé (OMS)",
  year: 2013,
  title: "Guidelines for the management of conditions specifically related to stress",
  source: "OMS, Genève",
  url: "https://www.who.int/publications/i/item/9789241505406",
};

const GOYAL_2014 = {
  authors: "Goyal M, Singh S, Sibinga EMS, et al.",
  year: 2014,
  title:
    "Meditation programs for psychological stress and well-being: a systematic review and meta-analysis",
  source: "JAMA Internal Medicine, 174(3), 357-368",
  doi: "10.1001/jamainternmed.2013.13018",
};

const CRASKE_2014 = {
  authors: "Craske MG, Treanor M, Conway CC, Zbozinek T, Vervliet B",
  year: 2014,
  title: "Maximizing exposure therapy: an inhibitory learning approach",
  source: "Behaviour Research and Therapy, 58, 10-23",
  doi: "10.1016/j.brat.2014.04.006",
};

export const predefinedPathways = [
  {
    key: "stress-management",
    title_fr: "Maîtrise du Stress",
    title_en: "Stress Mastery",
    tagline_fr: "Comprendre et réguler le stress au quotidien",
    tagline_en: "Understand and regulate daily stress",
    description_fr:
      "Le stress n'est pas l'ennemi : c'est une réponse d'adaptation qui devient problématique lorsqu'elle s'installe et que la récupération ne suffit plus. Ce parcours de 4 semaines vous apprend à repérer vos signaux d'alerte, à faire redescendre l'activation physiologique par la respiration lente, à nuancer les pensées qui amplifient la pression, puis à construire une récupération réaliste. Les outils proposés s'appuient sur la thérapie cognitivo-comportementale et sur les recommandations de l'OMS pour les troubles liés au stress.",
    description_en:
      "Stress is not the enemy: it is an adaptive response that becomes a problem when it settles in and recovery no longer keeps up. Over 4 weeks you learn to spot your warning signals, lower physiological arousal with slow breathing, balance the thoughts that amplify pressure, and build realistic recovery. The tools come from cognitive behavioural therapy and WHO guidance for stress-related conditions.",
    category: "stress",
    difficulty: "beginner",
    duration_weeks: 4,
    cadence_fr: "4 semaines, 2 séances de 10 à 20 minutes par semaine",
    cadence_en: "4 weeks, 2 sessions of 10 to 20 minutes per week",
    icon: Zap,
    gradient: "from-orange-400 to-red-500",
    audience_fr: [
      "Vous vous sentez tendu, irritable ou épuisé la plupart des jours",
      "Vous avez du mal à récupérer après le travail ou les conflits",
      "Vous cherchez des outils concrets, utilisables tout de suite",
    ],
    audience_en: [
      "You feel tense, irritable or drained most days",
      "You struggle to recover after work or conflict",
      "You want concrete tools you can use right away",
    ],
    objectives_fr: [
      "Identifier vos trois principaux déclencheurs et vos signaux corporels",
      "Pratiquer une respiration lente à environ 6 cycles par minute",
      "Reformuler une pensée stressante à l'aide d'un journal de pensées",
      "Installer deux temps de récupération dans votre journée",
    ],
    objectives_en: [
      "Identify your three main triggers and your bodily signals",
      "Practise slow breathing at about 6 cycles per minute",
      "Reframe a stressful thought using a thought record",
      "Build two recovery moments into your day",
    ],
    evidence_fr: [
      "Les programmes de méditation et de relaxation réduisent l'anxiété et la détresse avec des tailles d'effet faibles à modérées (environ 0,3) dans une méta-analyse de 47 essais randomisés (Goyal et al., 2014).",
      "La respiration lente, proche de 6 cycles par minute, augmente l'activité parasympathique et la variabilité de la fréquence cardiaque (Zaccaro et al., 2018).",
      "L'OMS recommande les interventions psychologiques structurées, dont la TCC et la gestion du stress, pour les troubles liés au stress (OMS, 2013).",
    ],
    evidence_en: [
      "Meditation and relaxation programmes reduce anxiety and distress with small to moderate effect sizes (about 0.3) in a meta-analysis of 47 randomised trials (Goyal et al., 2014).",
      "Slow breathing at about 6 cycles per minute increases parasympathetic activity and heart rate variability (Zaccaro et al., 2018).",
      "WHO recommends structured psychological interventions, including CBT and stress management, for stress-related conditions (WHO, 2013).",
    ],
    safety_fr:
      "Si le stress s'accompagne d'une tristesse persistante, d'attaques de panique ou de pensées suicidaires, consultez un professionnel sans attendre.",
    safety_en:
      "If stress comes with persistent low mood, panic attacks or thoughts of suicide, seek professional help without delay.",
    references: [
      GOYAL_2014,
      {
        authors: "Zaccaro A, Piarulli A, Laurino M, et al.",
        year: 2018,
        title:
          "How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing",
        source: "Frontiers in Human Neuroscience, 12, 353",
        doi: "10.3389/fnhum.2018.00353",
      },
      OMS_STRESS,
    ],
    steps: [
      {
        title_fr: "Comprendre le stress",
        title_en: "Understanding stress",
        description_fr:
          "Distinguer le stress aigu, utile, du stress chronique qui épuise, et repérer vos signaux personnels.",
        description_en:
          "Tell apart useful acute stress from exhausting chronic stress, and identify your personal signals.",
        type: "education",
        duration: 15,
        instructions_fr: [
          "Le stress est une réponse d'adaptation : le corps mobilise de l'énergie face à une demande perçue comme supérieure à ses ressources.",
          "Il devient problématique quand il dure : troubles du sommeil, tension musculaire, irritabilité, difficultés de concentration.",
          "Notez trois situations déclenchantes de la semaine et, pour chacune, ce qui était en jeu (image de soi, sécurité, charge de travail).",
          "Évaluez l'intensité ressentie de 0 à 10 et repérez vos signaux corporels : mâchoires, épaules, respiration, ventre.",
        ],
        instructions_en: [
          "Stress is an adaptive response: the body mobilises energy when a demand exceeds the resources it perceives.",
          "It becomes a problem when it lasts: poor sleep, muscle tension, irritability, trouble concentrating.",
          "Write down three triggering situations this week and, for each, what was at stake (self-image, safety, workload).",
          "Rate the intensity from 0 to 10 and note your bodily signals: jaw, shoulders, breathing, stomach.",
        ],
      },
      {
        title_fr: "Respiration lente",
        title_en: "Slow breathing",
        description_fr:
          "Faire redescendre l'activation physiologique en quelques minutes, avec une cadence proche de 6 respirations par minute.",
        description_en:
          "Lower physiological arousal in a few minutes, at a pace close to 6 breaths per minute.",
        type: "practice",
        duration: 10,
        instructions_fr: [
          "Installez-vous assis, dos soutenu, épaules relâchées, sans chercher à respirer profondément.",
          "Inspirez par le nez environ 4 secondes, puis expirez lentement environ 6 secondes : l'expiration plus longue que l'inspiration favorise le ralentissement.",
          "Pratiquez 5 minutes, deux fois par jour, à des moments plutôt calmes (le but est d'entraîner le réflexe, pas seulement de gérer la crise).",
          "Notez l'intensité de votre tension avant et après, de 0 à 10, pour vérifier l'effet chez vous.",
        ],
        instructions_en: [
          "Sit with your back supported and shoulders relaxed, without forcing a deep breath.",
          "Inhale through the nose for about 4 seconds, then exhale slowly for about 6: a longer exhale than inhale favours slowing down.",
          "Practise for 5 minutes, twice a day, at fairly calm moments (the point is to train the reflex, not only to handle a crisis).",
          "Rate your tension before and after, from 0 to 10, to check the effect for you.",
        ],
      },
      {
        title_fr: "Gérer ses pensées",
        title_en: "Managing thoughts",
        description_fr:
          "Repérer les pensées qui amplifient la pression et les nuancer avec un journal de pensées.",
        description_en:
          "Spot the thoughts that amplify pressure and balance them with a thought record.",
        type: "reflection",
        duration: 20,
        instructions_fr: [
          "Écrivez la situation, puis la pensée qui est venue le plus vite, mot pour mot.",
          "Cherchez deux faits qui soutiennent cette pensée et deux faits qui la nuancent.",
          "Reformulez-la de façon réaliste : ni positive à tout prix, ni dramatique.",
          "Terminez par une action concrète et réalisable dans les 24 heures.",
        ],
        instructions_en: [
          "Write the situation, then the thought that came fastest, word for word.",
          "Find two facts that support the thought and two that qualify it.",
          "Rewrite it realistically: neither forced positivity nor catastrophe.",
          "Finish with one concrete action you can take within 24 hours.",
        ],
      },
      {
        title_fr: "Récupération et limites",
        title_en: "Recovery and limits",
        description_fr:
          "Le stress chronique se construit souvent sur une absence de récupération, pas seulement sur la charge.",
        description_en:
          "Chronic stress is often built on missing recovery, not only on workload.",
        type: "practice",
        duration: 15,
        instructions_fr: [
          "Choisissez deux moments de récupération réalistes dans la journée : une marche, une pause sans écran, un étirement.",
          "Protégez le sommeil : heure de lever régulière et écrans coupés avant le coucher.",
          "Identifiez une demande que vous pouvez refuser, reporter ou négocier cette semaine.",
          "Notez ce que vous avez réellement récupéré, plutôt que ce que vous auriez dû faire.",
        ],
        instructions_en: [
          "Choose two realistic recovery moments in your day: a walk, a screen-free break, stretching.",
          "Protect sleep: a regular wake-up time and screens off before bed.",
          "Identify one demand you can decline, postpone or renegotiate this week.",
          "Note what you actually recovered, rather than what you should have done.",
        ],
      },
      {
        title_fr: "Mon plan anti-stress",
        title_en: "My anti-stress plan",
        description_fr: "Consolider ce qui fonctionne pour vous en une routine simple et tenable.",
        description_en: "Consolidate what works for you into a simple, sustainable routine.",
        type: "checkin",
        duration: 15,
        instructions_fr: [
          "Choisissez les deux techniques qui ont eu le plus d'effet sur votre niveau de tension.",
          "Associez-les à un déclencheur fixe : après le café, avant de démarrer le travail, au retour à la maison.",
          "Prévoyez quoi faire si la semaine déraille : une version minimale de 2 minutes suffit.",
          "Évaluez votre stress moyen de la semaine et comparez-le à votre niveau de départ.",
        ],
        instructions_en: [
          "Pick the two techniques that most lowered your tension.",
          "Attach them to a fixed trigger: after coffee, before starting work, on getting home.",
          "Plan for a bad week: a minimal 2-minute version is enough.",
          "Rate your average stress this week and compare it with your starting level.",
        ],
      },
    ],
  },
  {
    key: "sleep-improvement",
    title_fr: "Sommeil Réparateur",
    title_en: "Restorative Sleep",
    tagline_fr: "Retrouver un sommeil régulier et réparateur",
    tagline_en: "Rebuild regular, restorative sleep",
    description_fr:
      "L'insomnie chronique concerne environ 10 % des adultes, et son traitement de première intention n'est pas médicamenteux : ce sont les thérapies cognitivo-comportementales de l'insomnie (TCC-I). Ce parcours de 3 semaines en reprend les composantes essentielles : régularité du rythme veille-sommeil, contrôle du stimulus, gestion de la pression du sommeil et hygiène de sommeil. Chaque séance dure 10 à 15 minutes, avec un agenda du sommeil à tenir en parallèle.",
    description_en:
      "Chronic insomnia affects around 10% of adults, and its first-line treatment is not medication: it is cognitive behavioural therapy for insomnia (CBT-I). This 3-week pathway follows its core components: a regular sleep-wake rhythm, stimulus control, sleep pressure management and sleep hygiene. Each session takes 10 to 15 minutes, with a sleep diary kept alongside.",
    category: "sleep",
    difficulty: "beginner",
    duration_weeks: 3,
    cadence_fr: "3 semaines, 2 séances de 10 à 15 minutes par semaine",
    cadence_en: "3 weeks, 2 sessions of 10 to 15 minutes per week",
    icon: Moon,
    gradient: "from-indigo-400 to-purple-500",
    audience_fr: [
      "Vous mettez plus de 30 minutes à vous endormir plusieurs nuits par semaine",
      "Votre sommeil est fragmenté et vous vous réveillez fatigué",
      "Vous voulez agir sur les comportements qui entretiennent l'insomnie",
    ],
    audience_en: [
      "You take more than 30 minutes to fall asleep several nights a week",
      "Your sleep is fragmented and you wake up tired",
      "You want to change the behaviours that maintain insomnia",
    ],
    objectives_fr: [
      "Fixer une heure de lever constante, week-end compris",
      "Appliquer la règle des 20 minutes passées éveillé au lit",
      "Tenir un agenda du sommeil pendant deux semaines",
      "Supprimer un facteur d'entretien : caféine tardive, écrans, sieste longue",
    ],
    objectives_en: [
      "Set a constant wake-up time, weekends included",
      "Apply the 20-minute rule when awake in bed",
      "Keep a sleep diary for two weeks",
      "Remove one maintaining factor: late caffeine, screens, long naps",
    ],
    evidence_fr: [
      "La TCC-I améliore la latence d'endormissement, le temps d'éveil nocturne et l'efficacité du sommeil, avec des bénéfices qui se maintiennent après la fin du traitement (Trauer et al., 2015).",
      "Le Collège américain des médecins recommande la TCC-I en première intention pour l'insomnie chronique de l'adulte (Qaseem et al., 2016).",
      "Les mesures d'hygiène de sommeil isolées ont un effet limité : elles sont utiles en complément des composantes comportementales (Irish et al., 2015).",
    ],
    evidence_en: [
      "CBT-I improves sleep onset latency, wake after sleep onset and sleep efficiency, with benefits maintained after treatment ends (Trauer et al., 2015).",
      "The American College of Physicians recommends CBT-I as first-line treatment for chronic insomnia in adults (Qaseem et al., 2016).",
      "Sleep hygiene measures alone have limited effect: they help alongside the behavioural components (Irish et al., 2015).",
    ],
    safety_fr:
      "Ronflements importants, pauses respiratoires, somnolence au volant ou insomnie de plus de trois mois nécessitent un avis médical.",
    safety_en:
      "Loud snoring, breathing pauses, sleepiness while driving or insomnia lasting more than three months need medical assessment.",
    references: [
      {
        authors: "Trauer JM, Qian MY, Doyle JS, Rajaratnam SMW, Cunnington D",
        year: 2015,
        title: "Cognitive behavioral therapy for chronic insomnia: a systematic review and meta-analysis",
        source: "Annals of Internal Medicine, 163(3), 191-204",
        doi: "10.7326/M14-2841",
      },
      {
        authors: "Qaseem A, Kansagara D, Forciea MA, Cooke M, Denberg TD",
        year: 2016,
        title:
          "Management of chronic insomnia disorder in adults: a clinical practice guideline from the American College of Physicians",
        source: "Annals of Internal Medicine, 165(2), 125-133",
        doi: "10.7326/M15-2175",
      },
      {
        authors: "Irish LA, Kline CE, Gunn HE, Buysse DJ, Hall MH",
        year: 2015,
        title:
          "The role of sleep hygiene in promoting public health: a review of empirical evidence",
        source: "Sleep Medicine Reviews, 22, 23-36",
        doi: "10.1016/j.smrv.2014.10.001",
      },
    ],
    steps: [
      {
        title_fr: "Comprendre son sommeil",
        title_en: "Understanding sleep",
        description_fr:
          "Deux mécanismes pilotent le sommeil : la pression de sommeil et l'horloge interne.",
        description_en:
          "Two mechanisms drive sleep: sleep pressure and the internal clock.",
        type: "education",
        duration: 15,
        instructions_fr: [
          "La pression de sommeil augmente avec le temps d'éveil : elle dépend de votre heure de lever autant que de votre heure de coucher.",
          "L'horloge interne est calée par la lumière : une exposition lumineuse le matin stabilise le rythme.",
          "Les adultes ont besoin en moyenne de 7 à 9 heures de sommeil par nuit, avec une variabilité individuelle réelle.",
          "Notez vos horaires réels des sept derniers jours, sans les corriger : c'est votre point de départ.",
        ],
        instructions_en: [
          "Sleep pressure builds with time awake: it depends on your wake-up time as much as your bedtime.",
          "The internal clock is set by light: morning daylight exposure stabilises the rhythm.",
          "Adults need on average 7 to 9 hours of sleep per night, with real individual variation.",
          "Note your actual schedule over the last seven days, without correcting it: that is your baseline.",
        ],
      },
      {
        title_fr: "Régularité et lumière",
        title_en: "Regularity and light",
        description_fr:
          "L'heure de lever est le levier le plus puissant pour recaler le rythme veille-sommeil.",
        description_en:
          "Wake-up time is the strongest lever for resetting the sleep-wake rhythm.",
        type: "practice",
        duration: 10,
        instructions_fr: [
          "Choisissez une heure de lever tenable sept jours sur sept, week-end compris.",
          "Exposez-vous à la lumière du jour dans l'heure qui suit le réveil, idéalement dehors.",
          "Décalez l'heure de coucher seulement quand la somnolence arrive, pas par habitude.",
          "Le soir, baissez l'intensité lumineuse une heure avant le coucher.",
        ],
        instructions_en: [
          "Choose a sustainable wake-up time, seven days a week, weekends included.",
          "Get daylight within an hour of waking, ideally outdoors.",
          "Move bedtime only when sleepiness arrives, not out of habit.",
          "In the evening, lower light intensity one hour before bed.",
        ],
      },
      {
        title_fr: "Hygiène du sommeil",
        title_en: "Sleep hygiene",
        description_fr:
          "Réduire les facteurs qui fragmentent le sommeil, sans en attendre un effet miracle.",
        description_en:
          "Reduce the factors that fragment sleep, without expecting a miracle.",
        type: "education",
        duration: 10,
        instructions_fr: [
          "La caféine a une demi-vie d'environ 5 à 6 heures : la dernière tasse idéalement avant 14 h.",
          "L'alcool facilite l'endormissement mais fragmente la seconde partie de nuit.",
          "Une chambre fraîche, sombre et calme (environ 18 à 20 °C) soutient le sommeil profond.",
          "La sieste est utile si elle reste courte (20 minutes) et en début d'après-midi.",
        ],
        instructions_en: [
          "Caffeine has a half-life of about 5 to 6 hours: ideally no cup after 2 pm.",
          "Alcohol speeds falling asleep but fragments the second half of the night.",
          "A cool, dark, quiet bedroom (around 18 to 20 °C) supports deep sleep.",
          "Naps help if they stay short (20 minutes) and early in the afternoon.",
        ],
      },
      {
        title_fr: "Contrôle du stimulus",
        title_en: "Stimulus control",
        description_fr:
          "Réapprendre au cerveau que le lit est un lieu de sommeil, pas d'éveil inquiet.",
        description_en:
          "Retrain the brain so the bed means sleep, not anxious wakefulness.",
        type: "practice",
        duration: 15,
        instructions_fr: [
          "Utilisez le lit uniquement pour dormir et pour l'intimité : pas de travail, pas d'écrans, pas de ruminations au lit.",
          "Si vous êtes éveillé depuis environ 20 minutes, levez-vous, restez dans une lumière tamisée et revenez quand la somnolence revient.",
          "Évitez de regarder l'heure la nuit : cela entretient l'anxiété de performance.",
          "Répétez la consigne chaque nuit : l'effet apparaît en une à deux semaines.",
        ],
        instructions_en: [
          "Use the bed only for sleep and intimacy: no work, no screens, no ruminating in bed.",
          "If you have been awake for about 20 minutes, get up, stay in dim light and return when sleepy.",
          "Avoid clock-watching at night: it feeds performance anxiety.",
          "Repeat this every night: the effect appears within one to two weeks.",
        ],
      },
      {
        title_fr: "Agenda du sommeil",
        title_en: "Sleep diary",
        description_fr:
          "Mesurer objectivement le sommeil, car la perception de l'insomnie est souvent plus sévère que la réalité.",
        description_en:
          "Measure sleep objectively, as perceived insomnia is often worse than the reality.",
        type: "checkin",
        duration: 10,
        instructions_fr: [
          "Chaque matin, notez l'heure de coucher, l'heure d'endormissement estimée, les réveils et l'heure de lever.",
          "Calculez le temps total de sommeil et l'efficacité du sommeil (temps dormi divisé par temps au lit).",
          "Comparez la semaine 2 à la semaine 1 : une efficacité qui monte indique que la démarche fonctionne.",
          "Si l'efficacité reste basse, discutez d'une restriction de temps au lit avec un professionnel.",
        ],
        instructions_en: [
          "Each morning, note bedtime, estimated sleep onset, awakenings and wake-up time.",
          "Compute total sleep time and sleep efficiency (time asleep divided by time in bed).",
          "Compare week 2 with week 1: rising efficiency shows the approach is working.",
          "If efficiency stays low, discuss sleep restriction with a professional.",
        ],
      },
    ],
  },
  {
    key: "mindfulness-basics",
    title_fr: "Pleine Conscience",
    title_en: "Mindfulness Basics",
    tagline_fr: "Entraîner l'attention au moment présent",
    tagline_en: "Train attention to the present moment",
    description_fr:
      "La pleine conscience consiste à porter attention à l'expérience présente, sans jugement. Ce n'est ni une relaxation ni une méthode pour vider l'esprit : c'est un entraînement de l'attention, dont les effets apparaissent avec la régularité. Ce parcours de 6 semaines s'inspire des programmes MBSR (réduction du stress par la pleine conscience) et MBCT (prévention de la rechute dépressive), en format court et progressif, sans performance à atteindre.",
    description_en:
      "Mindfulness means paying attention to the present experience without judging it. It is neither relaxation nor a way to empty the mind: it is attention training, and its effects appear with regularity. This 6-week pathway draws on the MBSR (mindfulness-based stress reduction) and MBCT (relapse prevention) programmes, in a short progressive format with no performance target.",
    category: "mindfulness",
    difficulty: "beginner",
    duration_weeks: 6,
    cadence_fr: "6 semaines, 10 minutes de pratique 4 jours par semaine",
    cadence_en: "6 weeks, 10 minutes of practice 4 days a week",
    icon: Brain,
    gradient: "from-purple-400 to-pink-500",
    audience_fr: [
      "Votre esprit est souvent ailleurs ou en rumination",
      "Vous cherchez une pratique courte, sans objectif de performance",
      "Vous avez déjà essayé la méditation sans parvenir à la régularité",
    ],
    audience_en: [
      "Your mind is often elsewhere or ruminating",
      "You want a short practice with no performance goal",
      "You have tried meditation before but could not keep it regular",
    ],
    objectives_fr: [
      "Pratiquer un scan corporel de 10 minutes, 4 jours par semaine",
      "Observer une pensée sans la suivre pendant 5 minutes",
      "Installer un ancrage quotidien : café, trajet, douche",
      "Repérer le moment où l'attention s'égare et la ramener sans se juger",
    ],
    objectives_en: [
      "Practise a 10-minute body scan, 4 days a week",
      "Observe a thought without following it for 5 minutes",
      "Set a daily anchor: coffee, commute, shower",
      "Notice when attention wanders and bring it back without self-criticism",
    ],
    evidence_fr: [
      "Les programmes de méditation réduisent l'anxiété, la dépression et la détresse avec des tailles d'effet faibles à modérées (Goyal et al., 2014).",
      "Le MBCT réduit le risque de rechute dépressive chez les personnes ayant connu trois épisodes dépressifs ou plus (Kuyken et al., 2016).",
      "Un entraînement court à la pleine conscience améliore la mémoire de travail et réduit l'errance mentale (Mrazek et al., 2013).",
    ],
    evidence_en: [
      "Meditation programmes reduce anxiety, depression and distress with small to moderate effect sizes (Goyal et al., 2014).",
      "MBCT reduces the risk of depressive relapse in people with three or more previous episodes (Kuyken et al., 2016).",
      "Brief mindfulness training improves working memory and reduces mind wandering (Mrazek et al., 2013).",
    ],
    safety_fr:
      "Après un traumatisme, l'observation prolongée des sensations peut être inconfortable : privilégiez des séances courtes et guidées.",
    safety_en:
      "After trauma, prolonged observation of body sensations can be uncomfortable: prefer short, guided sessions.",
    references: [
      GOYAL_2014,
      {
        authors: "Kuyken W, Warren FC, Taylor RS, et al.",
        year: 2016,
        title:
          "Efficacy of mindfulness-based cognitive therapy in prevention of depressive relapse: an individual patient data meta-analysis from randomized trials",
        source: "JAMA Psychiatry, 73(6), 565-574",
        doi: "10.1001/jamapsychiatry.2016.0076",
      },
      {
        authors: "Mrazek MD, Franklin MS, Phillips DT, Baird B, Schooler JW",
        year: 2013,
        title:
          "Mindfulness training improves working memory capacity and GRE performance while reducing mind wandering",
        source: "Psychological Science, 24(5), 776-781",
        doi: "10.1177/0956797612459659",
      },
    ],
    steps: [
      {
        title_fr: "Qu'est-ce que la pleine conscience",
        title_en: "What mindfulness is",
        description_fr:
          "Comprendre ce que l'on entraîne exactement, et ce que l'on n'essaie pas de faire.",
        description_en:
          "Understand what is being trained, and what is not being attempted.",
        type: "education",
        duration: 15,
        instructions_fr: [
          "Pleine conscience : porter attention intentionnellement à l'instant présent, sans juger ce qui apparaît.",
          "Le but n'est pas de vider l'esprit, mais de remarquer quand il s'égare et de revenir, autant de fois que nécessaire.",
          "Ce n'est pas une technique de relaxation : la détente est parfois un effet, jamais l'objectif.",
          "Choisissez un moment et un lieu stables pour les six prochaines semaines.",
        ],
        instructions_en: [
          "Mindfulness: intentionally paying attention to the present moment, without judging what appears.",
          "The aim is not to empty the mind but to notice when it wanders and return, as often as needed.",
          "It is not a relaxation technique: relaxation sometimes follows, but it is never the goal.",
          "Choose a stable time and place for the next six weeks.",
        ],
      },
      {
        title_fr: "Scan corporel",
        title_en: "Body scan",
        description_fr:
          "Parcourir le corps pour revenir au présent et reconnaître les sensations sans les interpréter.",
        description_en:
          "Move through the body to return to the present and recognise sensations without interpreting them.",
        type: "practice",
        duration: 10,
        instructions_fr: [
          "Allongé ou assis, portez l'attention sur les pieds, puis remontez lentement jusqu'à la tête.",
          "Nommez ce que vous ressentez : chaleur, tension, fourmillement, absence de sensation.",
          "Quand une pensée arrive, notez-la comme une pensée et revenez à la zone du corps en cours.",
          "Terminez par trois respirations naturelles et notez votre état général.",
        ],
        instructions_en: [
          "Lying or sitting, bring attention to the feet, then move slowly up to the head.",
          "Name what you feel: warmth, tension, tingling, absence of sensation.",
          "When a thought appears, note it as a thought and return to the current body area.",
          "Finish with three natural breaths and note your overall state.",
        ],
      },
      {
        title_fr: "Respiration et attention",
        title_en: "Breathing and attention",
        description_fr:
          "La respiration comme point d'ancrage mobile, utilisable partout, même en pleine journée.",
        description_en:
          "Breath as a portable anchor you can use anywhere, even mid-day.",
        type: "practice",
        duration: 10,
        instructions_fr: [
          "Pendant 3 minutes, suivez simplement le passage de l'air, sans modifier le rythme.",
          "Comptez mentalement les respirations de 1 à 10, puis recommencez.",
          "Chaque fois que vous perdez le compte, c'est une occasion de revenir : ce n'est pas un échec.",
          "Terminez en élargissant l'attention à l'ensemble du corps et à la pièce.",
        ],
        instructions_en: [
          "For 3 minutes, simply follow the air moving, without changing the rhythm.",
          "Count breaths mentally from 1 to 10, then start again.",
          "Each time you lose count is a chance to return: it is not a failure.",
          "Finish by widening attention to the whole body and the room.",
        ],
      },
      {
        title_fr: "Observer ses pensées",
        title_en: "Observing thoughts",
        description_fr:
          "Sortir du contenu de la pensée pour observer le processus, ce qui réduit la rumination.",
        description_en:
          "Step out of the content of thought to observe the process, which reduces rumination.",
        type: "reflection",
        duration: 10,
        instructions_fr: [
          "Pendant 5 minutes, observez les pensées comme des nuages qui passent.",
          "Sans les chasser, notez leur apparition et leur départ, et leur caractère agréable, neutre ou désagréable.",
          "Repérez une pensée récurrente et nommez-la : inquiétude, planification, souvenir, jugement.",
          "Écrivez ensuite ce que vous avez remarqué sur le fait de la regarder plutôt que de la suivre.",
        ],
        instructions_en: [
          "For 5 minutes, watch thoughts like passing clouds.",
          "Without chasing them, note their arrival and departure, and whether they feel pleasant, neutral or unpleasant.",
          "Spot a recurring thought and name it: worry, planning, memory, judgement.",
          "Then write what you noticed about watching it rather than following it.",
        ],
      },
      {
        title_fr: "Mon ancrage quotidien",
        title_en: "My daily anchor",
        description_fr: "Installer un rituel court pour pratiquer sans avoir à y penser.",
        description_en: "Set a short ritual so practice happens without deciding.",
        type: "checkin",
        duration: 10,
        instructions_fr: [
          "Choisissez un moment quotidien inévitable : le café du matin, le trajet, la douche.",
          "Pendant ce moment, portez attention à trois sensations, sans rien ajouter.",
          "Notez le nombre de jours pratiqués cette semaine, sans jugement.",
          "Choisissez la durée minimale que vous tiendrez même les mauvais jours.",
        ],
        instructions_en: [
          "Choose an unavoidable daily moment: morning coffee, commute, shower.",
          "During it, notice three sensations, adding nothing.",
          "Note how many days you practised this week, without judging.",
          "Decide the minimum duration you will keep even on bad days.",
        ],
      },
    ],
  },
  {
    key: "confidence-building",
    title_fr: "Confiance en Soi",
    title_en: "Building Confidence",
    tagline_fr: "Renforcer l'estime de soi par l'action",
    tagline_en: "Build self-esteem through action",
    description_fr:
      "La confiance en soi ne se décrète pas : elle se construit par l'expérience accumulée et par la manière dont on se parle. Ce parcours de 8 semaines combine trois leviers documentés : le sentiment d'efficacité personnelle, l'auto-compassion et les expériences comportementales progressives issues des thérapies cognitivo-comportementales. Chaque semaine ajoute un petit défi observable plutôt qu'une injonction à penser positif.",
    description_en:
      "Confidence cannot be decided: it is built from accumulated experience and from the way we talk to ourselves. This 8-week pathway combines three documented levers: self-efficacy, self-compassion and the graded behavioural experiments used in cognitive behavioural therapy. Each week adds one observable small challenge rather than a command to think positive.",
    category: "confidence",
    difficulty: "intermediate",
    duration_weeks: 8,
    cadence_fr: "8 semaines, 1 séance de 15 à 20 minutes et 1 défi par semaine",
    cadence_en: "8 weeks, 1 session of 15 to 20 minutes and 1 challenge per week",
    icon: Award,
    gradient: "from-yellow-400 to-orange-500",
    audience_fr: [
      "Vous doutez de vous avant de parler, de décider ou de vous engager",
      "Vous vous critiquez plus souvent que vous ne vous encouragez",
      "Vous évitez des situations par peur de mal faire",
    ],
    audience_en: [
      "You doubt yourself before speaking, deciding or committing",
      "You criticise yourself more often than you encourage yourself",
      "You avoid situations for fear of getting them wrong",
    ],
    objectives_fr: [
      "Lister cinq réussites et les compétences qu'elles mobilisent",
      "Reformuler trois phrases critiques en langage auto-compassionnel",
      "Réaliser un défi gradué par semaine et noter son issue réelle",
      "Mesurer votre confiance sur 10 au début et à la fin du parcours",
    ],
    objectives_en: [
      "List five wins and the skills they involved",
      "Rewrite three critical statements in self-compassionate language",
      "Complete one graded challenge per week and record the actual outcome",
      "Rate your confidence out of 10 at the start and the end of the pathway",
    ],
    evidence_fr: [
      "Le sentiment d'efficacité personnelle prédit l'engagement et la persévérance face aux difficultés (Bandura, 1977).",
      "Un programme de 8 semaines d'auto-compassion augmente l'auto-compassion et réduit la rumination, l'anxiété et la dépression (Neff et Germer, 2013).",
      "Les expériences comportementales graduées réduisent l'évitement plus durablement que la réassurance (Craske et al., 2014).",
    ],
    evidence_en: [
      "Self-efficacy predicts engagement and persistence when things get hard (Bandura, 1977).",
      "An 8-week self-compassion programme increases self-compassion and reduces rumination, anxiety and depression (Neff & Germer, 2013).",
      "Graded behavioural experiments reduce avoidance more durably than reassurance (Craske et al., 2014).",
    ],
    safety_fr:
      "Si la critique intérieure s'accompagne d'une souffrance importante ou d'une honte envahissante, un accompagnement psychologique est recommandé.",
    safety_en:
      "If inner criticism comes with significant distress or overwhelming shame, psychological support is recommended.",
    references: [
      {
        authors: "Bandura A",
        year: 1977,
        title: "Self-efficacy: toward a unifying theory of behavioral change",
        source: "Psychological Review, 84(2), 191-215",
        doi: "10.1037/0033-295X.84.2.191",
      },
      {
        authors: "Neff KD, Germer CK",
        year: 2013,
        title: "A pilot study and randomized controlled trial of the mindful self-compassion program",
        source: "Journal of Clinical Psychology, 69(1), 28-44",
        doi: "10.1002/jclp.21923",
      },
      CRASKE_2014,
    ],
    steps: [
      {
        title_fr: "Mes forces et réussites",
        title_en: "My strengths and wins",
        description_fr:
          "Constituer une base factuelle, car le doute sélectif efface les réussites.",
        description_en:
          "Build a factual base, because selective doubt erases successes.",
        type: "reflection",
        duration: 15,
        instructions_fr: [
          "Listez cinq réussites des six derniers mois, même petites : un appel difficile, un dossier terminé, une limite posée.",
          "Pour chacune, notez la compétence réellement mobilisée (organisation, écoute, courage, persévérance).",
          "Repérez la plus récente et relisez-la quand le doute revient.",
          "Demandez à une personne de confiance une qualité qu'elle vous reconnaît.",
        ],
        instructions_en: [
          "List five wins from the last six months, however small: a hard call, a finished task, a boundary set.",
          "For each, note the skill actually used (organisation, listening, courage, persistence).",
          "Highlight the most recent one and reread it when doubt returns.",
          "Ask someone you trust for one quality they recognise in you.",
        ],
      },
      {
        title_fr: "Dialogue intérieur",
        title_en: "Self-talk",
        description_fr:
          "Repérer la voix critique et comprendre pourquoi elle semble convaincante.",
        description_en:
          "Spot the critical voice and understand why it feels convincing.",
        type: "education",
        duration: 15,
        instructions_fr: [
          "Notez la phrase critique la plus fréquente dans votre tête, telle qu'elle se dit.",
          "Demandez-vous : est-ce un fait, une prédiction ou un jugement ?",
          "Vérifiez la prédiction : que s'est-il passé les dernières fois où vous avez essayé ?",
          "Réécrivez la phrase comme vous la diriez à quelqu'un que vous aimez.",
        ],
        instructions_en: [
          "Note the most frequent critical sentence in your head, exactly as it sounds.",
          "Ask yourself: is this a fact, a prediction or a judgement?",
          "Check the prediction: what happened the last times you tried?",
          "Rewrite the sentence as you would say it to someone you love.",
        ],
      },
      {
        title_fr: "Pratiquer l'auto-compassion",
        title_en: "Practising self-compassion",
        description_fr:
          "Trois composantes : la bienveillance envers soi, l'humanité partagée, la pleine conscience.",
        description_en:
          "Three components: kindness toward oneself, common humanity, mindfulness.",
        type: "practice",
        duration: 10,
        instructions_fr: [
          "Reconnaissez la difficulté sans la minimiser : « c'est difficile, et c'est normal de trouver cela difficile ».",
          "Rappelez-vous que douter n'est pas une anomalie : c'est une expérience humaine partagée.",
          "Posez une main sur la poitrine et adoptez le ton que vous utiliseriez avec un ami.",
          "Notez ce qui change, même légèrement, dans l'intensité de la critique.",
        ],
        instructions_en: [
          "Acknowledge the difficulty without minimising it: \"this is hard, and it is normal to find it hard\".",
          "Remember that doubt is not a defect: it is a shared human experience.",
          "Place a hand on your chest and use the tone you would use with a friend.",
          "Note what shifts, even slightly, in the intensity of the criticism.",
        ],
      },
      {
        title_fr: "Petits défis gradués",
        title_en: "Graded challenges",
        description_fr:
          "Créer des preuves par l'action : c'est l'expérience qui met à jour les croyances, pas la volonté.",
        description_en:
          "Create evidence through action: experience updates beliefs, not willpower.",
        type: "practice",
        duration: 20,
        instructions_fr: [
          "Choisissez un défi réalisable cette semaine, à 60 % de difficulté et non à 100 %.",
          "Écrivez la prédiction avant : ce que vous pensez qui va arriver, et à quel point vous y croyez.",
          "Réalisez le défi sans comportement de réassurance excessif.",
          "Notez après coup ce qui s'est réellement passé, ce qui a surpris, et la prochaine marche.",
        ],
        instructions_en: [
          "Pick one achievable challenge this week, at 60% difficulty rather than 100%.",
          "Write the prediction first: what you think will happen, and how strongly you believe it.",
          "Do the challenge without excessive reassurance-seeking.",
          "Afterwards, note what actually happened, what surprised you, and the next step.",
        ],
      },
      {
        title_fr: "Bilan de confiance",
        title_en: "Confidence check-in",
        description_fr: "Mesurer le chemin parcouru et consolider les preuves accumulées.",
        description_en: "Measure the distance covered and consolidate the evidence gathered.",
        type: "checkin",
        duration: 10,
        instructions_fr: [
          "Notez votre confiance sur 10 aujourd'hui, dans les situations qui vous posaient problème.",
          "Comparez avec votre niveau du début du parcours.",
          "Relisez la liste de vos défis réussis et les prédictions qui se sont révélées fausses.",
          "Choisissez le prochain défi, en gardant le même écart de difficulté.",
        ],
        instructions_en: [
          "Rate your confidence out of 10 today, in the situations that used to be hard.",
          "Compare it with your level at the start of the pathway.",
          "Reread your completed challenges and the predictions that proved wrong.",
          "Choose your next challenge, keeping the same difficulty gap.",
        ],
      },
    ],
  },
  {
    key: "anxiety-management",
    title_fr: "Gérer l'Anxiété",
    title_en: "Managing Anxiety",
    tagline_fr: "Réduire l'anxiété et l'évitement, pas à pas",
    tagline_en: "Reduce anxiety and avoidance, step by step",
    description_fr:
      "L'anxiété est une alarme utile qui se déclenche parfois sans danger réel. Le cercle qui l'entretient est bien décrit : inquiétude, évitement, soulagement immédiat, puis inquiétude plus forte. Ce parcours de 6 semaines reprend les ingrédients des prises en charge recommandées en première intention pour le trouble anxieux généralisé : psychoéducation, régulation respiratoire, travail sur les pensées et exposition graduée. Il ne remplace pas une psychothérapie, mais il peut en être le premier pas.",
    description_en:
      "Anxiety is a useful alarm that sometimes fires without real danger. The cycle that maintains it is well described: worry, avoidance, immediate relief, then stronger worry. This 6-week pathway follows the ingredients of first-line care for generalised anxiety: psychoeducation, breathing regulation, work on thoughts and graded exposure. It does not replace psychotherapy, but it can be the first step.",
    category: "anxiety",
    difficulty: "intermediate",
    duration_weeks: 6,
    cadence_fr: "6 semaines, 2 séances de 10 à 20 minutes par semaine",
    cadence_en: "6 weeks, 2 sessions of 10 to 20 minutes per week",
    icon: Heart,
    gradient: "from-pink-400 to-rose-500",
    audience_fr: [
      "Vous vous inquiétez de façon difficile à contrôler plusieurs jours par semaine",
      "Vous évitez certaines situations pour ne pas ressentir d'anxiété",
      "Vous voulez comprendre ce qui maintient le problème et agir dessus",
    ],
    audience_en: [
      "You worry in a hard-to-control way several days a week",
      "You avoid situations to avoid feeling anxious",
      "You want to understand what maintains the problem and act on it",
    ],
    objectives_fr: [
      "Situer votre niveau d'anxiété avec une échelle de type GAD-7",
      "Utiliser l'ancrage 5-4-3-2-1 lors d'une montée d'anxiété",
      "Construire une échelle d'exposition de cinq situations",
      "Réaliser une première exposition sans comportement de réassurance",
    ],
    objectives_en: [
      "Locate your anxiety level with a GAD-7 type scale",
      "Use 5-4-3-2-1 grounding during a spike",
      "Build a five-step exposure ladder",
      "Complete a first exposure without reassurance behaviours",
    ],
    evidence_fr: [
      "Les thérapies cognitivo-comportementales sont recommandées en première intention pour le trouble anxieux généralisé (NICE, recommandation NG116).",
      "Les revues Cochrane confirment l'efficacité des thérapies psychologiques, en particulier cognitivo-comportementales, dans le trouble anxieux généralisé (Hunot et al., 2007).",
      "Le GAD-7 est un outil validé de dépistage et de suivi de la sévérité de l'anxiété généralisée (Spitzer et al., 2006).",
    ],
    evidence_en: [
      "Cognitive behavioural therapy is recommended first-line for generalised anxiety disorder (NICE guideline NG116).",
      "Cochrane reviews confirm the effectiveness of psychological therapies, especially CBT, in generalised anxiety disorder (Hunot et al., 2007).",
      "The GAD-7 is a validated tool for screening and monitoring generalised anxiety severity (Spitzer et al., 2006).",
    ],
    safety_fr:
      "Une anxiété qui empêche de sortir ou de travailler, ou des attaques de panique répétées, justifient un avis médical ou psychologique.",
    safety_en:
      "Anxiety that prevents you from going out or working, or repeated panic attacks, warrant medical or psychological assessment.",
    references: [
      {
        authors: "National Institute for Health and Care Excellence (NICE)",
        year: 2020,
        title: "Generalised anxiety disorder and panic disorder in adults: management (NG116)",
        source: "NICE, Londres",
        url: "https://www.nice.org.uk/guidance/ng116",
      },
      {
        authors: "Hunot V, Churchill R, Silva de Lima M, Teixeira V",
        year: 2007,
        title: "Psychological therapies for generalised anxiety disorder",
        source: "Cochrane Database of Systematic Reviews, (1), CD001848",
        url: "https://www.cochranelibrary.com/search?q=Psychological%20therapies%20for%20generalised%20anxiety%20disorder",
      },
      {
        authors: "Spitzer RL, Kroenke K, Williams JBW, Löwe B",
        year: 2006,
        title:
          "A brief measure for assessing generalized anxiety disorder: the GAD-7",
        source: "Archives of Internal Medicine, 166(10), 1092-1097",
        doi: "10.1001/archinte.166.10.1092",
      },
      OMS_TROUBLES_MENTAUX,
    ],
    steps: [
      {
        title_fr: "Comprendre l'anxiété",
        title_en: "Understanding anxiety",
        description_fr:
          "Reconnaître le mécanisme de l'alerte et le rôle de l'évitement dans son maintien.",
        description_en:
          "Recognise the alarm mechanism and the role avoidance plays in maintaining it.",
        type: "education",
        duration: 15,
        instructions_fr: [
          "L'anxiété prépare à faire face à un danger : accélération cardiaque, respiration courte, vigilance accrue. Ces sensations sont inconfortables, pas dangereuses.",
          "Le problème n'est pas l'anxiété en soi, mais le cercle : inquiétude, évitement, soulagement immédiat, anxiété renforcée.",
          "Notez vos symptômes les plus fréquents et les situations où ils apparaissent.",
          "Évaluez votre niveau d'anxiété des sept derniers jours sur une échelle de 0 à 10, comme point de référence.",
        ],
        instructions_en: [
          "Anxiety prepares you to face danger: faster heart rate, short breathing, heightened vigilance. These sensations are uncomfortable, not dangerous.",
          "The problem is not anxiety itself but the cycle: worry, avoidance, immediate relief, reinforced anxiety.",
          "Note your most frequent symptoms and the situations where they appear.",
          "Rate your anxiety over the past seven days from 0 to 10 as a baseline.",
        ],
      },
      {
        title_fr: "Respiration et ancrage 5-4-3-2-1",
        title_en: "Breathing and 5-4-3-2-1 grounding",
        description_fr:
          "Deux outils de stabilisation pour traverser une montée d'anxiété sans la combattre.",
        description_en:
          "Two stabilisation tools to get through a spike without fighting it.",
        type: "practice",
        duration: 10,
        instructions_fr: [
          "Respirez lentement en allongeant l'expiration, sans chercher à bloquer les sensations.",
          "Nommez 5 choses que vous voyez, 4 que vous pouvez toucher, 3 que vous entendez, 2 que vous sentez, 1 que vous goûtez.",
          "Décrivez-les précisément : couleur, matière, direction du son.",
          "Notez l'intensité avant et après, et retenez l'outil qui vous a le plus aidé.",
        ],
        instructions_en: [
          "Breathe slowly with a longer exhale, without trying to block the sensations.",
          "Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.",
          "Describe them precisely: colour, texture, direction of the sound.",
          "Rate the intensity before and after, and keep the tool that helped most.",
        ],
      },
      {
        title_fr: "Travailler les pensées anxieuses",
        title_en: "Working with anxious thoughts",
        description_fr:
          "Distinguer l'inquiétude utile de la rumination, et évaluer la probabilité réelle.",
        description_en:
          "Tell useful worry from rumination, and estimate the real probability.",
        type: "reflection",
        duration: 20,
        instructions_fr: [
          "Écrivez la pensée la plus insistante, puis demandez-vous : est-ce un problème actuel ou une hypothèse sur l'avenir ?",
          "Estimez la probabilité réelle de l'issue redoutée, puis ce qui se passerait réellement si elle arrivait.",
          "Cherchez deux faits qui nuancent la pensée.",
          "Reformulez une version réaliste et notez l'action utile que vous pouvez faire aujourd'hui.",
        ],
        instructions_en: [
          "Write the most persistent thought, then ask: is this a current problem or a hypothesis about the future?",
          "Estimate the real probability of the feared outcome, then what you would actually do if it happened.",
          "Find two facts that qualify the thought.",
          "Rewrite a realistic version and note the useful action you can take today.",
        ],
      },
      {
        title_fr: "Affronter l'évitement",
        title_en: "Facing avoidance",
        description_fr:
          "Construire une échelle d'exposition graduée : c'est la répétition qui désapprend l'alarme.",
        description_en:
          "Build a graded exposure ladder: repetition is what unlearns the alarm.",
        type: "practice",
        duration: 20,
        instructions_fr: [
          "Listez ce que vous évitez à cause de l'anxiété, et classez ces situations de la plus facile à la plus difficile.",
          "Choisissez la première marche, réalisable cette semaine.",
          "Prévoyez la durée et ce que vous ferez si l'anxiété monte, sans quitter la situation immédiatement.",
          "Répétez la même marche plusieurs fois avant de passer à la suivante, et notez l'anxiété avant, pendant et après.",
        ],
        instructions_en: [
          "List what you avoid because of anxiety, and rank these situations from easiest to hardest.",
          "Choose the first step, doable this week.",
          "Plan the duration and what you will do if anxiety rises, without leaving the situation immediately.",
          "Repeat the same step several times before moving on, and rate anxiety before, during and after.",
        ],
      },
      {
        title_fr: "Suivi de l'anxiété",
        title_en: "Anxiety tracking",
        description_fr:
          "Observer l'évolution sur la semaine pour ajuster, plutôt que se fier à la mémoire.",
        description_en:
          "Track the week's evolution to adjust, rather than relying on memory.",
        type: "checkin",
        duration: 10,
        instructions_fr: [
          "Notez chaque jour votre niveau d'anxiété sur 10, et les situations associées.",
          "Repérez ce qui fait baisser le niveau : sommeil, mouvement, exposition, contact social.",
          "Comparez la moyenne de la semaine à votre niveau de départ.",
          "Partagez vos observations avec votre professionnel de santé si vous êtes suivi.",
        ],
        instructions_en: [
          "Rate your anxiety out of 10 each day, with the situations involved.",
          "Notice what lowers it: sleep, movement, exposure, social contact.",
          "Compare the week's average with your starting level.",
          "Share your observations with your health professional if you are followed.",
        ],
      },
    ],
  },
  {
    key: "productivity-focus",
    title_fr: "Productivité & Focus",
    title_en: "Productivity & Focus",
    tagline_fr: "Se concentrer sans s'épuiser",
    tagline_en: "Focus without burning out",
    description_fr:
      "La productivité n'est pas une question de volonté, mais d'organisation de l'attention : charge mentale, interruptions, récupération. Ce parcours de 4 semaines propose des méthodes simples et documentées : priorités limitées, blocs de travail, micro-pauses et mono-tâche. L'objectif n'est pas d'en faire toujours plus, mais de terminer la journée avec le sentiment d'avoir avancé sur ce qui compte, sans augmenter la pression.",
    description_en:
      "Productivity is not about willpower but about how attention is organised: mental load, interruptions, recovery. This 4-week pathway offers simple, documented methods: limited priorities, work blocks, micro-breaks and single-tasking. The goal is not to do ever more, but to end the day feeling you moved forward on what matters, without adding pressure.",
    category: "productivity",
    difficulty: "beginner",
    duration_weeks: 4,
    cadence_fr: "4 semaines, 2 séances de 10 à 20 minutes par semaine",
    cadence_en: "4 weeks, 2 sessions of 10 to 20 minutes per week",
    icon: Target,
    gradient: "from-blue-400 to-cyan-500",
    audience_fr: [
      "Vous commencez beaucoup de choses sans les terminer",
      "Vous êtes interrompu en continu et perdez le fil",
      "Vous terminez la journée épuisé sans sentiment d'avancement",
    ],
    audience_en: [
      "You start many things and finish few",
      "You are interrupted constantly and lose the thread",
      "You end the day exhausted with no sense of progress",
    ],
    objectives_fr: [
      "Définir trois priorités maximum par jour",
      "Tenir deux blocs de 25 minutes sans notification",
      "Faire une micro-pause de 5 minutes toutes les 60 à 90 minutes",
      "Identifier votre principale source d'interruption et la réduire",
    ],
    objectives_en: [
      "Set a maximum of three priorities per day",
      "Hold two 25-minute blocks without notifications",
      "Take a 5-minute micro-break every 60 to 90 minutes",
      "Identify your main source of interruption and reduce it",
    ],
    evidence_fr: [
      "De brèves pauses améliorent la vigilance et la performance sur les tâches longues (Ariga et Lleras, 2011).",
      "Après une interruption, le retour à la tâche initiale prend plusieurs minutes et augmente le stress perçu (Mark et al., 2008).",
      "L'attention est souvent détournée du moment présent, et cette errance est associée à une humeur plus basse (Killingsworth et Gilbert, 2010).",
    ],
    evidence_en: [
      "Brief breaks improve vigilance and performance on long tasks (Ariga & Lleras, 2011).",
      "After an interruption, returning to the original task takes several minutes and increases perceived stress (Mark et al., 2008).",
      "Attention often drifts from the present moment, and this wandering is associated with lower mood (Killingsworth & Gilbert, 2010).",
    ],
    safety_fr:
      "Une baisse durable de concentration peut avoir d'autres causes (sommeil, anémie, dépression, médicaments) : parlez-en à un professionnel si elle persiste.",
    safety_en:
      "A lasting drop in concentration can have other causes (sleep, anaemia, depression, medication): speak to a professional if it persists.",
    references: [
      {
        authors: "Ariga A, Lleras A",
        year: 2011,
        title:
          "Brief and rare mental \"breaks\" keep you focused: deactivation and reactivation of task goals preempt vigilance decrements",
        source: "Cognition, 118(3), 439-443",
      },
      {
        authors: "Mark G, Gudith D, Klocke U",
        year: 2008,
        title: "The cost of interrupted work: more speed and stress",
        source: "Proceedings of CHI 2008, ACM",
        doi: "10.1145/1357054.1357072",
      },
      {
        authors: "Killingsworth MA, Gilbert DT",
        year: 2010,
        title: "A wandering mind is an unhappy mind",
        source: "Science, 330(6006), 932",
        doi: "10.1126/science.1192439",
      },
    ],
    steps: [
      {
        title_fr: "Priorités et charge mentale",
        title_en: "Priorities and mental load",
        description_fr:
          "Réduire le nombre de tâches ouvertes en même temps, qui coûtent de l'attention même sans être faites.",
        description_en:
          "Reduce the number of tasks open at once, which cost attention even when not being done.",
        type: "education",
        duration: 15,
        instructions_fr: [
          "Listez tout ce qui tourne dans votre tête, puis sortez-le de la tête : une liste écrite libère de l'attention.",
          "Choisissez trois priorités maximum pour la journée, dont une terminable en moins d'une heure.",
          "Reportez explicitement le reste : reporter est une décision, pas un échec.",
          "En fin de journée, notez ce qui a réellement été fait, pas ce qui restait.",
        ],
        instructions_en: [
          "List everything circling in your head, then get it out: a written list frees attention.",
          "Choose a maximum of three priorities for the day, one of them finishable in under an hour.",
          "Explicitly postpone the rest: postponing is a decision, not a failure.",
          "At day's end, note what was actually done, not what was left.",
        ],
      },
      {
        title_fr: "Bloc de concentration",
        title_en: "Focus block",
        description_fr:
          "Travailler par périodes courtes et bornées, avec une seule tâche à la fois.",
        description_en:
          "Work in short, bounded periods, with a single task at a time.",
        type: "practice",
        duration: 20,
        instructions_fr: [
          "Choisissez une seule tâche et un minuteur de 25 minutes.",
          "Coupez les notifications et fermez les onglets non nécessaires avant de démarrer.",
          "Si une pensée parasite arrive, notez-la sur une feuille et revenez à la tâche.",
          "Faites une pause de 5 minutes à la fin, sans écran si possible.",
        ],
        instructions_en: [
          "Pick a single task and set a 25-minute timer.",
          "Turn off notifications and close unnecessary tabs before starting.",
          "If a stray thought arrives, note it on paper and return to the task.",
          "Take a 5-minute break at the end, screen-free if possible.",
        ],
      },
      {
        title_fr: "Pauses actives",
        title_en: "Active breaks",
        description_fr:
          "La récupération fait partie du travail : sans pause, la performance et l'humeur baissent.",
        description_en:
          "Recovery is part of the work: without breaks, performance and mood decline.",
        type: "practice",
        duration: 10,
        instructions_fr: [
          "Levez-vous toutes les 60 à 90 minutes, même brièvement.",
          "Bougez, respirez, buvez de l'eau, regardez au loin pour reposer la vision.",
          "Évitez les écrans pendant la pause : ce n'est pas de la récupération.",
          "Notez l'effet sur votre concentration au retour, pour vérifier que cela vous sert.",
        ],
        instructions_en: [
          "Stand up every 60 to 90 minutes, even briefly.",
          "Move, breathe, drink water, look into the distance to rest your eyes.",
          "Avoid screens during the break: that is not recovery.",
          "Note the effect on your focus afterwards, to check it helps you.",
        ],
      },
      {
        title_fr: "Mono-tâche et interruptions",
        title_en: "Single-tasking and interruptions",
        description_fr:
          "Identifier les interruptions que vous pouvez réellement contrôler.",
        description_en:
          "Identify the interruptions you can actually control.",
        type: "reflection",
        duration: 15,
        instructions_fr: [
          "Pendant une journée, notez chaque interruption : qui, quoi, à quel moment.",
          "Classez-les en trois catégories : évitables, négociables, inévitables.",
          "Choisissez une mesure concrète : plages sans messagerie, casque, message d'absence court, créneau de réponses groupées.",
          "Mesurez le nombre d'interruptions la semaine suivante pour vérifier l'effet.",
        ],
        instructions_en: [
          "For one day, note every interruption: who, what, when.",
          "Sort them into three groups: avoidable, negotiable, unavoidable.",
          "Choose one concrete measure: messaging-free slots, headphones, a short away message, batched reply times.",
          "Count interruptions the following week to check the effect.",
        ],
      },
      {
        title_fr: "Bilan de la semaine",
        title_en: "Weekly review",
        description_fr: "Ajuster la méthode sans culpabiliser.",
        description_en: "Adjust the method without guilt.",
        type: "checkin",
        duration: 10,
        instructions_fr: [
          "Notez ce qui a été fait et ce qui a été reporté, sans jugement.",
          "Repérez ce qui vous a réellement fait perdre du temps.",
          "Conservez une seule amélioration pour la semaine suivante.",
          "Vérifiez que votre semaine tient compte du sommeil et des pauses, pas seulement des tâches.",
        ],
        instructions_en: [
          "Note what got done and what was postponed, without judging.",
          "Spot what actually cost you time.",
          "Keep a single improvement for next week.",
          "Check that your week accounts for sleep and breaks, not only tasks.",
        ],
      },
    ],
  },
];

export const findPathwayDefinition = (record) =>
  predefinedPathways.find((p) => p.key === record?.pathway_key) ||
  predefinedPathways.find((p) => p.title_fr === record?.title || p.title_en === record?.title) ||
  null;

/** Nombre d'activités à produire par le patient (hors contenu éducatif). */
export const countPathwayExercises = (pathway) =>
  (pathway?.steps || []).filter((step) =>
    ["practice", "exercise", "reflection", "checkin"].includes(step.type)
  ).length;

export const buildStepPayload = (definition, pathwayId, language) =>
  definition.steps.map((step, index) => ({
    pathway_id: pathwayId,
    step_number: index + 1,
    title: language === "en" ? step.title_en : step.title_fr,
    description: language === "en" ? step.description_en : step.description_fr,
    type: step.type,
    estimated_duration_minutes: step.duration,
    content: { instructions: language === "en" ? step.instructions_en : step.instructions_fr },
    is_completed: false,
  }));