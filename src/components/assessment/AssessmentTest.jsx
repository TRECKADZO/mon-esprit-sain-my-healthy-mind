import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

const questions = {
  "PHQ-9": {
    fr: [
      "Peu d'intérêt ou de plaisir à faire les choses",
      "Se sentir triste, déprimé(e) ou désespéré(e)",
      "Difficultés à s'endormir, se réveiller souvent ou dormir trop",
      "Se sentir fatigué(e) ou avoir peu d'énergie",
      "Peu d'appétit ou manger trop",
      "Mauvaise opinion de soi-même ou sentiment d'échec",
      "Difficultés à se concentrer",
      "Bouger ou parler lentement, ou être agité(e)",
      "Penser qu'il vaudrait mieux mourir ou se faire du mal"
    ],
    en: [
      "Little interest or pleasure in doing things",
      "Feeling down, depressed, or hopeless",
      "Trouble falling or staying asleep, or sleeping too much",
      "Feeling tired or having little energy",
      "Poor appetite or overeating",
      "Feeling bad about yourself or that you are a failure",
      "Trouble concentrating on things",
      "Moving or speaking slowly, or being fidgety",
      "Thoughts that you would be better off dead or hurting yourself"
    ]
  },
  "PHQ-2": {
    fr: [
      "Peu d'intérêt ou de plaisir à faire les choses",
      "Se sentir triste, déprimé(e) ou désespéré(e)"
    ],
    en: [
      "Little interest or pleasure in doing things",
      "Feeling down, depressed, or hopeless"
    ]
  },
  "GAD-7": {
    fr: [
      "Se sentir nerveux(se), anxieux(se) ou sur les nerfs",
      "Ne pas être capable de s'empêcher de s'inquiéter",
      "Se faire trop de soucis à propos de tout et de rien",
      "Avoir du mal à se détendre",
      "Être si agité(e) qu'il est difficile de tenir en place",
      "Être facilement contrarié(e) ou irritable",
      "Se sentir effrayé(e) comme si quelque chose d'horrible allait se produire"
    ],
    en: [
      "Feeling nervous, anxious, or on edge",
      "Not being able to stop or control worrying",
      "Worrying too much about different things",
      "Trouble relaxing",
      "Being so restless that it's hard to sit still",
      "Becoming easily annoyed or irritable",
      "Feeling afraid as if something awful might happen"
    ]
  },
  "DASS": {
    fr: [
      "J'ai eu du mal à me calmer",
      "J'ai eu la bouche sèche",
      "Je n'arrivais pas à ressentir de sentiment positif",
      "J'ai éprouvé des difficultés à respirer",
      "J'ai eu du mal à prendre des initiatives",
      "J'ai eu tendance à réagir de façon excessive",
      "J'ai eu des tremblements",
      "J'ai eu l'impression d'utiliser beaucoup d'énergie nerveuse",
      "Je me suis fait du souci à propos de situations où je pouvais paniquer",
      "J'ai eu l'impression de n'avoir rien à attendre avec plaisir",
      "Je me suis agité(e)",
      "J'ai eu du mal à me détendre",
      "Je me suis senti(e) triste et déprimé(e)",
      "Je ne supportais pas que quelque chose m'empêche de faire ce que j'avais à faire",
      "J'ai eu l'impression d'être près de paniquer",
      "Je n'arrivais pas à être enthousiaste à propos de quoi que ce soit",
      "J'ai eu l'impression de ne pas valoir grand-chose",
      "J'ai eu l'impression d'être hypersensible",
      "Je pouvais sentir mon cœur battre même en l'absence d'effort physique",
      "J'ai eu peur sans raison",
      "J'ai eu l'impression que la vie n'avait pas de sens"
    ],
    en: [
      "I found it hard to wind down",
      "I was aware of dryness of my mouth",
      "I couldn't seem to experience any positive feeling",
      "I experienced breathing difficulty",
      "I found it difficult to work up the initiative to do things",
      "I tended to over-react to situations",
      "I experienced trembling",
      "I felt that I was using a lot of nervous energy",
      "I was worried about situations in which I might panic",
      "I felt that I had nothing to look forward to",
      "I found myself getting agitated",
      "I found it difficult to relax",
      "I felt down-hearted and blue",
      "I was intolerant of anything that kept me from getting on with what I was doing",
      "I felt I was close to panic",
      "I was unable to become enthusiastic about anything",
      "I felt I wasn't worth much as a person",
      "I felt that I was rather touchy",
      "I was aware of the action of my heart in the absence of physical exertion",
      "I felt scared without any good reason",
      "I felt that life was meaningless"
    ]
  },
  "PCL-5": {
    fr: [
      "Souvenirs répétés, pénibles et involontaires de l'événement stressant",
      "Rêves répétés et pénibles de l'événement stressant",
      "Se sentir ou agir soudainement comme si l'événement stressant se reproduisait",
      "Se sentir très contrarié(e) quand quelque chose vous rappelle l'événement stressant",
      "Avoir de fortes réactions physiques quand quelque chose vous rappelle l'événement",
      "Éviter les souvenirs, pensées ou sentiments liés à l'événement stressant",
      "Éviter les rappels externes de l'événement stressant",
      "Difficulté à se rappeler des parties importantes de l'événement stressant",
      "Avoir des croyances négatives persistantes sur soi-même, les autres ou le monde",
      "Se blâmer soi-même ou blâmer les autres pour l'événement stressant",
      "Avoir des sentiments négatifs persistants (peur, horreur, colère, culpabilité, honte)",
      "Perte d'intérêt pour les activités",
      "Se sentir distant(e) ou coupé(e) des autres",
      "Difficulté à ressentir des émotions positives",
      "Comportement irritable, accès de colère ou agressivité",
      "Prendre trop de risques ou faire des choses qui pourraient vous blesser",
      "Être 'super-alerte', vigilant(e) ou sur vos gardes",
      "Se sentir nerveux(se) ou facilement sursauter",
      "Avoir de la difficulté à se concentrer",
      "Problèmes de sommeil"
    ],
    en: [
      "Repeated, disturbing, and unwanted memories of the stressful experience",
      "Repeated, disturbing dreams of the stressful experience",
      "Suddenly feeling or acting as if the stressful experience were actually happening again",
      "Feeling very upset when something reminded you of the stressful experience",
      "Having strong physical reactions when something reminded you of the stressful experience",
      "Avoiding memories, thoughts, or feelings related to the stressful experience",
      "Avoiding external reminders of the stressful experience",
      "Trouble remembering important parts of the stressful experience",
      "Having strong negative beliefs about yourself, other people, or the world",
      "Blaming yourself or someone else for the stressful experience or what happened after it",
      "Having strong negative feelings such as fear, horror, anger, guilt, or shame",
      "Loss of interest in activities that you used to enjoy",
      "Feeling distant or cut off from other people",
      "Trouble experiencing positive feelings",
      "Irritable behavior, angry outbursts, or acting aggressively",
      "Taking too many risks or doing things that could cause you harm",
      "Being 'superalert' or watchful or on guard",
      "Feeling jumpy or easily startled",
      "Having difficulty concentrating",
      "Trouble falling or staying asleep"
    ]
  },
  "WHO-5": {
    fr: [
      "Je me suis senti(e) joyeux(se) et de bonne humeur",
      "Je me suis senti(e) calme et détendu(e)",
      "Je me suis senti(e) actif(ve) et énergique",
      "Je me suis réveillé(e) en me sentant frais(che) et reposé(e)",
      "Ma vie quotidienne a été remplie de choses qui m'intéressent"
    ],
    en: [
      "I have felt cheerful and in good spirits",
      "I have felt calm and relaxed",
      "I have felt active and vigorous",
      "I woke up feeling fresh and rested",
      "My daily life has been filled with things that interest me"
    ]
  },
  "K10": {
    fr: [
      "Vous êtes-vous senti(e) fatigué(e) sans raison apparente ?",
      "Vous êtes-vous senti(e) nerveux(se) ?",
      "Vous êtes-vous senti(e) si nerveux(se) que rien ne pouvait vous calmer ?",
      "Vous êtes-vous senti(e) désespéré(e) ?",
      "Vous êtes-vous senti(e) agité(e) ou nerveux(se) ?",
      "Vous êtes-vous senti(e) si agité(e) que vous ne pouviez pas rester assis(e) ?",
      "Vous êtes-vous senti(e) déprimé(e) ?",
      "Avez-vous eu l'impression que tout demandait un effort ?",
      "Vous êtes-vous senti(e) si triste que rien ne pouvait vous réconforter ?",
      "Vous êtes-vous senti(e) bon(ne) à rien ?"
    ],
    en: [
      "Did you feel tired out for no good reason?",
      "Did you feel nervous?",
      "Did you feel so nervous that nothing could calm you down?",
      "Did you feel hopeless?",
      "Did you feel restless or fidgety?",
      "Did you feel so restless you could not sit still?",
      "Did you feel depressed?",
      "Did you feel that everything was an effort?",
      "Did you feel so sad that nothing could cheer you up?",
      "Did you feel worthless?"
    ]
  },
  "COPSOQ": {
    fr: [
      // Exigences quantitatives (1-4)
      "Devez-vous travailler très vite ?",
      "Votre travail nécessite-t-il que vous travailliez intensément ?",
      "Avez-vous suffisamment de temps pour accomplir vos tâches ?",
      "Êtes-vous en retard dans votre travail ?",
      // Rythme de travail (5-7)
      "Travaillez-vous à un rythme élevé tout au long de la journée ?",
      "Le rythme de travail est-il déterminé par des demandes directes ?",
      "Devez-vous respecter des délais stricts ?",
      // Exigences cognitives (8-11)
      "Votre travail exige-t-il de mémoriser beaucoup de choses ?",
      "Votre travail nécessite-t-il de prendre des décisions difficiles ?",
      "Votre travail demande-t-il de traiter des problèmes complexes ?",
      "Votre travail exige-t-il une attention constante ?",
      // Exigences émotionnelles (12-15)
      "Votre travail vous place-t-il dans des situations émotionnellement éprouvantes ?",
      "Votre travail exige-t-il de cacher vos émotions ?",
      "Êtes-vous affecté(e) émotionnellement par votre travail ?",
      "Votre travail vous oblige-t-il à traiter les problèmes personnels des autres ?",
      // Influence au travail (16-19)
      "Avez-vous la possibilité d'influencer les décisions importantes ?",
      "Avez-vous votre mot à dire sur le choix de vos collègues ?",
      "Pouvez-vous influencer la quantité de travail qui vous est attribuée ?",
      "Avez-vous de l'influence sur ce que vous faites au travail ?",
      // Possibilités de développement (20-23)
      "Votre travail vous permet-il d'apprendre de nouvelles choses ?",
      "Pouvez-vous utiliser vos compétences dans votre travail ?",
      "Votre travail est-il varié ?",
      "Avez-vous des opportunités de développement professionnel ?",
      // Sens du travail (24-26)
      "Votre travail a-t-il du sens pour vous ?",
      "Avez-vous l'impression de contribuer à quelque chose d'utile ?",
      "Vous sentez-vous motivé(e) et impliqué(e) dans votre travail ?",
      // Engagement (27-29)
      "Appréciez-vous de parler de votre travail aux autres ?",
      "Vous sentez-vous attaché(e) à votre lieu de travail ?",
      "Les problèmes de votre lieu de travail sont-ils aussi les vôtres ?",
      // Qualité du leadership (30-33)
      "Votre supérieur immédiat planifie-t-il bien le travail ?",
      "Votre supérieur résout-il bien les conflits ?",
      "Votre supérieur communique-t-il bien avec les employés ?",
      "Votre supérieur vous donne-t-il l'opportunité de vous développer ?",
      // Soutien social des collègues (34-36)
      "Recevez-vous de l'aide de vos collègues quand vous en avez besoin ?",
      "Vos collègues sont-ils prêts à vous écouter ?",
      "Vos collègues apprécient-ils votre travail ?",
      // Soutien social des supérieurs (37-39)
      "Votre supérieur vous aide-t-il quand vous en avez besoin ?",
      "Votre supérieur vous parle-t-il de la qualité de votre travail ?",
      "Votre supérieur est-il à l'écoute de vos problèmes ?",
      // Reconnaissance (40-42)
      "Êtes-vous traité(e) équitablement au travail ?",
      "Votre travail est-il reconnu et apprécié ?",
      "Êtes-vous respecté(e) et considéré(e) au travail ?",
      // Conflits de rôle (43-44)
      "Recevez-vous des demandes contradictoires au travail ?",
      "Devez-vous faire des choses que vous pensez devoir être faites différemment ?"
    ],
    en: [
      // Quantitative demands (1-4)
      "Do you have to work very fast?",
      "Does your work require you to work intensively?",
      "Do you have enough time to complete your tasks?",
      "Are you behind with your work?",
      // Work pace (5-7)
      "Do you work at a high pace throughout the day?",
      "Is your work pace determined by direct demands?",
      "Do you have to meet strict deadlines?",
      // Cognitive demands (8-11)
      "Does your work require you to remember many things?",
      "Does your work require you to make difficult decisions?",
      "Does your work require handling complex problems?",
      "Does your work demand constant attention?",
      // Emotional demands (12-15)
      "Does your work put you in emotionally distressing situations?",
      "Does your work require you to hide your emotions?",
      "Are you emotionally affected by your work?",
      "Does your work require you to deal with other people's personal problems?",
      // Influence at work (16-19)
      "Do you have the opportunity to influence important decisions?",
      "Do you have a say in the choice of your colleagues?",
      "Can you influence the amount of work assigned to you?",
      "Do you have influence on what you do at work?",
      // Development possibilities (20-23)
      "Does your work allow you to learn new things?",
      "Can you use your skills in your work?",
      "Is your work varied?",
      "Do you have professional development opportunities?",
      // Meaning of work (24-26)
      "Does your work have meaning for you?",
      "Do you feel you contribute to something useful?",
      "Do you feel motivated and involved in your work?",
      // Commitment (27-29)
      "Do you enjoy talking about your work to others?",
      "Do you feel attached to your workplace?",
      "Are your workplace's problems also your problems?",
      // Quality of leadership (30-33)
      "Does your immediate supervisor plan the work well?",
      "Does your supervisor resolve conflicts well?",
      "Does your supervisor communicate well with employees?",
      "Does your supervisor give you the opportunity to develop?",
      // Social support from colleagues (34-36)
      "Do you get help from your colleagues when you need it?",
      "Are your colleagues willing to listen to you?",
      "Do your colleagues appreciate your work?",
      // Social support from supervisors (37-39)
      "Does your supervisor help you when you need it?",
      "Does your supervisor talk to you about the quality of your work?",
      "Is your supervisor attentive to your problems?",
      // Recognition (40-42)
      "Are you treated fairly at work?",
      "Is your work recognized and appreciated?",
      "Are you respected and considered at work?",
      // Role conflicts (43-44)
      "Do you receive contradictory demands at work?",
      "Do you have to do things you think should be done differently?"
    ]
  },
  "AUDIT": {
    fr: [
      "À quelle fréquence vous arrive-t-il de consommer des boissons contenant de l'alcool ?",
      "Combien de verres contenant de l'alcool consommez-vous un jour typique où vous buvez ?",
      "Au cours d'une même occasion, à quelle fréquence vous arrive-t-il de boire six verres ou plus ?",
      "Au cours de l'année écoulée, combien de fois avez-vous constaté que vous n'étiez plus capable de vous arrêter de boire une fois que vous aviez commencé ?",
      "Au cours de l'année écoulée, combien de fois votre consommation d'alcool vous a-t-elle empêché de faire ce qui était normalement attendu de vous ?",
      "Au cours de l'année écoulée, combien de fois avez-vous eu besoin d'un premier verre pour pouvoir démarrer la journée après avoir beaucoup bu la veille ?",
      "Au cours de l'année écoulée, combien de fois avez-vous eu un sentiment de culpabilité ou des remords après avoir bu ?",
      "Au cours de l'année écoulée, combien de fois avez-vous été incapable de vous rappeler ce qui s'était passé la soirée précédente parce que vous aviez bu ?",
      "Avez-vous été blessé(e) ou quelqu'un d'autre a-t-il été blessé parce que vous aviez bu ?",
      "Un parent, un ami, un médecin ou un autre professionnel de santé s'est-il déjà préoccupé de votre consommation d'alcool ou a-t-il suggéré que vous la réduisiez ?"
    ],
    en: [
      "How often do you have a drink containing alcohol?",
      "How many standard drinks containing alcohol do you have on a typical day?",
      "How often do you have six or more drinks on one occasion?",
      "During the past year, how often have you found that you were not able to stop drinking once you had started?",
      "During the past year, how often have you failed to do what was normally expected of you because of drinking?",
      "During the past year, how often have you needed a drink in the morning to get yourself going after a heavy drinking session?",
      "During the past year, how often have you had a feeling of guilt or remorse after drinking?",
      "During the past year, how often have you been unable to remember what happened the night before because you had been drinking?",
      "Have you or someone else been injured as a result of your drinking?",
      "Has a relative, friend, doctor, or other health care worker been concerned about your drinking or suggested you cut down?"
    ]
  },
  "WEMWBS": {
    fr: [
      "Je me suis senti(e) optimiste quant à l'avenir",
      "Je me suis senti(e) utile",
      "Je me suis senti(e) détendu(e)",
      "Je me suis senti(e) intéressé(e) par les autres",
      "J'ai eu de l'énergie à revendre",
      "J'ai bien géré les problèmes",
      "J'ai pu penser clairement",
      "Je me suis senti(e) bien dans ma peau",
      "Je me suis senti(e) proche des autres",
      "Je me suis senti(e) confiant(e)",
      "J'ai pu prendre mes propres décisions",
      "Je me suis senti(e) aimé(e)",
      "J'ai été intéressé(e) par des choses nouvelles",
      "Je me suis senti(e) joyeux(se)"
    ],
    en: [
      "I've been feeling optimistic about the future",
      "I've been feeling useful",
      "I've been feeling relaxed",
      "I've been feeling interested in other people",
      "I've had energy to spare",
      "I've been dealing with problems well",
      "I've been thinking clearly",
      "I've been feeling good about myself",
      "I've been feeling close to other people",
      "I've been feeling confident",
      "I've been able to make up my own mind about things",
      "I've been feeling loved",
      "I've been interested in new things",
      "I've been feeling cheerful"
    ]
  },
  "UWES-9": {
    fr: [
      "Au travail, je déborde d'énergie",
      "Je trouve le travail que je fais plein de sens et d'objectifs",
      "Le temps file quand je travaille",
      "Au travail, je me sens fort(e) et vigoureux(se)",
      "Je suis enthousiaste pour mon travail",
      "Quand je travaille, j'oublie tout ce qui se passe autour de moi",
      "Mon travail m'inspire",
      "Quand je me lève le matin, j'ai envie d'aller travailler",
      "Je suis heureux(se) quand je suis absorbé(e) par mon travail"
    ],
    en: [
      "At my work, I feel bursting with energy",
      "I find the work that I do full of meaning and purpose",
      "Time flies when I am working",
      "At my job, I feel strong and vigorous",
      "I am enthusiastic about my job",
      "When I am working, I forget everything else around me",
      "My job inspires me",
      "When I get up in the morning, I feel like going to work",
      "I feel happy when I am working intensely"
    ]
  },
  "DIENER": {
    fr: [
      "Dans la plupart des domaines, ma vie correspond à mes idéaux",
      "Mes conditions de vie sont excellentes",
      "Je suis satisfait(e) de ma vie",
      "Jusqu'à présent, j'ai obtenu les choses importantes que je voulais de la vie",
      "Si je pouvais recommencer ma vie, je n'y changerais presque rien",
      "Je prends plaisir à ce que je fais au quotidien",
      "Mes relations sociales sont épanouissantes",
      "Je contribue activement au bonheur et au bien-être des autres"
    ],
    en: [
      "In most ways my life is close to my ideal",
      "The conditions of my life are excellent",
      "I am satisfied with my life",
      "So far I have gotten the important things I want in life",
      "If I could live my life over, I would change almost nothing",
      "I enjoy the things I do every day",
      "My social relationships are fulfilling",
      "I actively contribute to the happiness and well-being of others"
    ]
  },
  "ERI": {
    fr: [
      "Je suis souvent contraint(e) de faire des heures supplémentaires",
      "Mon travail exige beaucoup d'effort physique",
      "Mon travail est devenu de plus en plus exigeant",
      "J'ai souvent des interruptions et perturbations au travail",
      "Mon travail comporte beaucoup de responsabilités",
      "Je suis souvent sous pression au travail",
      "Je reçois le respect que je mérite de mes supérieurs",
      "Je reçois le respect que je mérite de mes collègues",
      "Je reçois un soutien adéquat dans les situations difficiles",
      "Je suis traité(e) équitablement au travail",
      "Mes perspectives de promotion sont satisfaisantes",
      "Mon salaire est adéquat",
      "Ma sécurité d'emploi est satisfaisante",
      "Ma position professionnelle correspond à ma formation",
      "Je reçois la reconnaissance que je mérite",
      "La situation que j'occupe correspond à mes efforts"
    ],
    en: [
      "I am often required to work overtime",
      "My job requires a lot of physical effort",
      "My job has become more and more demanding",
      "I often have interruptions and disturbances at work",
      "My job involves a lot of responsibility",
      "I am often under time pressure at work",
      "I receive the respect I deserve from my superiors",
      "I receive the respect I deserve from my colleagues",
      "I receive adequate support in difficult situations",
      "I am treated fairly at work",
      "My job promotion prospects are satisfactory",
      "My salary is adequate",
      "My job security is satisfactory",
      "My job status corresponds to my education and training",
      "I receive the recognition I deserve",
      "My current position corresponds to my efforts"
    ]
  },
  "JAWS": {
    fr: [
      "Mon travail m'a rendu(e) content(e)",
      "Mon travail m'a rendu(e) enthousiaste",
      "Mon travail m'a inspiré(e)",
      "Au travail, je me suis senti(e) plein(e) d'énergie",
      "Mon travail m'a procuré de la satisfaction",
      "Mon travail m'a rendu(e) excité(e)",
      "Au travail, je me suis senti(e) calme",
      "Au travail, je me suis senti(e) détendu(e)",
      "Mon travail m'a rendu(e) paisible",
      "Au travail, je me suis senti(e) à l'aise",
      "Mon travail m'a rendu(e) anxieux(se)",
      "Mon travail m'a rendu(e) nerveux(se)",
      "Mon travail m'a effrayé(e)",
      "Mon travail m'a rendu(e) tendu(e)",
      "Mon travail m'a rendu(e) en colère",
      "Mon travail m'a frustré(e)",
      "Mon travail m'a rendu(e) furieux(se)",
      "Mon travail m'a mis(e) de mauvaise humeur",
      "Mon travail m'a découragé(e)",
      "Mon travail m'a déprimé(e)"
    ],
    en: [
      "My job made me feel happy",
      "My job made me feel enthusiastic",
      "My job inspired me",
      "At work, I felt full of energy",
      "My job gave me a sense of satisfaction",
      "My job made me feel excited",
      "At work, I felt calm",
      "At work, I felt relaxed",
      "My job made me feel peaceful",
      "At work, I felt at ease",
      "My job made me feel anxious",
      "My job made me feel nervous",
      "My job frightened me",
      "My job made me feel tense",
      "My job made me feel angry",
      "My job frustrated me",
      "My job made me feel furious",
      "My job put me in a bad mood",
      "My job discouraged me",
      "My job made me feel depressed"
    ]
  },
  "MAYO-WBI": {
    fr: [
      "Avez-vous ressenti du sens dans votre travail ?",
      "Avez-vous trouvé votre travail satisfaisant ?",
      "Votre charge de travail était-elle raisonnable ?",
      "Aviez-vous un bon équilibre entre vie professionnelle et vie personnelle ?",
      "Vous êtes-vous senti(e) soutenu(e) par votre environnement de travail ?",
      "Avez-vous disposé de suffisamment de contrôle sur vos tâches ?",
      "Avez-vous eu le sentiment d'être épuisé(e) ?",
      "Avez-vous eu des pensées de quitter votre emploi ?",
      "Vous êtes-vous senti(e) globalement bien dans votre travail ?"
    ],
    en: [
      "Have you found meaning in your work?",
      "Have you found your work satisfying?",
      "Has your workload been reasonable?",
      "Have you had a good work-life balance?",
      "Have you felt supported by your work environment?",
      "Have you had sufficient control over your tasks?",
      "Have you felt burned out?",
      "Have you had thoughts of leaving your job?",
      "Have you felt overall good about your work?"
    ]
  },
  "PSS-10": {
    fr: [
      "Combien de fois avez-vous été dérangé(e) par quelque chose d'inattendu ?",
      "Combien de fois avez-vous eu l'impression de ne pas pouvoir contrôler les choses importantes de votre vie ?",
      "Combien de fois vous êtes-vous senti(e) nerveux(se) et stressé(e) ?",
      "Combien de fois avez-vous traité avec succès les petits problèmes et ennuis quotidiens ?",
      "Combien de fois avez-vous senti que vous faisiez face efficacement aux changements importants dans votre vie ?",
      "Combien de fois avez-vous eu confiance en votre capacité à gérer vos problèmes personnels ?",
      "Combien de fois avez-vous senti que les choses allaient dans votre sens ?",
      "Combien de fois avez-vous pensé que vous ne pouviez pas faire face à toutes les choses que vous deviez faire ?",
      "Combien de fois avez-vous pu contrôler les irritations de votre vie ?",
      "Combien de fois avez-vous senti que vous maîtrisiez la situation ?"
    ],
    en: [
      "How often have you been upset because of something that happened unexpectedly?",
      "How often have you felt that you were unable to control the important things in your life?",
      "How often have you felt nervous and stressed?",
      "How often have you dealt successfully with day to day problems and annoyances?",
      "How often have you felt that you were effectively coping with important changes in your life?",
      "How often have you felt confident about your ability to handle your personal problems?",
      "How often have you felt that things were going your way?",
      "How often have you found that you could not cope with all the things you had to do?",
      "How often have you been able to control irritations in your life?",
      "How often have you felt that you were on top of things?"
    ]
  },
  "NIOSH": {
    fr: [
      "Globalement, êtes-vous satisfait(e) de votre vie ?",
      "Globalement, êtes-vous satisfait(e) de votre travail ?",
      "Votre travail a-t-il un sens pour vous ?",
      "Vous sentez-vous engagé(e) dans votre travail ?",
      "Avez-vous suffisamment d'énergie pour accomplir vos tâches ?",
      "Votre environnement de travail est-il sûr et sain ?",
      "Avez-vous accès aux ressources nécessaires pour votre travail ?",
      "Vos relations avec vos collègues sont-elles positives ?",
      "Vos relations avec votre superviseur sont-elles positives ?",
      "Pouvez-vous équilibrer travail et vie personnelle ?",
      "Avez-vous des opportunités de développement professionnel ?",
      "Vous sentez-vous valorisé(e) et reconnu(e) au travail ?",
      "Votre rémunération est-elle équitable par rapport à votre travail ?",
      "Votre charge de travail est-elle gérable ?",
      "Avez-vous de l'autonomie dans votre travail ?",
      "Votre lieu de travail offre-t-il des programmes de bien-être ?",
      "Avez-vous accès à des ressources de soutien en santé mentale ?",
      "Êtes-vous satisfait(e) de vos avantages sociaux ?",
      "Votre travail vous permet-il d'utiliser vos compétences ?",
      "Vous sentez-vous en sécurité d'emploi ?",
      "Votre employeur se soucie-t-il de votre bien-être ?",
      "Avez-vous des opportunités d'avancement ?",
      "Votre travail contribue-t-il à votre épanouissement personnel ?",
      "Êtes-vous satisfait(e) de votre horaire de travail ?",
      "Votre travail est-il stimulant intellectuellement ?",
      "Avez-vous confiance en la direction de votre organisation ?",
      "Votre environnement physique de travail est-il confortable ?",
      "Recevez-vous un feedback régulier sur votre travail ?",
      "Votre travail vous permet-il de maintenir une bonne santé physique ?",
      "Vous sentez-vous respecté(e) par vos supérieurs ?",
      "Êtes-vous optimiste quant à votre avenir professionnel ?"
    ],
    en: [
      "Overall, are you satisfied with your life?",
      "Overall, are you satisfied with your job?",
      "Does your work feel meaningful to you?",
      "Do you feel engaged in your work?",
      "Do you have enough energy to complete your tasks?",
      "Is your work environment safe and healthy?",
      "Do you have access to necessary resources for your job?",
      "Are your relationships with colleagues positive?",
      "Are your relationships with your supervisor positive?",
      "Can you balance work and personal life?",
      "Do you have professional development opportunities?",
      "Do you feel valued and recognized at work?",
      "Is your compensation fair relative to your work?",
      "Is your workload manageable?",
      "Do you have autonomy in your work?",
      "Does your workplace offer wellness programs?",
      "Do you have access to mental health support resources?",
      "Are you satisfied with your benefits?",
      "Does your work allow you to use your skills?",
      "Do you feel job security?",
      "Does your employer care about your well-being?",
      "Do you have advancement opportunities?",
      "Does your work contribute to your personal fulfillment?",
      "Are you satisfied with your work schedule?",
      "Is your work intellectually stimulating?",
      "Do you trust your organization's leadership?",
      "Is your physical work environment comfortable?",
      "Do you receive regular feedback on your work?",
      "Does your work allow you to maintain good physical health?",
      "Do you feel respected by your superiors?",
      "Are you optimistic about your professional future?"
    ]
  },
  "SATIN": {
    fr: [
      // Exigences du travail (1-8)
      "Votre travail exige-t-il de travailler très vite ?",
      "Votre travail exige-t-il de travailler intensément ?",
      "Disposez-vous du temps nécessaire pour faire correctement votre travail ?",
      "Recevez-vous des ordres ou des indications contradictoires ?",
      "Devez-vous penser à trop de choses à la fois ?",
      "Votre travail vous oblige-t-il à cacher vos émotions ?",
      "Votre travail vous met-il en contact avec des personnes en détresse ?",
      "Êtes-vous exposé(e) à des risques d'agression verbale ou physique ?",
      // Autonomie et marges de manœuvre (9-14)
      "Avez-vous la possibilité de prendre des décisions vous-même ?",
      "Pouvez-vous interrompre momentanément votre travail quand vous le souhaitez ?",
      "Votre travail vous permet-il d'apprendre des choses nouvelles ?",
      "Votre travail vous permet-il d'être créatif(ve) ?",
      "Pouvez-vous organiser votre travail de la manière qui vous convient ?",
      "Pouvez-vous influencer les décisions qui sont importantes pour votre travail ?",
      // Rapports sociaux et relations au travail (15-22)
      "Recevez-vous de l'aide de vos collègues quand vous en avez besoin ?",
      "Vos collègues sont-ils à l'écoute de vos difficultés ?",
      "Votre supérieur vous aide-t-il quand c'est nécessaire ?",
      "Votre supérieur prête-t-il attention à ce que vous dites ?",
      "Votre supérieur vous traite-t-il avec respect ?",
      "Votre travail est-il reconnu à sa juste valeur ?",
      "Êtes-vous traité(e) équitablement au travail ?",
      "Les informations dont vous avez besoin vous sont-elles communiquées ?",
      // Conflits de valeurs (23-26)
      "Devez-vous faire des choses que vous désapprouvez ?",
      "Êtes-vous fier(ère) de travailler dans cette organisation ?",
      "Votre travail vous semble-t-il utile aux autres ?",
      "Avez-vous le sentiment de faire un travail de qualité ?",
      // Insécurité de la situation de travail (27-30)
      "Avez-vous peur de perdre votre emploi ?",
      "Craignez-vous des changements non souhaités dans votre situation de travail ?",
      "Votre situation de travail est-elle source d'incertitude ?",
      "Êtes-vous inquiet(e) pour l'avenir de votre entreprise ?",
      // Santé perçue et bien-être (31-35)
      "Comment jugez-vous votre état de santé général ?",
      "Vous sentez-vous fatigué(e) ?",
      "Avez-vous des difficultés à dormir ?",
      "Ressentez-vous des douleurs physiques liées au travail ?",
      "Avez-vous des maux de tête fréquents ?",
      // Vécu au travail (36-40)
      "Vous sentez-vous épuisé(e) émotionnellement par votre travail ?",
      "Vous arrive-t-il d'être débordé(e) par les exigences du travail ?",
      "Arrivez-vous à récupérer de la fatigue du travail ?",
      "Votre travail vous procure-t-il du plaisir ?",
      "Êtes-vous globalement satisfait(e) de votre travail ?"
    ],
    en: [
      // Work demands (1-8)
      "Does your work require you to work very fast?",
      "Does your work require you to work intensively?",
      "Do you have the time needed to do your work properly?",
      "Do you receive contradictory orders or instructions?",
      "Do you have to think about too many things at once?",
      "Does your work require you to hide your emotions?",
      "Does your work put you in contact with distressed people?",
      "Are you exposed to risks of verbal or physical aggression?",
      // Autonomy and decision latitude (9-14)
      "Do you have the possibility to make decisions yourself?",
      "Can you temporarily interrupt your work when you wish?",
      "Does your work allow you to learn new things?",
      "Does your work allow you to be creative?",
      "Can you organize your work the way that suits you?",
      "Can you influence decisions that are important for your work?",
      // Social relationships and work relations (15-22)
      "Do you receive help from your colleagues when you need it?",
      "Are your colleagues attentive to your difficulties?",
      "Does your supervisor help you when necessary?",
      "Does your supervisor pay attention to what you say?",
      "Does your supervisor treat you with respect?",
      "Is your work recognized at its fair value?",
      "Are you treated fairly at work?",
      "Is the information you need communicated to you?",
      // Value conflicts (23-26)
      "Do you have to do things you disapprove of?",
      "Are you proud to work in this organization?",
      "Does your work seem useful to others?",
      "Do you feel you do quality work?",
      // Job insecurity (27-30)
      "Are you afraid of losing your job?",
      "Do you fear unwanted changes in your work situation?",
      "Is your work situation a source of uncertainty?",
      "Are you worried about the future of your company?",
      // Perceived health and well-being (31-35)
      "How do you rate your general health?",
      "Do you feel tired?",
      "Do you have difficulty sleeping?",
      "Do you experience physical pain related to work?",
      "Do you have frequent headaches?",
      // Work experience (36-40)
      "Do you feel emotionally exhausted by your work?",
      "Do you sometimes feel overwhelmed by work demands?",
      "Can you recover from work fatigue?",
      "Does your work give you pleasure?",
      "Are you overall satisfied with your work?"
    ]
  },
  "CDC-WORKSITE": {
    fr: [
      // Soutien organisationnel (1-20)
      "La direction soutient-elle activement les programmes de santé au travail ?",
      "Existe-t-il un comité ou une équipe dédiée à la santé au travail ?",
      "Un budget est-il alloué aux programmes de bien-être ?",
      "Les objectifs de santé sont-ils intégrés à la stratégie de l'entreprise ?",
      "Les managers sont-ils formés à promouvoir la santé des employés ?",
      "Y a-t-il une communication régulière sur les initiatives de santé ?",
      "Les employés sont-ils impliqués dans la conception des programmes ?",
      "Existe-t-il des incitations pour participer aux programmes de santé ?",
      "Les programmes de santé sont-ils évalués régulièrement ?",
      "Y a-t-il un plan d'amélioration continue pour le bien-être ?",
      "L'entreprise a-t-elle une politique de santé écrite ?",
      "Les ressources de santé sont-elles accessibles à tous les employés ?",
      "Y a-t-il un responsable dédié à la santé au travail ?",
      "Les programmes sont-ils adaptés aux besoins des employés ?",
      "L'entreprise collabore-t-elle avec des professionnels de santé ?",
      "Les données de santé sont-elles collectées de manière confidentielle ?",
      "Y a-t-il des partenariats avec des assureurs santé ?",
      "L'entreprise offre-t-elle des congés pour raisons de santé ?",
      "Les programmes de santé incluent-ils les familles des employés ?",
      "Y a-t-il une reconnaissance des efforts de santé des employés ?",
      // Contrôle du tabac (21-35)
      "Existe-t-il une politique sans tabac sur le lieu de travail ?",
      "L'interdiction de fumer couvre-t-elle tous les espaces intérieurs ?",
      "L'interdiction s'étend-elle aux espaces extérieurs ?",
      "Les produits du tabac sont-ils interdits à la vente sur site ?",
      "Y a-t-il des programmes d'aide à l'arrêt du tabac ?",
      "Les traitements de substitution nicotinique sont-ils couverts ?",
      "Des consultations de sevrage tabagique sont-elles proposées ?",
      "Y a-t-il des groupes de soutien pour arrêter de fumer ?",
      "Les vapoteuses sont-elles également interdites ?",
      "La politique antitabac est-elle clairement communiquée ?",
      "Y a-t-il des campagnes de sensibilisation sur le tabac ?",
      "Les managers soutiennent-ils les employés qui arrêtent ?",
      "Le temps de pause pour fumer est-il limité ?",
      "Y a-t-il des incitations financières pour arrêter de fumer ?",
      "Les rechutes sont-elles accompagnées sans jugement ?",
      // Nutrition (36-55)
      "Y a-t-il des options alimentaires saines à la cafétéria ?",
      "Les distributeurs proposent-ils des choix sains ?",
      "L'eau potable est-elle facilement accessible ?",
      "Les aliments sains sont-ils mis en avant visuellement ?",
      "Les informations nutritionnelles sont-elles affichées ?",
      "Y a-t-il des programmes d'éducation nutritionnelle ?",
      "Des consultations avec un nutritionniste sont-elles proposées ?",
      "Les portions servies sont-elles de taille raisonnable ?",
      "Les fruits et légumes frais sont-ils disponibles ?",
      "Y a-t-il des restrictions sur les aliments trop sucrés ?",
      "Les allergènes sont-ils clairement identifiés ?",
      "Y a-t-il des options végétariennes/véganes ?",
      "Les prix des aliments sains sont-ils compétitifs ?",
      "Y a-t-il des défis ou concours de nutrition ?",
      "Des ateliers de cuisine saine sont-ils proposés ?",
      "Les réunions proposent-elles des collations saines ?",
      "Y a-t-il une politique sur les aliments lors des événements ?",
      "L'allaitement maternel est-il soutenu sur le lieu de travail ?",
      "Y a-t-il un espace dédié pour les repas ?",
      "Les horaires permettent-ils des pauses repas suffisantes ?",
      // Activité physique (56-80)
      "Y a-t-il une salle de sport sur place ou à proximité ?",
      "L'entreprise subventionne-t-elle les abonnements sportifs ?",
      "Y a-t-il des cours de fitness sur le lieu de travail ?",
      "Les escaliers sont-ils encouragés plutôt que les ascenseurs ?",
      "Y a-t-il des douches pour les employés actifs ?",
      "Des équipements sportifs sont-ils à disposition ?",
      "Y a-t-il des groupes de marche ou de course ?",
      "Les réunions en marchant sont-elles encouragées ?",
      "Y a-t-il des défis d'activité physique ?",
      "Les bureaux debout sont-ils disponibles ?",
      "Y a-t-il des pauses actives organisées ?",
      "Le vélo pour venir au travail est-il encouragé ?",
      "Y a-t-il un parking vélos sécurisé ?",
      "Des programmes de stretching sont-ils proposés ?",
      "Y a-t-il des équipes sportives d'entreprise ?",
      "Les employés ont-ils du temps pour l'activité physique ?",
      "Y a-t-il des applications ou trackers fournis ?",
      "Les espaces extérieurs sont-ils aménagés pour l'activité ?",
      "Y a-t-il des événements sportifs d'entreprise ?",
      "L'activité physique est-elle valorisée par la direction ?",
      "Y a-t-il des évaluations de condition physique ?",
      "Des programmes personnalisés sont-ils proposés ?",
      "Les blessures sportives sont-elles prises en charge ?",
      "Y a-t-il des cours de yoga ou méditation ?",
      "L'ergonomie des postes favorise-t-elle le mouvement ?",
      // Gestion du stress (81-100)
      "Y a-t-il des programmes de gestion du stress ?",
      "Des formations sur le stress sont-elles proposées ?",
      "Y a-t-il un programme d'aide aux employés (PAE) ?",
      "Le PAE est-il confidentiel et accessible ?",
      "Y a-t-il des espaces de relaxation ?",
      "La charge de travail est-elle régulièrement évaluée ?",
      "Les managers sont-ils formés à détecter le stress ?",
      "Y a-t-il une politique sur l'équilibre vie pro/perso ?",
      "Le télétravail est-il proposé pour réduire le stress ?",
      "Les horaires flexibles sont-ils possibles ?",
      "Y a-t-il des services de conseil psychologique ?",
      "Le harcèlement est-il activement combattu ?",
      "Y a-t-il des formations sur la résilience ?",
      "Les congés sont-ils encouragés et respectés ?",
      "Y a-t-il des activités de team-building ?",
      "La communication interne est-elle transparente ?",
      "Les conflits sont-ils gérés de manière constructive ?",
      "Y a-t-il une reconnaissance du travail bien fait ?",
      "Les attentes sont-elles clairement communiquées ?",
      "Y a-t-il des enquêtes régulières sur le bien-être ?",
      // Prévention et dépistage (101-125)
      "Des dépistages de santé sont-ils proposés sur site ?",
      "La tension artérielle est-elle mesurée régulièrement ?",
      "Le cholestérol est-il dépisté ?",
      "Le diabète est-il dépisté ?",
      "Y a-t-il des dépistages de cancer ?",
      "Les vaccinations sont-elles proposées sur site ?",
      "Y a-t-il des examens de la vue ?",
      "Les examens auditifs sont-ils proposés ?",
      "Y a-t-il des évaluations ergonomiques ?",
      "Les risques cardiovasculaires sont-ils évalués ?",
      "Y a-t-il un suivi de l'IMC ?",
      "Des conseils personnalisés sont-ils donnés après dépistage ?",
      "Les résultats sont-ils confidentiels ?",
      "Y a-t-il des rappels pour les dépistages réguliers ?",
      "Les dépistages sont-ils gratuits pour les employés ?",
      "Y a-t-il des partenariats avec des laboratoires ?",
      "Les maladies professionnelles sont-elles surveillées ?",
      "Y a-t-il des programmes de prévention du cancer ?",
      "La santé mentale est-elle dépistée ?",
      "Y a-t-il des programmes de prévention des addictions ?",
      "Les troubles musculo-squelettiques sont-ils surveillés ?",
      "Y a-t-il une infirmerie sur le lieu de travail ?",
      "Les premiers secours sont-ils enseignés ?",
      "Y a-t-il des défibrillateurs accessibles ?",
      "Un plan d'urgence médicale existe-t-il ?",
      // Maladies chroniques (126-145)
      "Y a-t-il des programmes pour les maladies chroniques ?",
      "Le diabète est-il accompagné spécifiquement ?",
      "L'hypertension est-elle suivie ?",
      "Y a-t-il un soutien pour l'asthme ?",
      "Les maladies cardiaques sont-elles accompagnées ?",
      "Y a-t-il des programmes pour la dépression ?",
      "L'obésité est-elle accompagnée sans stigmatisation ?",
      "Y a-t-il des groupes de soutien pour maladies chroniques ?",
      "Les médicaments chroniques sont-ils couverts ?",
      "Y a-t-il des aménagements pour les maladies chroniques ?",
      "Le retour au travail après maladie est-il accompagné ?",
      "Y a-t-il des programmes de prévention secondaire ?",
      "Les soins préventifs sont-ils remboursés ?",
      "Y a-t-il une coordination avec les médecins traitants ?",
      "Les employés chroniques ont-ils des horaires adaptés ?",
      "Y a-t-il des technologies de suivi de santé ?",
      "Les régimes spéciaux sont-ils accommodés à la cafétéria ?",
      "Y a-t-il un soutien pour les aidants familiaux ?",
      "Les absences pour soins sont-elles facilitées ?",
      "Y a-t-il des programmes de bien-être pour seniors ?",
      // Sécurité et environnement (146-154)
      "L'environnement de travail est-il sûr ?",
      "Les risques professionnels sont-ils évalués régulièrement ?",
      "Y a-t-il des formations à la sécurité ?",
      "Les équipements de protection sont-ils fournis ?",
      "La qualité de l'air intérieur est-elle contrôlée ?",
      "L'éclairage est-il adapté ?",
      "Le bruit est-il contrôlé ?",
      "La température est-elle confortable ?",
      "Y a-t-il une politique de prévention des accidents ?"
    ],
    en: [
      // Organizational support (1-20)
      "Does leadership actively support workplace health programs?",
      "Is there a dedicated health committee or team?",
      "Is a budget allocated to wellness programs?",
      "Are health objectives integrated into company strategy?",
      "Are managers trained to promote employee health?",
      "Is there regular communication about health initiatives?",
      "Are employees involved in program design?",
      "Are there incentives to participate in health programs?",
      "Are health programs regularly evaluated?",
      "Is there a continuous improvement plan for wellness?",
      "Does the company have a written health policy?",
      "Are health resources accessible to all employees?",
      "Is there a dedicated workplace health officer?",
      "Are programs tailored to employee needs?",
      "Does the company collaborate with health professionals?",
      "Is health data collected confidentially?",
      "Are there partnerships with health insurers?",
      "Does the company offer health-related leave?",
      "Do health programs include employee families?",
      "Is there recognition for employee health efforts?",
      // Tobacco control (21-35)
      "Is there a tobacco-free workplace policy?",
      "Does the smoking ban cover all indoor spaces?",
      "Does the ban extend to outdoor spaces?",
      "Are tobacco products banned from sale on-site?",
      "Are smoking cessation programs available?",
      "Are nicotine replacement treatments covered?",
      "Are cessation counseling sessions offered?",
      "Are there support groups to quit smoking?",
      "Are e-cigarettes also banned?",
      "Is the tobacco policy clearly communicated?",
      "Are there tobacco awareness campaigns?",
      "Do managers support employees who quit?",
      "Is smoking break time limited?",
      "Are there financial incentives to quit smoking?",
      "Are relapses supported without judgment?",
      // Nutrition (36-55)
      "Are there healthy food options in the cafeteria?",
      "Do vending machines offer healthy choices?",
      "Is drinking water easily accessible?",
      "Are healthy foods visually highlighted?",
      "Is nutritional information displayed?",
      "Are nutrition education programs offered?",
      "Are nutritionist consultations available?",
      "Are portion sizes reasonable?",
      "Are fresh fruits and vegetables available?",
      "Are there restrictions on sugary foods?",
      "Are allergens clearly identified?",
      "Are vegetarian/vegan options available?",
      "Are healthy food prices competitive?",
      "Are there nutrition challenges or contests?",
      "Are healthy cooking workshops offered?",
      "Do meetings offer healthy snacks?",
      "Is there a policy on food at events?",
      "Is breastfeeding supported in the workplace?",
      "Is there a dedicated space for meals?",
      "Do schedules allow sufficient meal breaks?",
      // Physical activity (56-80)
      "Is there an on-site or nearby gym?",
      "Does the company subsidize gym memberships?",
      "Are fitness classes offered at work?",
      "Are stairs encouraged over elevators?",
      "Are showers available for active employees?",
      "Is sports equipment available?",
      "Are there walking or running groups?",
      "Are walking meetings encouraged?",
      "Are there physical activity challenges?",
      "Are standing desks available?",
      "Are active breaks organized?",
      "Is cycling to work encouraged?",
      "Is there secure bike parking?",
      "Are stretching programs offered?",
      "Are there company sports teams?",
      "Do employees have time for physical activity?",
      "Are apps or trackers provided?",
      "Are outdoor spaces set up for activity?",
      "Are there company sports events?",
      "Is physical activity valued by leadership?",
      "Are fitness assessments offered?",
      "Are personalized programs offered?",
      "Are sports injuries covered?",
      "Are yoga or meditation classes offered?",
      "Does workstation ergonomics promote movement?",
      // Stress management (81-100)
      "Are stress management programs available?",
      "Is stress training offered?",
      "Is there an Employee Assistance Program (EAP)?",
      "Is the EAP confidential and accessible?",
      "Are there relaxation spaces?",
      "Is workload regularly assessed?",
      "Are managers trained to detect stress?",
      "Is there a work-life balance policy?",
      "Is remote work offered to reduce stress?",
      "Are flexible hours possible?",
      "Are psychological counseling services available?",
      "Is harassment actively combated?",
      "Is resilience training offered?",
      "Are vacations encouraged and respected?",
      "Are there team-building activities?",
      "Is internal communication transparent?",
      "Are conflicts managed constructively?",
      "Is good work recognized?",
      "Are expectations clearly communicated?",
      "Are regular well-being surveys conducted?",
      // Prevention and screening (101-125)
      "Are on-site health screenings offered?",
      "Is blood pressure measured regularly?",
      "Is cholesterol screened?",
      "Is diabetes screened?",
      "Are cancer screenings offered?",
      "Are vaccinations offered on-site?",
      "Are vision exams offered?",
      "Are hearing exams offered?",
      "Are ergonomic assessments offered?",
      "Are cardiovascular risks assessed?",
      "Is BMI tracked?",
      "Are personalized recommendations given after screening?",
      "Are results confidential?",
      "Are there reminders for regular screenings?",
      "Are screenings free for employees?",
      "Are there partnerships with laboratories?",
      "Are occupational diseases monitored?",
      "Are there cancer prevention programs?",
      "Is mental health screened?",
      "Are addiction prevention programs offered?",
      "Are musculoskeletal disorders monitored?",
      "Is there an on-site infirmary?",
      "Is first aid taught?",
      "Are defibrillators accessible?",
      "Does a medical emergency plan exist?",
      // Chronic diseases (126-145)
      "Are there chronic disease programs?",
      "Is diabetes specifically supported?",
      "Is hypertension monitored?",
      "Is there asthma support?",
      "Are heart diseases supported?",
      "Are there depression programs?",
      "Is obesity supported without stigma?",
      "Are there chronic disease support groups?",
      "Are chronic medications covered?",
      "Are there accommodations for chronic diseases?",
      "Is return to work after illness supported?",
      "Are secondary prevention programs offered?",
      "Are preventive care costs covered?",
      "Is there coordination with treating physicians?",
      "Do chronic employees have adapted schedules?",
      "Are health tracking technologies offered?",
      "Are special diets accommodated in the cafeteria?",
      "Is there support for family caregivers?",
      "Are care-related absences facilitated?",
      "Are there wellness programs for seniors?",
      // Safety and environment (146-154)
      "Is the work environment safe?",
      "Are occupational risks regularly assessed?",
      "Is safety training provided?",
      "Is protective equipment provided?",
      "Is indoor air quality controlled?",
      "Is lighting adequate?",
      "Is noise controlled?",
      "Is temperature comfortable?",
      "Is there an accident prevention policy?"
    ]
  },
  "JCQ": {
    fr: [
      // Latitude décisionnelle - Utilisation des compétences (1-6)
      "Mon travail me permet d'apprendre des choses nouvelles",
      "Mon travail demande un niveau élevé de qualification",
      "Dans mon travail, je dois faire preuve de créativité",
      "Mon travail consiste à refaire toujours les mêmes choses",
      "Mon travail me permet de prendre souvent des décisions moi-même",
      "Mon travail demande beaucoup de variété",
      // Latitude décisionnelle - Autorité décisionnelle (7-9)
      "J'ai la possibilité d'influencer le déroulement de mon travail",
      "J'ai la liberté de décider comment je fais mon travail",
      "J'ai mon mot à dire sur ce qui se passe dans mon travail",
      // Demande psychologique (10-14)
      "Mon travail demande de travailler très vite",
      "Mon travail demande de travailler intensément",
      "On me demande d'effectuer une quantité de travail excessive",
      "Je dispose du temps nécessaire pour exécuter correctement mon travail",
      "Je reçois des ordres contradictoires de la part d'autres personnes",
      // Soutien social des collègues (15-18)
      "Les collègues avec qui je travaille sont des gens professionnellement compétents",
      "Les collègues avec qui je travaille me manifestent de l'intérêt",
      "Les collègues avec qui je travaille sont amicaux",
      "Les collègues avec qui je travaille m'aident à mener les tâches à bien",
      // Soutien social de la hiérarchie (19-22)
      "Mon supérieur se sent concerné par le bien-être de ses subordonnés",
      "Mon supérieur prête attention à ce que je dis",
      "Mon supérieur m'aide à mener ma tâche à bien",
      "Mon supérieur réussit facilement à faire collaborer ses subordonnés"
    ],
    en: [
      // Decision latitude - Skill discretion (1-6)
      "My job allows me to learn new things",
      "My job requires a high level of skill",
      "In my work, I have to be creative",
      "My job consists of doing the same things over and over",
      "My job allows me to make decisions on my own",
      "My job requires a lot of variety",
      // Decision latitude - Decision authority (7-9)
      "I have the opportunity to influence how my work is done",
      "I have the freedom to decide how I do my job",
      "I have a say in what happens in my work",
      // Psychological demands (10-14)
      "My job requires working very fast",
      "My job requires working intensively",
      "I am asked to do an excessive amount of work",
      "I have enough time to get my work done properly",
      "I receive conflicting demands from others",
      // Co-worker social support (15-18)
      "The colleagues I work with are professionally competent",
      "The colleagues I work with show interest in me",
      "The colleagues I work with are friendly",
      "The colleagues I work with help me get the work done",
      // Supervisor social support (19-22)
      "My supervisor is concerned about the welfare of subordinates",
      "My supervisor pays attention to what I say",
      "My supervisor helps me get my work done",
      "My supervisor is successful in getting people to work together"
    ]
  },
  "COPSOQ-FULL": {
    fr: [
      "Votre travail exige-t-il que vous travailliez très vite ?",
      "Votre travail exige-t-il que vous travailliez intensément ?",
      "Avez-vous suffisamment de temps pour accomplir vos tâches ?",
      "Devez-vous négliger certaines tâches car vous en avez trop ?",
      "Avez-vous de l'influence sur votre travail ?",
      "Pouvez-vous décider quand prendre une pause ?",
      "Votre travail vous permet-il d'apprendre de nouvelles choses ?",
      "Votre travail exige-t-il de la créativité ?",
      "Votre travail a-t-il du sens pour vous ?",
      "Vous sentez-vous motivé(e) et impliqué(e) dans votre travail ?",
      "Recevez-vous de l'aide et du soutien de vos collègues ?",
      "Vos collègues sont-ils prêts à vous écouter ?",
      "Recevez-vous de l'aide de votre supérieur immédiat ?",
      "Votre supérieur vous parle-t-il de la qualité de votre travail ?",
      "Êtes-vous traité(e) équitablement au travail ?",
      "Existe-t-il des conflits entre vous et vos collègues ?",
      "Êtes-vous exposé(e) à du harcèlement au travail ?",
      "Vous sentez-vous épuisé(e) émotionnellement ?",
      "Vous sentez-vous physiquement épuisé(e) ?",
      "Avez-vous des difficultés à vous détendre après le travail ?",
      "Êtes-vous satisfait(e) de votre travail en général ?",
      "Recommanderiez-vous votre lieu de travail à d'autres ?",
      "Pensez-vous souvent à quitter votre emploi ?",
      "Votre travail affecte-t-il négativement votre vie privée ?"
    ],
    en: [
      "Does your work require you to work very fast?",
      "Does your work require you to work intensively?",
      "Do you have enough time to complete your tasks?",
      "Do you have to neglect some tasks because you have too many?",
      "Do you have influence on your work?",
      "Can you decide when to take a break?",
      "Does your work allow you to learn new things?",
      "Does your work require creativity?",
      "Does your work have meaning for you?",
      "Do you feel motivated and involved in your work?",
      "Do you receive help and support from your colleagues?",
      "Are your colleagues willing to listen to you?",
      "Do you receive help from your immediate supervisor?",
      "Does your supervisor talk to you about the quality of your work?",
      "Are you treated fairly at work?",
      "Are there conflicts between you and your colleagues?",
      "Are you exposed to harassment at work?",
      "Do you feel emotionally exhausted?",
      "Do you feel physically exhausted?",
      "Do you have difficulty relaxing after work?",
      "Are you satisfied with your job in general?",
      "Would you recommend your workplace to others?",
      "Do you often think about leaving your job?",
      "Does your work negatively affect your private life?"
    ]
  }
};

const responseOptions = {
  fr: {
    "PHQ-9": ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    "PHQ-2": ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    "GAD-7": ["Jamais", "Plusieurs jours", "Plus de la moitié du temps", "Presque tous les jours"],
    "DASS": ["Ne s'applique pas du tout", "S'applique un peu ou une partie du temps", "S'applique beaucoup ou une bonne partie du temps", "S'applique tout à fait ou la plupart du temps"],
    "PCL-5": ["Pas du tout", "Un peu", "Modérément", "Beaucoup", "Énormément"],
    "WHO-5": ["Jamais", "Rarement", "Moins de la moitié du temps", "Plus de la moitié du temps", "La plupart du temps", "Tout le temps"],
    "K10": ["Jamais", "Rarement", "Parfois", "La plupart du temps", "Tout le temps"],
    "COPSOQ": ["Jamais/Presque jamais", "Rarement", "Parfois", "Souvent", "Toujours"],
    "JCQ": ["Pas du tout d'accord", "Pas d'accord", "D'accord", "Tout à fait d'accord"],
    "AUDIT": {
      0: ["Jamais", "Mensuel ou moins", "2-4 fois par mois", "2-3 fois par semaine", "4 fois ou plus par semaine"],
      1: ["1 ou 2", "3 ou 4", "5 ou 6", "7 à 9", "10 ou plus"],
      2: ["Jamais", "Moins d'une fois par mois", "Mensuel", "Hebdomadaire", "Quotidien ou presque"],
      8: ["Non", "", "Oui, mais pas au cours de l'année écoulée", "", "Oui, au cours de l'année écoulée"],
      9: ["Non", "", "Oui, mais pas au cours de l'année écoulée", "", "Oui, au cours de l'année écoulée"]
    },
    "WEMWBS": ["Jamais", "Rarement", "Parfois", "Souvent", "Tout le temps"],
    "UWES-9": ["Jamais", "Presque jamais", "Rarement", "Parfois", "Souvent", "Très souvent", "Toujours"],
    "DIENER": ["Pas du tout d'accord", "Pas d'accord", "Légèrement pas d'accord", "Ni d'accord ni pas d'accord", "Légèrement d'accord", "D'accord", "Tout à fait d'accord"],
    "ERI": ["Pas du tout d'accord", "Pas d'accord", "D'accord", "Tout à fait d'accord"],
    "JAWS": ["Jamais", "Rarement", "Parfois", "Assez souvent", "Très souvent"],
    "MAYO-WBI": ["Oui", "Non"],
    "PSS-10": ["Jamais", "Presque jamais", "Parfois", "Assez souvent", "Très souvent"],
    "NIOSH": ["Pas du tout d'accord", "Pas d'accord", "Neutre", "D'accord", "Tout à fait d'accord"],
    "SATIN": ["Pas du tout", "Un peu", "Modérément", "Assez", "Beaucoup"],
    "CDC-WORKSITE": ["Non", "Oui"],
    "COPSOQ-FULL": ["Jamais/Presque jamais", "Rarement", "Parfois", "Souvent", "Toujours"]
  },
  en: {
    "PHQ-9": ["Not at all", "Several days", "More than half the days", "Nearly every day"],
    "PHQ-2": ["Not at all", "Several days", "More than half the days", "Nearly every day"],
    "GAD-7": ["Not at all", "Several days", "More than half the days", "Nearly every day"],
    "DASS": ["Did not apply to me at all", "Applied to me to some degree", "Applied to me a considerable degree", "Applied to me very much"],
    "PCL-5": ["Not at all", "A little bit", "Moderately", "Quite a bit", "Extremely"],
    "WHO-5": ["At no time", "Some of the time", "Less than half the time", "More than half the time", "Most of the time", "All of the time"],
    "K10": ["None of the time", "A little of the time", "Some of the time", "Most of the time", "All of the time"],
    "COPSOQ": ["Never/Hardly ever", "Seldom", "Sometimes", "Often", "Always"],
    "JCQ": ["Strongly disagree", "Disagree", "Agree", "Strongly agree"],
    "AUDIT": {
      0: ["Never", "Monthly or less", "2-4 times a month", "2-3 times a week", "4 or more times a week"],
      1: ["1 or 2", "3 or 4", "5 or 6", "7 to 9", "10 or more"],
      2: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
      8: ["No", "", "Yes, but not in the last year", "", "Yes, during the last year"],
      9: ["No", "", "Yes, but not in the last year", "", "Yes, during the last year"]
    },
    "WEMWBS": ["None of the time", "Rarely", "Some of the time", "Often", "All of the time"],
    "UWES-9": ["Never", "Almost never", "Rarely", "Sometimes", "Often", "Very often", "Always"],
    "DIENER": ["Strongly disagree", "Disagree", "Slightly disagree", "Neither agree nor disagree", "Slightly agree", "Agree", "Strongly agree"],
    "ERI": ["Strongly disagree", "Disagree", "Agree", "Strongly agree"],
    "JAWS": ["Never", "Rarely", "Sometimes", "Quite often", "Very often"],
    "MAYO-WBI": ["Yes", "No"],
    "PSS-10": ["Never", "Almost never", "Sometimes", "Fairly often", "Very often"],
    "NIOSH": ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"],
    "SATIN": ["Not at all", "A little", "Moderately", "Quite a bit", "Very much"],
    "CDC-WORKSITE": ["No", "Yes"],
    "COPSOQ-FULL": ["Never/Hardly ever", "Seldom", "Sometimes", "Often", "Always"]
  }
};

const translations = {
  fr: {
    question: "Question",
    of: "sur",
    previous: "Précédent",
    next: "Suivant",
    submit: "Terminer",
    submitting: "Envoi..."
  },
  en: {
    question: "Question",
    of: "of",
    previous: "Previous",
    next: "Next",
    submit: "Submit",
    submitting: "Submitting..."
  }
};

export default function AssessmentTest({ testType, onComplete, language }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = translations[language];
  const testQuestions = questions[testType][language];
  const totalQuestions = testQuestions.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  const getOptionsForQuestion = () => {
    const opts = responseOptions[language][testType];
    if (testType === "AUDIT" && typeof opts === "object") {
      return opts[currentQuestion] || opts[2];
    }
    return opts;
  };

  const options = getOptionsForQuestion();

  const handleResponse = (value) => {
    setResponses({ ...responses, [currentQuestion]: parseInt(value) });
  };

  const handleNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateScore = () => {
    return Object.values(responses).reduce((sum, val) => sum + val, 0);
  };

  const getSeverityLevel = (score) => {
    if (testType === "PHQ-9") {
      if (score <= 4) return "minimal";
      if (score <= 9) return "mild";
      if (score <= 14) return "moderate";
      if (score <= 19) return "moderately_severe";
      return "severe";
    } else if (testType === "PHQ-2") {
      if (score <= 2) return "minimal";
      if (score <= 5) return "moderate";
      return "severe";
    } else if (testType === "GAD-7") {
      if (score <= 4) return "minimal";
      if (score <= 9) return "mild";
      if (score <= 14) return "moderate";
      return "severe";
    } else if (testType === "DASS") {
      if (score <= 29) return "minimal";
      if (score <= 39) return "mild";
      if (score <= 49) return "moderate";
      return "severe";
    } else if (testType === "PCL-5") {
      if (score < 31) return "minimal";
      if (score <= 45) return "moderate";
      return "severe";
    } else if (testType === "WHO-5") {
      if (score >= 13) return "minimal";
      if (score >= 10) return "mild";
      return "moderate";
    } else if (testType === "K10") {
      if (score <= 15) return "minimal";
      if (score <= 21) return "mild";
      if (score <= 29) return "moderate";
      return "severe";
    } else if (testType === "COPSOQ") {
      // COPSOQ: 44 questions, 0-4 each (0-176 range)
      if (score >= 140) return "minimal";
      if (score >= 105) return "mild";
      if (score >= 70) return "moderate";
      return "severe";
    } else if (testType === "JCQ") {
      // JCQ: 22 questions, 0-3 each (0-66 range), higher = better work conditions
      if (score >= 52) return "minimal";
      if (score >= 40) return "mild";
      if (score >= 28) return "moderate";
      return "severe";
    } else if (testType === "AUDIT") {
      if (score <= 7) return "minimal";
      if (score <= 15) return "moderate";
      return "severe";
    } else if (testType === "WEMWBS") {
      // WEMWBS: higher = better (14-70 range)
      if (score >= 52) return "minimal";
      if (score >= 40) return "mild";
      if (score >= 32) return "moderate";
      return "severe";
    } else if (testType === "UWES-9") {
      // UWES-9: 9 questions, 0-6 each (0-54 range), higher = more engaged
      if (score >= 45) return "minimal";
      if (score >= 36) return "mild";
      if (score >= 27) return "moderate";
      return "severe";
    } else if (testType === "DIENER") {
      // Diener Flourishing Scale: 8 questions, 0-6 each (0-48 range), higher = better
      if (score >= 40) return "minimal";
      if (score >= 32) return "mild";
      if (score >= 24) return "moderate";
      return "severe";
    } else if (testType === "ERI") {
      // ERI: effort (1-6) vs reward (7-16) imbalance
      const effortScore = Object.entries(responses)
        .filter(([k]) => parseInt(k) < 6)
        .reduce((sum, [, v]) => sum + v, 0);
      const rewardScore = Object.entries(responses)
        .filter(([k]) => parseInt(k) >= 6)
        .reduce((sum, [, v]) => sum + v, 0);
      const ratio = effortScore / (rewardScore || 1);
      if (ratio <= 0.8) return "minimal";
      if (ratio <= 1.0) return "mild";
      if (ratio <= 1.2) return "moderate";
      return "severe";
    } else if (testType === "JAWS") {
      // JAWS: items 1-10 positive, 11-20 negative
      const positiveScore = Object.entries(responses)
        .filter(([k]) => parseInt(k) < 10)
        .reduce((sum, [, v]) => sum + v, 0);
      const negativeScore = Object.entries(responses)
        .filter(([k]) => parseInt(k) >= 10)
        .reduce((sum, [, v]) => sum + v, 0);
      const wellbeing = positiveScore - negativeScore;
      if (wellbeing >= 20) return "minimal";
      if (wellbeing >= 10) return "mild";
      if (wellbeing >= 0) return "moderate";
      return "severe";
    } else if (testType === "MAYO-WBI") {
      // Mayo WBI: 0-9, lower = better
      if (score <= 2) return "minimal";
      if (score <= 4) return "mild";
      if (score <= 6) return "moderate";
      return "severe";
    } else if (testType === "PSS-10") {
      // PSS-10: 0-40, lower = less stress
      if (score <= 13) return "minimal";
      if (score <= 20) return "mild";
      if (score <= 26) return "moderate";
      return "severe";
    } else if (testType === "NIOSH") {
      // NIOSH: higher = better (0-124 range for 31 questions, 0-4 each)
      if (score >= 105) return "minimal";
      if (score >= 80) return "mild";
      if (score >= 55) return "moderate";
      return "severe";
    } else if (testType === "SATIN") {
      // SATIN: 40 questions, 0-4 each (0-160 range), higher = better
      if (score >= 128) return "minimal";
      if (score >= 96) return "mild";
      if (score >= 64) return "moderate";
      return "severe";
    } else if (testType === "CDC-WORKSITE") {
      // CDC: 154 questions oui/non (0-1), higher = better workplace health support
      if (score >= 120) return "minimal";
      if (score >= 90) return "mild";
      if (score >= 60) return "moderate";
      return "severe";
    } else if (testType === "COPSOQ-FULL") {
      // COPSOQ Full: complex, overall lower stress = better
      if (score <= 40) return "minimal";
      if (score <= 60) return "mild";
      if (score <= 80) return "moderate";
      return "severe";
    }
    return "minimal";
  };

  const getRecommendations = (severityLevel, lang) => {
    const recs = {
      fr: {
        minimal: ["Continuez vos bonnes pratiques de bien-être", "Pratiquez la méditation régulièrement", "Maintenez une routine de sommeil saine"],
        mild: ["Envisagez des exercices de relaxation quotidiens", "Parlez-en à un ami ou proche", "Explorez nos ressources de gestion du stress"],
        moderate: ["Consultez un professionnel de santé mentale", "Utilisez nos exercices de pleine conscience", "Rejoignez un groupe de soutien"],
        moderately_severe: ["Consultez rapidement un professionnel", "Envisagez une thérapie régulière", "Utilisez nos ressources d'urgence si nécessaire"],
        severe: ["Consultez immédiatement un professionnel", "Contactez une ligne d'écoute si besoin", "Ne restez pas seul(e) avec ces pensées"]
      },
      en: {
        minimal: ["Continue your good wellness practices", "Practice meditation regularly", "Maintain a healthy sleep routine"],
        mild: ["Consider daily relaxation exercises", "Talk to a friend or loved one", "Explore our stress management resources"],
        moderate: ["Consult a mental health professional", "Use our mindfulness exercises", "Join a support group"],
        moderately_severe: ["Consult a professional soon", "Consider regular therapy", "Use our emergency resources if needed"],
        severe: ["Consult a professional immediately", "Contact a helpline if needed", "Don't stay alone with these thoughts"]
      }
    };
    return recs[lang][severityLevel] || [];
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const totalScore = calculateScore();
    const severityLevel = getSeverityLevel(totalScore);
    const recommendations = getRecommendations(severityLevel, language);

    const assessmentData = {
      assessment_type: testType,
      date: new Date().toISOString(),
      responses: responses,
      total_score: totalScore,
      severity_level: severityLevel,
      recommendations: recommendations
    };

    await base44.entities.WellnessAssessment.create(assessmentData);
    
    // Award badges after assessment completion
    try {
      await base44.functions.invoke('awardBadges', {});
    } catch (error) {
      console.error('Error awarding badges:', error);
    }
    
    onComplete(assessmentData);
    setIsSubmitting(false);
  };

  const isCurrentAnswered = responses[currentQuestion] !== undefined;
  const allAnswered = Object.keys(responses).length === totalQuestions;

  return (
    <Card className="border-none shadow-2xl">
      <CardHeader>
        <div className="space-y-4">
          <CardTitle className="text-2xl font-bold text-gray-900">
            {t.question} {currentQuestion + 1} {t.of} {totalQuestions}
          </CardTitle>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <p className="text-lg text-gray-900 font-medium leading-relaxed">
              {testQuestions[currentQuestion]}
            </p>

            <RadioGroup
              value={responses[currentQuestion]?.toString()}
              onValueChange={handleResponse}
              className="space-y-3"
            >
              {options.filter(opt => opt).map((option, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-base">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className="px-8"
              >
                {t.previous}
              </Button>

              {currentQuestion < totalQuestions - 1 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={!isCurrentAnswered}
                  className="px-8 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                >
                  {t.next}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!allAnswered || isSubmitting}
                  className="px-8 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
                >
                  {isSubmitting ? t.submitting : t.submit}
                </Button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}