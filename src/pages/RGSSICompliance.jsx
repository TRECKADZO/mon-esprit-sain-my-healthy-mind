import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Circle, AlertTriangle, Shield, ChevronDown, ChevronUp, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ============================================================
// DONNÉES RGSSI 2025 — 16 domaines, 107 critères, niveaux N1/N2/N3
// ============================================================

const DOMAINS = [
  {
    id: "B1",
    title: "Leadership & Gouvernance",
    icon: "🏛️",
    criteria: [
      { id: "B1.1a", label: "Engagement de la direction en faveur de la sécurité SI", n1: false, n2: true, n3: true },
      { id: "B1.1b", label: "Plan Annuel de Sécurisation (PAS) formalisé", n1: false, n2: false, n3: true },
    ]
  },
  {
    id: "B2",
    title: "Politiques de Sécurité",
    icon: "📋",
    criteria: [
      { id: "B2.1", label: "PSSI documentée, approuvée, diffusée et révisée régulièrement", n1: false, n2: true, n3: true },
    ]
  },
  {
    id: "B3",
    title: "Organisation de la Sécurité",
    icon: "🏢",
    criteria: [
      { id: "B3.1", label: "Rôles et responsabilités SSI définis (RSSI nommé)", n1: false, n2: true, n3: true },
      { id: "B3.2", label: "Séparation des tâches critiques (dev/prod, accès/audit)", n1: false, n2: true, n3: true },
      { id: "B3.3a", label: "Contact établi avec les autorités appropriées", n1: true, n2: true, n3: true },
      { id: "B3.3b", label: "Accord formel de partenariat avec l'ANSSI (CI-CERT)", n1: false, n2: false, n3: true },
      { id: "B3.4a", label: "Contact avec groupes d'intérêt spécifiques en sécurité", n1: false, n2: true, n3: true },
      { id: "B3.4b", label: "Participation aux groupes de travail animés par l'ANSSI", n1: false, n2: false, n3: true },
      { id: "B3.5", label: "Protection des informations sur les terminaux utilisateurs", n1: true, n2: true, n3: true },
      { id: "B3.6", label: "Mesures de sécurité pour le travail à distance", n1: true, n2: true, n3: true },
    ]
  },
  {
    id: "B4",
    title: "Gestion des Risques",
    icon: "⚠️",
    criteria: [
      { id: "B4.1", label: "Collecte et analyse des renseignements sur les menaces", n1: false, n2: true, n3: true },
      { id: "B4.2", label: "Identification des risques et opportunités SSI", n1: false, n2: true, n3: true },
      { id: "B4.3", label: "Processus d'appréciation des risques SSI défini", n1: false, n2: true, n3: true },
      { id: "B4.4a", label: "Processus annuel d'appréciation des risques (probabilité, impact)", n1: false, n2: true, n3: true },
      { id: "B4.4b", label: "Analyse de risques complète tous les 6 mois (périmètre critique)", n1: false, n2: false, n3: true },
    ]
  },
  {
    id: "B5",
    title: "Sécurité des Ressources Humaines",
    icon: "👥",
    criteria: [
      { id: "B5.1", label: "Vérifications d'antécédents avant embauche", n1: true, n2: true, n3: true },
      { id: "B5.2", label: "Responsabilités SSI dans les contrats de travail", n1: true, n2: true, n3: true },
      { id: "B5.3", label: "Direction responsable de l'application des politiques SSI", n1: false, n2: true, n3: true },
      { id: "B5.4a", label: "Programme continu de sensibilisation et formation SSI", n1: true, n2: true, n3: true },
      { id: "B5.4b", label: "Plan de formation annuel pour gestionnaires d'infra critiques", n1: false, n2: false, n3: true },
      { id: "B5.5", label: "Processus disciplinaire formalisé en cas de violation SSI", n1: false, n2: true, n3: true },
      { id: "B5.6", label: "Obligations de confidentialité après fin de contrat", n1: true, n2: true, n3: true },
    ]
  },
  {
    id: "B6",
    title: "Gestion des Actifs",
    icon: "🗄️",
    criteria: [
      { id: "B6.1a", label: "Inventaire exhaustif des actifs informationnels", n1: true, n2: true, n3: true },
      { id: "B6.1b", label: "Inventaire semestriel transmis à l'ANSSI (conditions sécurisées)", n1: false, n2: false, n3: true },
      { id: "B6.2", label: "Règles d'utilisation correcte des informations et actifs", n1: true, n2: true, n3: true },
      { id: "B6.3", label: "Restitution des actifs en fin de contrat", n1: true, n2: true, n3: true },
      { id: "B6.4", label: "Classification des informations (confidentialité, intégrité, disponibilité)", n1: false, n2: true, n3: true },
      { id: "B6.5", label: "Marquage des informations conforme au schéma de classification", n1: false, n2: true, n3: true },
      { id: "B6.6", label: "Gestion sécurisée des supports de stockage (cycle de vie complet)", n1: false, n2: true, n3: true },
    ]
  },
  {
    id: "B7",
    title: "Contrôle d'Accès",
    icon: "🔐",
    criteria: [
      { id: "B7.1", label: "Gestion du cycle de vie des identités numériques", n1: true, n2: true, n3: true },
      { id: "B7.2", label: "Règles de contrôle d'accès physique et logique", n1: true, n2: true, n3: true },
      { id: "B7.3a", label: "Gestion du cycle de vie complet des identités et droits d'accès", n1: true, n2: true, n3: true },
      { id: "B7.3b", label: "Revue semestrielle des droits d'accès", n1: false, n2: false, n3: true },
      { id: "B7.4", label: "Limitation et gestion des droits d'accès privilégiés", n1: true, n2: true, n3: true },
      { id: "B7.5", label: "Processus de gestion des informations d'authentification", n1: true, n2: true, n3: true },
      { id: "B7.6", label: "Restrictions d'accès aux informations selon politique SSI", n1: true, n2: true, n3: true },
      { id: "B7.7", label: "Authentification robuste avec MFA pour accès sensibles", n1: false, n2: true, n3: true },
      { id: "B7.8", label: "Contrôle strict des programmes utilitaires à privilèges", n1: false, n2: true, n3: true },
      { id: "B7.9", label: "Gestion appropriée de l'accès aux codes sources", n1: false, n2: true, n3: true },
    ]
  },
  {
    id: "B8",
    title: "Cryptographie",
    icon: "🔑",
    criteria: [
      { id: "B8.1", label: "Politique cryptographique documentée + gestion des clés", n1: false, n2: true, n3: true },
    ]
  },
  {
    id: "B9",
    title: "Sécurité Physique",
    icon: "🏗️",
    criteria: [
      { id: "B9.1", label: "Périmètres de sécurité physique définis", n1: false, n2: true, n3: true },
      { id: "B9.2", label: "Protection des zones sécurisées (points d'accès)", n1: false, n2: true, n3: true },
      { id: "B9.3", label: "Surveillance continue des locaux", n1: false, n2: true, n3: true },
      { id: "B9.4", label: "Mesures de sécurité physique des bureaux et salles", n1: true, n2: true, n3: true },
      { id: "B9.5", label: "Protection contre menaces physiques et environnementales", n1: true, n2: true, n3: true },
      { id: "B9.6", label: "Mesures de sécurité pour le travail en zones sécurisées", n1: false, n2: true, n3: true },
      { id: "B9.7", label: "Emplacement sécurisé et protection du matériel", n1: true, n2: true, n3: true },
      { id: "B9.8", label: "Protection contre coupures électriques et pannes", n1: false, n2: true, n3: true },
      { id: "B9.9", label: "Sécurité du câblage électrique et télécommunication", n1: true, n2: true, n3: true },
      { id: "B9.10", label: "Maintenance correcte du matériel", n1: true, n2: true, n3: true },
      { id: "B9.11", label: "Gestion des supports de stockage (cycle de vie)", n1: false, n2: true, n3: true },
      { id: "B9.12", label: "Sécurité des actifs hors des locaux", n1: false, n2: true, n3: true },
      { id: "B9.13", label: "Suppression sécurisée avant mise au rebut du matériel", n1: false, n2: true, n3: true },
      { id: "B9.14", label: "Règles de bureau propre et écran vide", n1: true, n2: true, n3: true },
    ]
  },
  {
    id: "B10",
    title: "Sécurité Exploitation",
    icon: "⚙️",
    criteria: [
      { id: "B10.1", label: "Procédures d'exploitation documentées", n1: false, n2: true, n3: true },
      { id: "B10.2", label: "Gestion des configurations (matériel, logiciels, réseaux)", n1: true, n2: true, n3: true },
      { id: "B10.3", label: "Dimensionnement et surveillance des ressources", n1: true, n2: true, n3: true },
      { id: "B10.4", label: "Protection contre les programmes malveillants", n1: true, n2: true, n3: true },
      { id: "B10.5", label: "Filtrage web (contrôle accès aux sites)", n1: true, n2: true, n3: true },
      { id: "B10.6", label: "Prévention de la fuite de données (DLP)", n1: true, n2: true, n3: true },
      { id: "B10.7", label: "Sauvegardes régulières et tests de restauration", n1: true, n2: true, n3: true },
      { id: "B10.8", label: "Suppression sécurisée des informations obsolètes", n1: true, n2: true, n3: true },
      { id: "B10.9", label: "Journalisation des activités, exceptions et événements", n1: true, n2: true, n3: true },
      { id: "B10.10", label: "Surveillance des réseaux et détection comportements anormaux", n1: false, n2: true, n3: true },
      { id: "B10.11", label: "Synchronisation des horloges (sources approuvées)", n1: true, n2: true, n3: true },
      { id: "B10.12", label: "Procédures d'installation sécurisée de logiciels", n1: true, n2: true, n3: true },
      { id: "B10.13", label: "Processus continu de gestion des vulnérabilités", n1: false, n2: true, n3: true },
      { id: "B10.14", label: "Protection des systèmes pendant les tests d'audit", n1: false, n2: true, n3: true },
    ]
  },
  {
    id: "B11",
    title: "Sécurité des Communications",
    icon: "📡",
    criteria: [
      { id: "B11.1", label: "Architecture réseau sécurisée", n1: false, n2: true, n3: true },
      { id: "B11.2", label: "Mécanismes de sécurité des services réseau formalisés", n1: false, n2: false, n3: true },
      { id: "B11.3", label: "Cloisonnement des réseaux par zones", n1: false, n2: true, n3: true },
      { id: "B11.4", label: "Règles de transfert sécurisé des informations", n1: false, n2: true, n3: true },
      { id: "B11.5", label: "Accords de confidentialité/non-divulgation signés", n1: true, n2: true, n3: true },
    ]
  },
  {
    id: "B12",
    title: "Développement & Maintenance",
    icon: "💻",
    criteria: [
      { id: "B12.1", label: "Sécurité intégrée dans la gestion de projet", n1: false, n2: true, n3: true },
      { id: "B12.2", label: "Exigences de sécurité des applications définies", n1: false, n2: true, n3: true },
      { id: "B12.3", label: "Cycle de vie de développement sécurisé (SDL)", n1: false, n2: true, n3: true },
      { id: "B12.4", label: "Principes de codage sécurisé appliqués", n1: false, n2: true, n3: true },
      { id: "B12.5", label: "Procédures de gestion des changements", n1: false, n2: true, n3: true },
      { id: "B12.6", label: "Principes d'ingénierie sécurisée des systèmes", n1: false, n2: true, n3: true },
      { id: "B12.7", label: "Séparation environnements dev/test/production", n1: false, n2: true, n3: true },
      { id: "B12.8", label: "Contrôle du développement externalisé", n1: false, n2: true, n3: true },
      { id: "B12.9", label: "Protection et gestion des informations de test", n1: true, n2: true, n3: true },
      { id: "B12.10", label: "Masquage des données sensibles", n1: false, n2: true, n3: true },
    ]
  },
  {
    id: "B13",
    title: "Relations Fournisseurs",
    icon: "🤝",
    criteria: [
      { id: "B13.1", label: "Clauses de sécurité dans tous les contrats fournisseurs", n1: true, n2: true, n3: true },
      { id: "B13.2", label: "Processus de gestion sécurisée des services cloud", n1: false, n2: true, n3: true },
      { id: "B13.3", label: "Gestion des risques SSI dans la chaîne d'approvisionnement TIC", n1: false, n2: true, n3: true },
      { id: "B13.4", label: "Surveillance régulière des pratiques SSI des fournisseurs", n1: true, n2: true, n3: true },
    ]
  },
  {
    id: "B14",
    title: "Gestion des Incidents",
    icon: "🚨",
    criteria: [
      { id: "B14.1a", label: "Plan de Réponse aux Incidents (PRI) établi", n1: false, n2: true, n3: true },
      { id: "B14.1b", label: "Système de traitement des incidents + rapports transmis à l'ANSSI (6 mois)", n1: false, n2: false, n3: true },
      { id: "B14.2a", label: "Mécanisme de déclaration des événements SSI", n1: false, n2: true, n3: true },
      { id: "B14.2b", label: "Détection technique + déclaration immédiate à l'ANSSI", n1: false, n2: false, n3: true },
      { id: "B14.3", label: "Évaluation et catégorisation des événements SSI", n1: false, n2: true, n3: true },
      { id: "B14.4", label: "Réponse aux incidents conforme aux procédures documentées", n1: false, n2: true, n3: true },
      { id: "B14.5", label: "Retours d'expérience des incidents pour amélioration", n1: false, n2: true, n3: true },
      { id: "B14.6", label: "Procédures forensiques (collecte et intégrité des preuves)", n1: false, n2: true, n3: true },
    ]
  },
  {
    id: "B15",
    title: "Continuité d'Activité",
    icon: "♻️",
    criteria: [
      { id: "B15.1", label: "Plan de maintien de la sécurité pendant perturbation", n1: false, n2: true, n3: true },
      { id: "B15.2", label: "Redondance des moyens de traitement de l'information", n1: false, n2: true, n3: true },
      { id: "B15.3a", label: "PRA/PCA testés régulièrement", n1: false, n2: true, n3: true },
      { id: "B15.3b", label: "PCA mis à disposition de l'ANSSI", n1: false, n2: false, n3: true },
    ]
  },
  {
    id: "B16",
    title: "Conformité",
    icon: "✅",
    criteria: [
      { id: "B16.1", label: "Recensement et conformité aux exigences légales/réglementaires", n1: true, n2: true, n3: true },
      { id: "B16.2", label: "Procédures de protection des droits de propriété intellectuelle", n1: true, n2: true, n3: true },
      { id: "B16.3", label: "Protection des enregistrements (perte, destruction, falsification)", n1: true, n2: true, n3: true },
      { id: "B16.4", label: "Protection de la vie privée et des DCP", n1: true, n2: true, n3: true },
      { id: "B16.5", label: "Révision interne périodique du dispositif SSI", n1: false, n2: true, n3: true },
      { id: "B16.6a", label: "Vérification régulière de conformité aux politiques SSI", n1: true, n2: true, n3: true },
      { id: "B16.6b", label: "Audit par PASSI agréé ANSSI + rapport transmis", n1: false, n2: false, n3: true },
    ]
  }
];

function getCriteriaForLevel(domain, level) {
  return domain.criteria.filter(c => {
    if (level === 1) return c.n1;
    if (level === 2) return c.n1 || c.n2;
    if (level === 3) return c.n1 || c.n2 || c.n3;
    return false;
  });
}

function getLevelBadge(c) {
  if (c.n3 && !c.n2 && !c.n1) return <Badge className="bg-red-100 text-red-700 text-xs">N3</Badge>;
  if (c.n2 && !c.n1) return <Badge className="bg-orange-100 text-orange-700 text-xs">N2+</Badge>;
  return <Badge className="bg-green-100 text-green-700 text-xs">N1+</Badge>;
}

function DomainCard({ domain, level, checkedItems, onToggle }) {
  const [expanded, setExpanded] = useState(false);
  const applicable = getCriteriaForLevel(domain, level);
  const checked = applicable.filter(c => checkedItems[c.id]);
  const score = applicable.length === 0 ? 100 : Math.round((checked.length / applicable.length) * 100);

  const statusColor = score === 100 ? "text-green-600" : score >= 60 ? "text-orange-500" : "text-red-500";
  const barColor = score === 100 ? "bg-green-500" : score >= 60 ? "bg-orange-400" : "bg-red-400";

  return (
    <Card className="border border-gray-200 shadow-sm">
      <div
        className="flex items-center justify-between px-5 py-4 cursor-pointer select-none"
        onClick={() => setExpanded(v => !v)}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{domain.icon}</span>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{domain.id} — {domain.title}</p>
            <p className="text-xs text-gray-500">{checked.length}/{applicable.length} critères validés</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-28 hidden sm:block">
            <Progress value={score} className="h-2" />
          </div>
          <span className={`text-sm font-bold ${statusColor}`}>{score}%</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 space-y-2 border-t border-gray-100 pt-3">
              {applicable.map(c => (
                <label key={c.id} className="flex items-start gap-3 cursor-pointer group">
                  <div className="mt-0.5 flex-shrink-0">
                    {checkedItems[c.id]
                      ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                      : <Circle className="w-5 h-5 text-gray-300 group-hover:text-gray-400" />}
                  </div>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={!!checkedItems[c.id]}
                    onChange={() => onToggle(c.id)}
                  />
                  <div className="flex-1" onClick={() => onToggle(c.id)}>
                    <span className={`text-sm ${checkedItems[c.id] ? "line-through text-gray-400" : "text-gray-700"}`}>
                      {c.label}
                    </span>
                  </div>
                  <div className="flex-shrink-0">{getLevelBadge(c)}</div>
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export default function RGSSICompliance() {
  const [activeLevel, setActiveLevel] = useState(2);
  const [checkedItems, setCheckedItems] = useState({});

  const toggleItem = (id) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Calcul global
  const allCriteria = DOMAINS.flatMap(d => getCriteriaForLevel(d, activeLevel));
  const totalChecked = allCriteria.filter(c => checkedItems[c.id]).length;
  const globalScore = allCriteria.length === 0 ? 0 : Math.round((totalChecked / allCriteria.length) * 100);

  const levelColors = {
    1: "from-green-500 to-emerald-600",
    2: "from-orange-500 to-amber-600",
    3: "from-red-600 to-rose-700"
  };

  const levelLabels = {
    1: "Niveau 1 — Faible exposition",
    2: "Niveau 2 — Données sensibles",
    3: "Niveau 3 — Intérêt vital national"
  };

  const levelDescs = {
    1: "Structures à faible exposition ne traitant pas essentiellement de données sensibles. Mesures de sécurité minimales requises.",
    2: "Organismes traitant des données sensibles ou à caractère personnel. Mesures systématiques, rigoureuses et régulières.",
    3: "Organismes exploitant des données d'intérêt vital pour la nation. Rigueur absolue et anticipation de toute menace significative."
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">RGSSI 2025</h1>
              <p className="text-sm text-gray-500">Référentiel Général de Sécurité des Systèmes d'Information — ANSSI Côte d'Ivoire</p>
            </div>
          </div>
        </motion.div>

        {/* Sélecteur de niveau */}
        <Card className="border-none shadow-lg">
          <CardContent className="p-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Sélectionner votre niveau d'exigence :</p>
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3].map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setActiveLevel(lvl)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    activeLevel === lvl
                      ? `border-transparent bg-gradient-to-r ${levelColors[lvl]} text-white shadow-md`
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <p className={`font-bold text-sm ${activeLevel === lvl ? "text-white" : "text-gray-800"}`}>
                    Niveau {lvl}
                  </p>
                  <p className={`text-xs mt-0.5 ${activeLevel === lvl ? "text-white/80" : "text-gray-500"}`}>
                    {lvl === 1 ? "Faible exposition" : lvl === 2 ? "Données sensibles" : "Intérêt vital"}
                  </p>
                </button>
              ))}
            </div>
            <div className={`mt-4 p-3 rounded-lg bg-gradient-to-r ${levelColors[activeLevel]} bg-opacity-10`}>
              <p className="text-xs text-gray-700 flex gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
                {levelDescs[activeLevel]}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Score global */}
        <Card className={`border-none shadow-xl bg-gradient-to-r ${levelColors[activeLevel]} text-white`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm font-medium">{levelLabels[activeLevel]}</p>
                <p className="text-4xl font-bold mt-1">{globalScore}%</p>
                <p className="text-white/70 text-sm mt-1">
                  {totalChecked} / {allCriteria.length} critères conformes
                </p>
              </div>
              <div className="w-24 h-24 relative">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3.5" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke="white" strokeWidth="3.5"
                    strokeDasharray={`${globalScore} ${100 - globalScore}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  {globalScore === 100
                    ? <CheckCircle2 className="w-8 h-8 text-white" />
                    : globalScore < 40
                    ? <AlertTriangle className="w-8 h-8 text-white" />
                    : <Shield className="w-8 h-8 text-white/80" />}
                </div>
              </div>
            </div>

            {/* Barre de progression */}
            <div className="mt-4">
              <div className="w-full bg-white/20 rounded-full h-2">
                <div
                  className="bg-white rounded-full h-2 transition-all duration-500"
                  style={{ width: `${globalScore}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Domaines */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900 px-1">
            16 Domaines d'Exigences — {allCriteria.length} critères applicables
          </h2>
          {DOMAINS.map(domain => {
            const applicable = getCriteriaForLevel(domain, activeLevel);
            if (applicable.length === 0) return null;
            return (
              <motion.div
                key={domain.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <DomainCard
                  domain={domain}
                  level={activeLevel}
                  checkedItems={checkedItems}
                  onToggle={toggleItem}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Légende */}
        <Card className="border-none bg-gray-50">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-gray-600 mb-2">Légende des niveaux d'exigence :</p>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-1.5">
                <Badge className="bg-green-100 text-green-700 text-xs">N1+</Badge>
                <span className="text-xs text-gray-600">Exigible dès le Niveau 1</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge className="bg-orange-100 text-orange-700 text-xs">N2+</Badge>
                <span className="text-xs text-gray-600">Exigible à partir du Niveau 2</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge className="bg-red-100 text-red-700 text-xs">N3</Badge>
                <span className="text-xs text-gray-600">Réservé au Niveau 3 (critique)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}