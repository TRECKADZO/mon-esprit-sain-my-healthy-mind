import React from "react";
import { motion } from "framer-motion";

export default function TestimonialsSection({ language }) {
  const t = {
    fr: {
      tag: "Témoignages",
      title: "Ils ont choisi",
      titleAccent: "Mon Esprit Sain",
      testimonials: [
        {
          text: "J'avais du mal à trouver un psy qui me comprend vraiment. Ici, les thérapeutes m'écoutent dans ma réalité. C'est un soulagement immense.",
          author: "Fatoumata D.",
          location: "🇨🇮 Abidjan, Côte d'Ivoire",
          country: "⭐ Membre vérifié",
          rating: 5,
          avatar: "F"
        },
        {
          text: "L'assistant IA m'a aidé pendant une nuit de crise, à 3h du matin. Il n'y avait personne d'autre. Ça m'a sauvé. Ensuite j'ai pris RDV avec une vraie thérapeute.",
          author: "Koffi A.",
          location: "🇨🇦 Montréal, Canada",
          country: "⭐ Membre vérifié",
          rating: 5,
          avatar: "K"
        },
        {
          text: "Les programmes OMS m'ont accompagnée pendant mes moments difficiles. Les exercices sont simples et le suivi de mes progrès me motive chaque jour.",
          author: "Aïcha M.",
          location: "🇫🇷 Lyon, France",
          country: "⭐ Membre vérifié",
          rating: 5,
          avatar: "A"
        },
        {
          text: "Le journal d'humeur m'a aidée à comprendre mes cycles émotionnels. En quelques semaines, j'ai repris le contrôle de mon anxiété.",
          author: "Sofia R.",
          location: "🇧🇷 São Paulo, Brésil",
          country: "⭐ Membre vérifié",
          rating: 5,
          avatar: "S"
        },
        {
          text: "Trouver un soutien en français ici, c'était inespéré. La communauté est bienveillante et les ressources sont d'une grande qualité.",
          author: "Yuki T.",
          location: "🇯🇵 Tokyo, Japon",
          country: "⭐ Membre vérifié",
          rating: 5,
          avatar: "Y"
        },
        {
          text: "Après mon déménagement, je me sentais seule et loin de tout. Cette plateforme m'a reconnectée à moi-même et à une communauté qui comprend.",
          author: "Layla H.",
          location: "🇦🇪 Dubai, Émirats Arabes Unis",
          country: "⭐ Membre vérifié",
          rating: 5,
          avatar: "L"
        }
      ]
    },
    en: {
      tag: "Testimonials",
      title: "They chose",
      titleAccent: "Mon Esprit Sain",
      testimonials: [
        {
          text: "I struggled to find a therapist who truly understands me. Here, therapists listen to my reality. It's an immense relief.",
          author: "Fatoumata D.",
          location: "🇨🇮 Abidjan, Côte d'Ivoire",
          country: "⭐ Verified member",
          rating: 5,
          avatar: "F"
        },
        {
          text: "The AI assistant helped me during a crisis at 3am. There was no one else. It saved me. Then I booked a session with a real therapist.",
          author: "Koffi A.",
          location: "🇨🇦 Montréal, Canada",
          country: "⭐ Verified member",
          rating: 5,
          avatar: "K"
        },
        {
          text: "The WHO programs helped me through difficult times. The exercises are simple and tracking my progress motivates me every day.",
          author: "Aïcha M.",
          location: "🇫🇷 Lyon, France",
          country: "⭐ Verified member",
          rating: 5,
          avatar: "A"
        },
        {
          text: "The mood journal helped me understand my emotional cycles. Within weeks, I regained control over my anxiety.",
          author: "Sofia R.",
          location: "🇧🇷 São Paulo, Brazil",
          country: "⭐ Verified member",
          rating: 5,
          avatar: "S"
        },
        {
          text: "Finding French-language support here was unexpected. The community is caring and the resources are of great quality.",
          author: "Yuki T.",
          location: "🇯🇵 Tokyo, Japan",
          country: "⭐ Verified member",
          rating: 5,
          avatar: "Y"
        },
        {
          text: "After moving abroad, I felt isolated and far from everything. This platform reconnected me to myself and to a community that understands.",
          author: "Layla H.",
          location: "🇦🇪 Dubai, UAE",
          country: "⭐ Verified member",
          rating: 5,
          avatar: "L"
        }
      ]
    }
  }[language];

  const gradients = [
    "from-violet-500 to-purple-600",
    "from-cyan-500 to-blue-600",
    "from-emerald-500 to-teal-600"
  ];

  return (
    <section className="py-28 bg-[#0B0F1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-emerald-400 text-sm font-semibold uppercase tracking-widest">{t.tag}</span>
          <h2 className="text-4xl md:text-5xl font-black text-white mt-3">
            {t.title}{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">{t.titleAccent}</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {t.testimonials.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col"
            >
              <div className="flex gap-1 mb-5">
                {Array(item.rating).fill(0).map((_, j) => (
                  <span key={j} className="text-yellow-400 text-base">★</span>
                ))}
              </div>
              <p className="text-white/75 text-base leading-relaxed flex-1 italic">"{item.text}"</p>
              <div className="flex items-center gap-3 mt-6 pt-6 border-t border-white/10">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradients[i]} flex items-center justify-center text-white font-bold`}>
                  {item.avatar}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{item.author}{item.role ? ` · ${item.role}` : ''}</p>
                  {item.location && (
                    <p className="text-emerald-400/70 text-xs mt-0.5">{item.location}</p>
                  )}
                  <p className="text-white/40 text-xs mt-0.5">{item.country}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}