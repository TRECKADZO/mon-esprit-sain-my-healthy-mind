import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

const translations = {
  fr: {
    title: "Politique de confidentialité",
    subtitle: "Comment nous protégeons et utilisons vos données",
    intro: {
      title: "Introduction",
      content: "Chez Mon Esprit Sain, la protection de vos données personnelles est une priorité. Cette politique de confidentialité explique comment nous collectons, utilisons, stockons et protégeons vos informations personnelles."
    },
    collection: {
      title: "Données collectées",
      content: "Nous collectons les données suivantes :\n\n• Informations d'identification (nom, email, pays)\n• Données de santé mentale (journal d'humeur, évaluations)\n• Données d'utilisation de la plateforme\n• Informations de communication avec les thérapeutes\n\nToutes les données de santé sont considérées comme sensibles et bénéficient d'une protection renforcée."
    },
    usage: {
      title: "Utilisation des données",
      content: "Vos données sont utilisées pour :\n\n• Fournir nos services (suivi d'humeur, évaluations)\n• Faciliter les consultations avec les thérapeutes\n• Personnaliser votre expérience\n• Améliorer nos services\n• Respecter nos obligations légales\n\nNous ne vendons jamais vos données personnelles à des tiers."
    },
    sharing: {
      title: "Partage des données",
      content: "Vos données peuvent être partagées uniquement dans les cas suivants :\n\n• Avec votre thérapeute (sur votre demande explicite)\n• Avec les autorités en cas d'urgence ou d'obligation légale\n• Avec nos prestataires de services techniques (hébergement, analytics)\n\nTous nos partenaires sont tenus au respect strict de la confidentialité."
    },
    security: {
      title: "Sécurité",
      content: "Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles pour protéger vos données :\n\n• Chiffrement des données en transit et au repos\n• Accès restreint aux données sensibles\n• Audits de sécurité réguliers\n• Formation du personnel à la protection des données\n• Sauvegarde régulière des données"
    },
    rights: {
      title: "Vos droits",
      content: "Conformément au RGPD, vous disposez des droits suivants :\n\n• Droit d'accès à vos données\n• Droit de rectification\n• Droit à l'effacement (droit à l'oubli)\n• Droit à la portabilité\n• Droit d'opposition au traitement\n• Droit de retirer votre consentement\n\nPour exercer vos droits, contactez-nous à : privacy@monespritsain.ci"
    },
    retention: {
      title: "Conservation des données",
      content: "Nous conservons vos données :\n\n• Données de compte : pendant toute la durée de votre inscription\n• Données de santé : 5 ans après votre dernière activité\n• Données de facturation : 10 ans (obligation légale)\n\nVous pouvez demander la suppression de vos données à tout moment."
    },
    cookies: {
      title: "Cookies et traceurs",
      content: "Nous utilisons des cookies pour :\n\n• Maintenir votre session\n• Mémoriser vos préférences\n• Analyser l'utilisation du site\n• Améliorer nos services\n\nVous pouvez gérer vos préférences de cookies dans les paramètres de votre navigateur."
    },
    children: {
      title: "Mineurs",
      content: "Nos services ne sont pas destinés aux personnes de moins de 18 ans. Si vous êtes mineur, vous devez obtenir le consentement de vos parents ou tuteurs légaux avant d'utiliser notre plateforme."
    },
    changes: {
      title: "Modifications",
      content: "Nous nous réservons le droit de modifier cette politique de confidentialité. Toute modification sera publiée sur cette page et vous sera notifiée par email si elle est substantielle."
    },
    contact: {
      title: "Contact",
      content: "Pour toute question concernant cette politique de confidentialité :\n\nEmail : privacy@monespritsain.ci\nAdresse : Mon Esprit Sain, Abidjan, Cocody, Côte d'Ivoire"
    }
  },
  en: {
    title: "Privacy Policy",
    subtitle: "How we protect and use your data",
    intro: {
      title: "Introduction",
      content: "At My Healthy Mind, protecting your personal data is a priority. This privacy policy explains how we collect, use, store and protect your personal information."
    },
    collection: {
      title: "Data Collected",
      content: "We collect the following data:\n\n• Identification information (name, email, country)\n• Mental health data (mood journal, assessments)\n• Platform usage data\n• Communication with therapists\n\nAll health data is considered sensitive and receives enhanced protection."
    },
    usage: {
      title: "Data Usage",
      content: "Your data is used to:\n\n• Provide our services (mood tracking, assessments)\n• Facilitate consultations with therapists\n• Personalize your experience\n• Improve our services\n• Comply with legal obligations\n\nWe never sell your personal data to third parties."
    },
    sharing: {
      title: "Data Sharing",
      content: "Your data may be shared only in the following cases:\n\n• With your therapist (at your explicit request)\n• With authorities in case of emergency or legal obligation\n• With our technical service providers (hosting, analytics)\n\nAll our partners are bound by strict confidentiality."
    },
    security: {
      title: "Security",
      content: "We implement technical and organizational security measures to protect your data:\n\n• Data encryption in transit and at rest\n• Restricted access to sensitive data\n• Regular security audits\n• Staff training on data protection\n• Regular data backups"
    },
    rights: {
      title: "Your Rights",
      content: "In accordance with GDPR, you have the following rights:\n\n• Right to access your data\n• Right to rectification\n• Right to erasure (right to be forgotten)\n• Right to portability\n• Right to object to processing\n• Right to withdraw consent\n\nTo exercise your rights, contact us at: privacy@monespritsain.ci"
    },
    retention: {
      title: "Data Retention",
      content: "We keep your data:\n\n• Account data: for the duration of your registration\n• Health data: 5 years after your last activity\n• Billing data: 10 years (legal obligation)\n\nYou can request deletion of your data at any time."
    },
    cookies: {
      title: "Cookies and Trackers",
      content: "We use cookies to:\n\n• Maintain your session\n• Remember your preferences\n• Analyze site usage\n• Improve our services\n\nYou can manage your cookie preferences in your browser settings."
    },
    children: {
      title: "Minors",
      content: "Our services are not intended for persons under 18 years of age. If you are a minor, you must obtain the consent of your parents or legal guardians before using our platform."
    },
    changes: {
      title: "Changes",
      content: "We reserve the right to modify this privacy policy. Any changes will be posted on this page and you will be notified by email if they are substantial."
    },
    contact: {
      title: "Contact",
      content: "For any questions regarding this privacy policy:\n\nEmail: privacy@monespritsain.ci\nAddress: My Healthy Mind, Abidjan, Cocody, Côte d'Ivoire"
    }
  }
};

export default function Privacy() {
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
    t.intro,
    t.collection,
    t.usage,
    t.sharing,
    t.security,
    t.rights,
    t.retention,
    t.cookies,
    t.children,
    t.changes,
    t.contact
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <Shield className="w-8 h-8 text-white" />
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