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
      "Avez-vous la possibilité d'influencer les décisions importantes pour votre travail ?",
      "Avez-vous la possibilité d'organiser votre travail comme vous le souhaitez ?",
      "Pouvez-vous utiliser vos compétences ou en développer de nouvelles ?",
      "Votre travail est-il stimulant sur le plan intellectuel ?",
      "Devez-vous travailler très vite ?",
      "Votre travail nécessite-t-il que vous travailliez intensément ?",
      "Avez-vous le temps de faire tout votre travail ?",
      "Recevez-vous de l'aide et du soutien de vos collègues ?",
      "Recevez-vous de l'aide et du soutien de votre supérieur immédiat ?",
      "Êtes-vous reconnu(e) et apprécié(e) par votre direction ?",
      "La direction vous traite-t-elle avec respect ?",
      "Êtes-vous exposé(e) à des conflits ou des désaccords au travail ?"
    ],
    en: [
      "Do you have the opportunity to influence decisions that are important for your work?",
      "Can you organize your work the way you want?",
      "Can you use your skills or develop new ones?",
      "Is your work intellectually stimulating?",
      "Do you have to work very fast?",
      "Does your work require you to work intensively?",
      "Do you have enough time to do your work?",
      "Do you get help and support from your colleagues?",
      "Do you get help and support from your immediate superior?",
      "Are you recognized and appreciated by your management?",
      "Does management treat you with respect?",
      "Are you exposed to conflicts or disagreements at work?"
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
      "Je suis enthousiaste pour mon travail",
      "Je suis immergé(e) dans mon travail",
      "Je me sens fort(e) et vigoureux(se) pour mon travail",
      "Mon travail m'inspire",
      "Quand je travaille, j'oublie tout ce qui se passe autour de moi",
      "Mon travail me passionne",
      "Je me sens heureux(se) quand je travaille intensément",
      "Je suis fier(ère) de mon travail"
    ],
    en: [
      "At my work, I feel bursting with energy",
      "I am enthusiastic about my job",
      "I am immersed in my work",
      "I feel strong and vigorous for my work",
      "My job inspires me",
      "When I am working, I forget everything else around me",
      "I am passionate about my job",
      "I feel happy when I am working intensely",
      "I am proud of the work that I do"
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
      "Votre travail vous permet-il d'utiliser vos compétences ?",
      "Votre travail est-il varié et intéressant ?",
      "Avez-vous la possibilité d'apprendre de nouvelles choses ?",
      "Pouvez-vous organiser votre travail comme vous le souhaitez ?",
      "Recevez-vous des informations claires sur ce qu'on attend de vous ?",
      "Vos objectifs de travail sont-ils réalistes et atteignables ?",
      "Disposez-vous des moyens nécessaires pour faire votre travail ?",
      "Êtes-vous consulté(e) avant les décisions vous concernant ?",
      "Pouvez-vous compter sur l'aide de vos collègues ?",
      "Pouvez-vous compter sur l'aide de votre hiérarchie ?",
      "Vos efforts sont-ils reconnus à leur juste valeur ?",
      "Êtes-vous traité(e) avec respect et considération ?",
      "Votre travail vous semble-t-il utile à la société ?",
      "Êtes-vous fier(ère) de votre travail ?",
      "Votre travail vous procure-t-il du plaisir ?",
      "Ressentez-vous du stress au travail ?",
      "Arrivez-vous à récupérer après le travail ?",
      "Votre sommeil est-il perturbé par le travail ?",
      "Avez-vous des conflits avec vos collègues ?",
      "Votre charge de travail est-elle excessive ?",
      "Vous sentez-vous épuisé(e) émotionnellement ?",
      "Avez-vous des difficultés à concilier vie pro/perso ?",
      "Ressentez-vous de l'anxiété liée au travail ?",
      "Avez-vous des douleurs physiques liées au travail ?"
    ],
    en: [
      "Does your work allow you to use your skills?",
      "Is your work varied and interesting?",
      "Do you have the opportunity to learn new things?",
      "Can you organize your work as you wish?",
      "Do you receive clear information about what is expected of you?",
      "Are your work objectives realistic and achievable?",
      "Do you have the necessary means to do your work?",
      "Are you consulted before decisions that affect you?",
      "Can you count on help from your colleagues?",
      "Can you count on help from your management?",
      "Are your efforts recognized fairly?",
      "Are you treated with respect and consideration?",
      "Does your work seem useful to society?",
      "Are you proud of your work?",
      "Does your work give you pleasure?",
      "Do you feel stressed at work?",
      "Can you recover after work?",
      "Is your sleep disturbed by work?",
      "Do you have conflicts with colleagues?",
      "Is your workload excessive?",
      "Do you feel emotionally exhausted?",
      "Do you have difficulties balancing work/life?",
      "Do you feel work-related anxiety?",
      "Do you have physical pain related to work?"
    ]
  },
  "CDC-WORKSITE": {
    fr: [
      "Votre employeur propose-t-il des programmes de bien-être ?",
      "Avez-vous accès à des ressources de santé mentale au travail ?",
      "Votre lieu de travail encourage-t-il l'activité physique ?",
      "Avez-vous accès à des options alimentaires saines au travail ?",
      "Votre employeur soutient-il l'arrêt du tabac ?",
      "Y a-t-il des politiques de gestion du stress au travail ?",
      "Votre employeur propose-t-il des bilans de santé réguliers ?",
      "Y a-t-il une politique de prévention des risques professionnels ?",
      "Êtes-vous informé(e) des ressources de santé disponibles ?",
      "Votre environnement de travail favorise-t-il la santé ?",
      "Avez-vous des pauses suffisantes pendant la journée ?",
      "Votre poste de travail est-il ergonomique ?",
      "La direction soutient-elle les initiatives de santé ?",
      "Y a-t-il des programmes de vaccination au travail ?",
      "Votre employeur encourage-t-il les examens de dépistage ?"
    ],
    en: [
      "Does your employer offer wellness programs?",
      "Do you have access to mental health resources at work?",
      "Does your workplace encourage physical activity?",
      "Do you have access to healthy food options at work?",
      "Does your employer support smoking cessation?",
      "Are there stress management policies at work?",
      "Does your employer offer regular health screenings?",
      "Is there an occupational risk prevention policy?",
      "Are you informed about available health resources?",
      "Does your work environment promote health?",
      "Do you have sufficient breaks during the day?",
      "Is your workstation ergonomic?",
      "Does leadership support health initiatives?",
      "Are there vaccination programs at work?",
      "Does your employer encourage preventive screening?"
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
    "AUDIT": {
      0: ["Jamais", "Mensuel ou moins", "2-4 fois par mois", "2-3 fois par semaine", "4 fois ou plus par semaine"],
      1: ["1 ou 2", "3 ou 4", "5 ou 6", "7 à 9", "10 ou plus"],
      2: ["Jamais", "Moins d'une fois par mois", "Mensuel", "Hebdomadaire", "Quotidien ou presque"],
      8: ["Non", "", "Oui, mais pas au cours de l'année écoulée", "", "Oui, au cours de l'année écoulée"],
      9: ["Non", "", "Oui, mais pas au cours de l'année écoulée", "", "Oui, au cours de l'année écoulée"]
    },
    "WEMWBS": ["Jamais", "Rarement", "Parfois", "Souvent", "Tout le temps"],
    "UWES-9": ["Jamais", "Presque jamais", "Rarement", "Parfois", "Souvent", "Très souvent", "Toujours"],
    "ERI": ["Pas du tout d'accord", "Pas d'accord", "D'accord", "Tout à fait d'accord"],
    "JAWS": ["Jamais", "Rarement", "Parfois", "Assez souvent", "Très souvent"],
    "MAYO-WBI": ["Oui", "Non"],
    "PSS-10": ["Jamais", "Presque jamais", "Parfois", "Assez souvent", "Très souvent"],
    "NIOSH": ["Pas du tout d'accord", "Pas d'accord", "Neutre", "D'accord", "Tout à fait d'accord"],
    "SATIN": ["Pas du tout", "Un peu", "Modérément", "Assez", "Beaucoup"],
    "CDC-WORKSITE": ["Non", "Partiellement", "Oui"],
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
    "AUDIT": {
      0: ["Never", "Monthly or less", "2-4 times a month", "2-3 times a week", "4 or more times a week"],
      1: ["1 or 2", "3 or 4", "5 or 6", "7 to 9", "10 or more"],
      2: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
      8: ["No", "", "Yes, but not in the last year", "", "Yes, during the last year"],
      9: ["No", "", "Yes, but not in the last year", "", "Yes, during the last year"]
    },
    "WEMWBS": ["None of the time", "Rarely", "Some of the time", "Often", "All of the time"],
    "UWES-9": ["Never", "Almost never", "Rarely", "Sometimes", "Often", "Very often", "Always"],
    "ERI": ["Strongly disagree", "Disagree", "Agree", "Strongly agree"],
    "JAWS": ["Never", "Rarely", "Sometimes", "Quite often", "Very often"],
    "MAYO-WBI": ["Yes", "No"],
    "PSS-10": ["Never", "Almost never", "Sometimes", "Fairly often", "Very often"],
    "NIOSH": ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"],
    "SATIN": ["Not at all", "A little", "Moderately", "Quite a bit", "Very much"],
    "CDC-WORKSITE": ["No", "Partially", "Yes"],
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
      if (score <= 24) return "minimal";
      if (score <= 36) return "mild";
      if (score <= 48) return "moderate";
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
      // UWES-9: higher = more engaged (0-54 range)
      if (score >= 45) return "minimal";
      if (score >= 36) return "mild";
      if (score >= 27) return "moderate";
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
      // SATIN: 24 questions, complex scoring (items 16-24 are reversed)
      if (score >= 80) return "minimal";
      if (score >= 60) return "mild";
      if (score >= 40) return "moderate";
      return "severe";
    } else if (testType === "CDC-WORKSITE") {
      // CDC: higher = better workplace health support (15 questions, 0-2 each)
      if (score >= 24) return "minimal";
      if (score >= 18) return "mild";
      if (score >= 10) return "moderate";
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
                  onClick={handleNext}
                  disabled={!isCurrentAnswered}
                  className="px-8 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                >
                  {t.next}
                </Button>
              ) : (
                <Button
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