import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

const translations = {
  fr: {
    title: "Conditions d'utilisation",
    subtitle: "Règles et conditions d'utilisation de la plateforme",
    acceptance: {
      title: "Acceptation des conditions",
      content: "En accédant et en utilisant Mon Esprit Sain, vous acceptez d'être lié par ces conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre plateforme."
    },
    services: {
      title: "Description des services",
      content: "Mon Esprit Sain est une plateforme de bien-être mental qui propose :\n\n• Des outils de suivi de l'humeur et d'auto-évaluation\n• Des consultations avec des professionnels de la santé mentale\n• Des ressources éducatives\n• Une communauté de soutien\n\nNos services ne remplacent pas un traitement médical ou une thérapie en personne en cas d'urgence."
    },
    account: {
      title: "Compte utilisateur",
      content: "Pour utiliser certains services, vous devez créer un compte. Vous vous engagez à :\n\n• Fournir des informations exactes et à jour\n• Maintenir la confidentialité de votre mot de passe\n• Ne pas partager votre compte\n• Nous informer de toute utilisation non autorisée\n\nVous êtes responsable de toutes les activités effectuées sous votre compte."
    },
    usage: {
      title: "Utilisation acceptable",
      content: "Vous vous engagez à utiliser la plateforme de manière appropriée. Il est interdit de :\n\n• Harceler, menacer ou intimider d'autres utilisateurs\n• Publier du contenu offensant, illégal ou inapproprié\n• Usurper l'identité d'une autre personne\n• Violer les droits de propriété intellectuelle\n• Tenter d'accéder de manière non autorisée au système\n• Utiliser la plateforme à des fins commerciales sans autorisation"
    },
    health: {
      title: "Avertissement santé",
      content: "IMPORTANT :\n\n• Notre plateforme n'est pas un service d'urgence\n• En cas de crise, contactez immédiatement les services d'urgence\n• Les informations fournies sont à titre éducatif uniquement\n• Elles ne remplacent pas un diagnostic ou un traitement médical\n• Consultez toujours un professionnel de santé qualifié\n\nNous ne sommes pas responsables des décisions prises sur la base des informations de notre plateforme."
    },
    therapists: {
      title: "Relations avec les thérapeutes",
      content: "Les thérapeutes sur notre plateforme sont des professionnels indépendants. Mon Esprit Sain :\n\n• Facilite la mise en relation mais n'emploie pas les thérapeutes\n• Ne peut garantir les résultats des consultations\n• N'intervient pas dans la relation thérapeutique\n• Vérifie les qualifications des professionnels inscrits\n\nLa relation thérapeutique est directe entre vous et le professionnel."
    },
    payment: {
      title: "Paiements et abonnements",
      content: "Les tarifs de nos services sont indiqués en francs CFA (FCFA).\n\n• Les abonnements sont renouvelés automatiquement\n• Vous pouvez annuler à tout moment depuis votre compte\n• Les remboursements suivent notre politique de remboursement\n• Les consultations sont facturées séparément selon les tarifs des thérapeutes"
    },
    content: {
      title: "Contenu utilisateur",
      content: "En publiant du contenu sur notre plateforme, vous nous accordez :\n\n• Une licence non exclusive d'utilisation\n• Le droit de modérer et supprimer le contenu inapproprié\n• Le droit d'utiliser votre contenu pour améliorer nos services\n\nVous conservez tous vos droits sur votre contenu."
    },
    termination: {
      title: "Résiliation",
      content: "Nous nous réservons le droit de :\n\n• Suspendre ou résilier votre compte en cas de violation des conditions\n• Modifier ou interrompre les services sans préavis\n• Supprimer du contenu qui viole nos règles\n\nVous pouvez fermer votre compte à tout moment depuis les paramètres."
    },
    liability: {
      title: "Limitation de responsabilité",
      content: "Dans les limites autorisées par la loi, Mon Esprit Sain ne sera pas responsable :\n\n• Des dommages indirects ou consécutifs\n• De la perte de données ou de profits\n• De l'interruption de service\n• Des actions ou omissions des thérapeutes\n\nNotre responsabilité totale est limitée au montant payé au cours des 6 derniers mois."
    },
    changes: {
      title: "Modifications des conditions",
      content: "Nous pouvons modifier ces conditions à tout moment. Les modifications prennent effet dès leur publication. Votre utilisation continue de la plateforme après les modifications constitue votre acceptation des nouvelles conditions."
    },
    law: {
      title: "Droit applicable",
      content: "Ces conditions sont régies par le droit ivoirien. Tout litige sera soumis à la juridiction exclusive des tribunaux de Côte d'Ivoire.\n\nEn cas de conflit entre la version française et anglaise, la version française prévaut."
    },
    contact: {
      title: "Contact",
      content: "Pour toute question concernant ces conditions :\n\nEmail : legal@monespritsain.ci\nAdresse : Mon Esprit Sain, Abidjan, Cocody, Côte d'Ivoire"
    }
  },
  en: {
    title: "Terms of Use",
    subtitle: "Rules and conditions for using the platform",
    acceptance: {
      title: "Acceptance of Terms",
      content: "By accessing and using My Healthy Mind, you agree to be bound by these terms of use. If you do not accept these terms, please do not use our platform."
    },
    services: {
      title: "Description of Services",
      content: "My Healthy Mind is a mental wellness platform that offers:\n\n• Mood tracking and self-assessment tools\n• Consultations with mental health professionals\n• Educational resources\n• A support community\n\nOur services do not replace medical treatment or in-person therapy in case of emergency."
    },
    account: {
      title: "User Account",
      content: "To use certain services, you must create an account. You agree to:\n\n• Provide accurate and up-to-date information\n• Maintain the confidentiality of your password\n• Not share your account\n• Inform us of any unauthorized use\n\nYou are responsible for all activities performed under your account."
    },
    usage: {
      title: "Acceptable Use",
      content: "You agree to use the platform appropriately. It is prohibited to:\n\n• Harass, threaten or intimidate other users\n• Post offensive, illegal or inappropriate content\n• Impersonate another person\n• Violate intellectual property rights\n• Attempt unauthorized access to the system\n• Use the platform for commercial purposes without authorization"
    },
    health: {
      title: "Health Warning",
      content: "IMPORTANT:\n\n• Our platform is not an emergency service\n• In case of crisis, immediately contact emergency services\n• Information provided is for educational purposes only\n• It does not replace medical diagnosis or treatment\n• Always consult a qualified health professional\n\nWe are not responsible for decisions made based on information from our platform."
    },
    therapists: {
      title: "Relations with Therapists",
      content: "Therapists on our platform are independent professionals. My Healthy Mind:\n\n• Facilitates connection but does not employ therapists\n• Cannot guarantee consultation results\n• Does not intervene in the therapeutic relationship\n• Verifies qualifications of registered professionals\n\nThe therapeutic relationship is direct between you and the professional."
    },
    payment: {
      title: "Payments and Subscriptions",
      content: "Our service rates are indicated in CFA francs (XOF).\n\n• Subscriptions are automatically renewed\n• You can cancel at any time from your account\n• Refunds follow our refund policy\n• Consultations are billed separately according to therapist rates"
    },
    content: {
      title: "User Content",
      content: "By posting content on our platform, you grant us:\n\n• A non-exclusive license to use\n• The right to moderate and remove inappropriate content\n• The right to use your content to improve our services\n\nYou retain all rights to your content."
    },
    termination: {
      title: "Termination",
      content: "We reserve the right to:\n\n• Suspend or terminate your account for terms violations\n• Modify or discontinue services without notice\n• Remove content that violates our rules\n\nYou can close your account at any time from settings."
    },
    liability: {
      title: "Limitation of Liability",
      content: "To the extent permitted by law, My Healthy Mind will not be liable for:\n\n• Indirect or consequential damages\n• Loss of data or profits\n• Service interruption\n• Actions or omissions of therapists\n\nOur total liability is limited to the amount paid in the last 6 months."
    },
    changes: {
      title: "Changes to Terms",
      content: "We may modify these terms at any time. Changes take effect upon publication. Your continued use of the platform after changes constitutes your acceptance of the new terms."
    },
    law: {
      title: "Applicable Law",
      content: "These terms are governed by Ivorian law. Any dispute will be subject to the exclusive jurisdiction of the courts of Côte d'Ivoire.\n\nIn case of conflict between French and English versions, the French version prevails."
    },
    contact: {
      title: "Contact",
      content: "For any questions regarding these terms:\n\nEmail: legal@monespritsain.ci\nAddress: My Healthy Mind, Abidjan, Cocody, Côte d'Ivoire"
    }
  }
};

export default function Terms() {
  const [language, setLanguage] = useState("fr");

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  const sections = [
    t.acceptance,
    t.services,
    t.account,
    t.usage,
    t.health,
    t.therapists,
    t.payment,
    t.content,
    t.termination,
    t.liability,
    t.changes,
    t.law,
    t.contact
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">
            {t.subtitle}
          </p>
        </div>

        <div className="space-y-6">
          {sections.map((section, index) => (
            <Card key={index} className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                  {section.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          Dernière mise à jour : Novembre 2024
        </div>
      </div>
    </div>
  );
}