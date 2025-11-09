import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale } from "lucide-react";

const translations = {
  fr: {
    title: "Mentions légales",
    subtitle: "Informations légales et réglementaires",
    editor: {
      title: "Éditeur du site",
      content: "Mon Esprit Sain\nAbidjan, Cocody\nCôte d'Ivoire\nEmail: contact@monespritsain.ci\nTéléphone: +225 XX XX XX XX XX"
    },
    host: {
      title: "Hébergement",
      content: "Ce site est hébergé par Base44\nSan Francisco, CA, États-Unis\nhttps://base44.com"
    },
    director: {
      title: "Directeur de publication",
      content: "Le directeur de publication est le représentant légal de Mon Esprit Sain."
    },
    property: {
      title: "Propriété intellectuelle",
      content: "L'ensemble du contenu de ce site (textes, images, vidéos, logos, etc.) est la propriété exclusive de Mon Esprit Sain, sauf mention contraire.\n\nToute reproduction, représentation, modification, publication, adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf autorisation écrite préalable."
    },
    liability: {
      title: "Responsabilité",
      content: "Mon Esprit Sain s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées sur ce site. Toutefois, nous ne pouvons garantir l'exactitude, la précision ou l'exhaustivité des informations mises à disposition.\n\nLe site ne saurait être tenu responsable des dommages directs ou indirects qui pourraient résulter de l'accès au site ou de l'utilisation des informations."
    },
    data: {
      title: "Données personnelles",
      content: "Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi ivoirienne sur la protection des données personnelles, vous disposez d'un droit d'accès, de rectification, de suppression et d'opposition au traitement de vos données personnelles.\n\nPour plus d'informations, consultez notre Politique de confidentialité."
    },
    cookies: {
      title: "Cookies",
      content: "Ce site utilise des cookies pour améliorer l'expérience utilisateur et analyser le trafic. Vous pouvez accepter ou refuser les cookies via les paramètres de votre navigateur."
    },
    law: {
      title: "Droit applicable",
      content: "Les présentes mentions légales sont régies par le droit ivoirien. En cas de litige, les tribunaux ivoiriens seront seuls compétents."
    }
  },
  en: {
    title: "Legal Notice",
    subtitle: "Legal and regulatory information",
    editor: {
      title: "Site Publisher",
      content: "My Healthy Mind\nAbidjan, Cocody\nCôte d'Ivoire\nEmail: contact@monespritsain.ci\nPhone: +225 XX XX XX XX XX"
    },
    host: {
      title: "Hosting",
      content: "This site is hosted by Base44\nSan Francisco, CA, United States\nhttps://base44.com"
    },
    director: {
      title: "Publication Director",
      content: "The publication director is the legal representative of My Healthy Mind."
    },
    property: {
      title: "Intellectual Property",
      content: "All content on this site (texts, images, videos, logos, etc.) is the exclusive property of My Healthy Mind, unless otherwise stated.\n\nAny reproduction, representation, modification, publication, adaptation of all or part of the site elements, whatever the means or process used, is prohibited without prior written authorization."
    },
    liability: {
      title: "Liability",
      content: "My Healthy Mind strives to ensure the accuracy and updating of information published on this site. However, we cannot guarantee the accuracy, precision or completeness of the information made available.\n\nThe site cannot be held responsible for direct or indirect damages that may result from access to the site or use of the information."
    },
    data: {
      title: "Personal Data",
      content: "In accordance with the General Data Protection Regulation (GDPR) and Ivorian law on the protection of personal data, you have the right to access, rectify, delete and object to the processing of your personal data.\n\nFor more information, see our Privacy Policy."
    },
    cookies: {
      title: "Cookies",
      content: "This site uses cookies to improve user experience and analyze traffic. You can accept or refuse cookies through your browser settings."
    },
    law: {
      title: "Applicable Law",
      content: "These legal notices are governed by Ivorian law. In case of dispute, Ivorian courts will have sole jurisdiction."
    }
  }
};

export default function Legal() {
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
    t.editor,
    t.host,
    t.director,
    t.property,
    t.liability,
    t.data,
    t.cookies,
    t.law
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <Scale className="w-8 h-8 text-white" />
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