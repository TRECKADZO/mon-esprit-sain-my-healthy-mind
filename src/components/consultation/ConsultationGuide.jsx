import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Clock, HeartHandshake, MessageCircleQuestion, Info } from "lucide-react";

const CONTENT = {
  fr: {
    beforeTitle: "A. Avant le rendez-vous",
    before: [
      {
        title: "Consulter n'est pas une faiblesse",
        text: "Prendre rendez-vous pour sa santé mentale, c'est comme aller voir un médecin quand on a de la fièvre. Demander de l'aide est une décision courageuse et lucide, pas un aveu d'échec."
      },
      {
        title: "À quoi vous attendre",
        text: "Un premier rendez-vous sert surtout à faire connaissance. Le professionnel vous posera des questions sur ce qui vous amène, votre sommeil, votre quotidien, votre entourage. Il n'y a pas d'examen douloureux, et vous n'avez rien à prouver."
      },
      {
        title: "Combien de temps ça dure",
        text: "En général entre 30 et 60 minutes. La première séance peut être un peu plus longue, le temps de comprendre votre situation. Vous pouvez demander la durée exacte quand vous prenez rendez-vous."
      },
      {
        title: "Faut-il tout raconter ?",
        text: "Non. Vous choisissez ce que vous partagez et à quel rythme. Vous pouvez dire : « Je préfère y aller doucement » ou « Je ne suis pas prêt(e) à parler de ça aujourd'hui ». Un bon professionnel respecte votre rythme."
      }
    ],
    beforeBox: "Ce que vous dites reste confidentiel, sauf danger grave pour vous ou pour quelqu'un d'autre. Vous pouvez poser la question dès la première séance.",
    duringTitle: "C. Pendant la consultation",
    during: [
      {
        title: "Vous pouvez dire si vous n'êtes pas à l'aise",
        text: "« Je me sens mal à l'aise », « J'ai besoin d'une pause », « Je ne comprends pas cette question ». Ces phrases sont normales et utiles : elles font partie du travail."
      },
      {
        title: "Posez des questions sur sa façon de travailler",
        text: "Quelle approche utilisez-vous ? À quelle fréquence nous verrons-nous ? Comment se passe le paiement ? Est-ce confidentiel ? Vous avez le droit de savoir avant de vous engager."
      },
      {
        title: "C'est normal d'être ému(e)",
        text: "Pleurer, avoir la voix qui tremble, perdre ses mots ou rester silencieux : c'est fréquent lors d'une première séance, et ce n'est pas un problème. Vous pouvez même le dire à voix haute."
      }
    ],
    afterTitle: "D. Après la consultation",
    after: [
      {
        title: "Comment savoir si ce professionnel me convient",
        text: "Vous vous sentez écouté(e) et pas jugé(e). Vous avez pu parler à votre rythme. Vous repartez avec une idée un peu plus claire de la suite. C'est souvent le meilleur indicateur."
      },
      {
        title: "Si ça n'a pas accroché",
        text: "Cela arrive, et ce n'est pas de votre faute. Changer de professionnel est courant : ce n'est pas un échec, c'est chercher la bonne personne pour vous. L'important est de ne pas rester seul(e)."
      },
      {
        title: "La régularité compte",
        text: "Les progrès viennent souvent de séances régulières, pas d'une séance unique. Mieux vaut un rythme réaliste (par exemple toutes les deux semaines) qu'un rythme parfait que vous abandonnerez."
      }
    ],
    afterBox: "Prévoyez le trajet et le paiement à l'avance, surtout si vous venez de loin. Pour une séance vidéo, testez votre connexion et choisissez un endroit calme où vous pouvez parler librement."
  },
  en: {
    beforeTitle: "A. Before the appointment",
    before: [
      {
        title: "Getting help is not weakness",
        text: "Booking an appointment for your mental health is like seeing a doctor when you have a fever. Asking for help is a brave, clear-headed decision, not a failure."
      },
      {
        title: "What to expect",
        text: "A first appointment is mostly about getting to know each other. The professional will ask about what brings you there, your sleep, your daily life, the people around you. There is no painful examination, and you have nothing to prove."
      },
      {
        title: "How long it lasts",
        text: "Usually between 30 and 60 minutes. The first session can be a little longer, to understand your situation. You can ask for the exact length when you book."
      },
      {
        title: "Do I have to tell everything?",
        text: "No. You choose what you share and at what pace. You can say: « I would rather take it slowly » or « I am not ready to talk about that today ». A good professional respects your pace."
      }
    ],
    beforeBox: "What you say stays confidential, except in case of serious danger to you or someone else. You can ask about this at the first session.",
    duringTitle: "C. During the session",
    during: [
      {
        title: "You can say when you feel uncomfortable",
        text: "« I feel uncomfortable », « I need a pause », « I don't understand that question ». These sentences are normal and useful: they are part of the work."
      },
      {
        title: "Ask about the way they work",
        text: "Which approach do you use? How often will we meet? How does payment work? Is this confidential? You have the right to know before committing."
      },
      {
        title: "It is normal to feel emotional",
        text: "Crying, a shaking voice, losing your words or staying silent: this is common in a first session, and it is not a problem. You can even say it out loud."
      }
    ],
    afterTitle: "D. After the session",
    after: [
      {
        title: "How to know if this professional suits you",
        text: "You feel heard and not judged. You were able to speak at your own pace. You leave with a slightly clearer idea of what comes next. That is usually the best sign."
      },
      {
        title: "If it did not click",
        text: "It happens, and it is not your fault. Changing professionals is common: not a failure, just looking for the right person for you. What matters is not staying alone."
      },
      {
        title: "Consistency matters",
        text: "Progress usually comes from regular sessions, not a single one. A realistic rhythm (for example every two weeks) is better than a perfect rhythm you will drop."
      }
    ],
    afterBox: "Plan your travel and payment in advance, especially if you come from far away. For a video session, test your connection and choose a quiet place where you can speak freely."
  }
};

function Block({ icon: Icon, title, items, box, tint }) {
  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center gap-2">
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}>
            <Icon className="h-4 w-4" />
          </span>
          <h2 className="text-base font-bold text-gray-900">{title}</h2>
        </div>
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.title}>
              <p className="text-sm font-semibold text-gray-800">{item.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{item.text}</p>
            </div>
          ))}
        </div>
        {box && (
          <p className="flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-900">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {box}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default function ConsultationGuide({ language }) {
  const c = CONTENT[language] || CONTENT.fr;
  return (
    <div className="space-y-4">
      <Block
        icon={ShieldCheck}
        tint="bg-emerald-50 text-emerald-700"
        title={c.beforeTitle}
        items={c.before}
        box={c.beforeBox}
      />
      <Block
        icon={MessageCircleQuestion}
        tint="bg-indigo-50 text-indigo-700"
        title={c.duringTitle}
        items={c.during}
      />
      <Block
        icon={HeartHandshake}
        tint="bg-rose-50 text-rose-700"
        title={c.afterTitle}
        items={c.after}
        box={c.afterBox}
      />
      <p className="flex items-center gap-2 px-1 text-xs text-gray-500">
        <Clock className="h-3.5 w-3.5" />
        {language === "fr"
          ? "Prévoyez 15 minutes pour lire cette page et noter vos questions."
          : "Allow 15 minutes to read this page and write down your questions."}
      </p>
    </div>
  );
}