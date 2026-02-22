import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Shield, 
  Database, 
  Eye, 
  Share2, 
  Lock, 
  UserCheck, 
  Clock, 
  Cookie,
  Users,
  RefreshCw,
  Mail,
  Trash2,
  Download,
  AlertTriangle,
  Smartphone,
  MapPin,
  Bell,
  Building2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const translations = {
  fr: {
    title: "Politique de Confidentialité",
    subtitle: "Comment nous protégeons et utilisons vos données",
    lastUpdate: "Dernière mise à jour",
    effectiveDate: "Date d'effet : 5 décembre 2024",
    
    developer: {
      title: "Développeur et responsable des données",
      icon: Building2,
      content: `**Identité du développeur**
Nom : e-Medicare
Application : Mon Esprit Sain
Type : Application de santé mentale et bien-être
Contact développeur : infos@e-medicare.co

**Responsable du traitement des données**
e-Medicare agit en tant que responsable du traitement de vos données personnelles.
Localisation : Abidjan, Cocody, Côte d'Ivoire

**Support et contact**
Email : infos@e-medicare.co
Site web : https://monespritsain.base44.app
Disponibilité : Réponse sous 48 heures ouvrées`
    },
    
    intro: {
      title: "Introduction",
      icon: Shield,
      content: `Mon Esprit Sain ("nous", "notre", "nos") exploite l'application mobile Mon Esprit Sain (le "Service").

Cette page vous informe de nos politiques concernant la collecte, l'utilisation et la divulgation des données personnelles lorsque vous utilisez notre Service et des choix dont vous disposez concernant ces données.

Nous utilisons vos données pour fournir et améliorer le Service. En utilisant le Service, vous acceptez la collecte et l'utilisation des informations conformément à cette politique.

Cette politique de confidentialité est conforme aux exigences de Google Play et au Règlement Général sur la Protection des Données (RGPD).`
    },
    
    dataTypes: {
      title: "Types de données collectées",
      icon: Database,
      content: `Nous collectons plusieurs types d'informations à des fins diverses pour vous fournir et améliorer notre Service.

**Données personnelles**
Lors de l'utilisation de notre Service, nous pouvons vous demander de nous fournir certaines informations personnellement identifiables, notamment :
• Adresse e-mail
• Prénom et nom
• Pays de résidence
• Photo de profil (optionnel)

**Données de santé mentale (données sensibles)**
Pour fournir nos services thérapeutiques, nous collectons :
• Entrées du journal d'humeur
• Résultats des auto-évaluations (PHQ-9, GAD-7, etc.)
• Notes personnelles et réflexions
• Historique des consultations avec les thérapeutes
• Objectifs de bien-être et progression

**Données d'utilisation**
Nous collectons automatiquement :
• Type d'appareil et système d'exploitation
• Identifiant unique de l'appareil
• Adresse IP
• Pages visitées et fonctionnalités utilisées
• Date et heure d'accès
• Temps passé sur l'application

**Données de localisation**
• Pays (pour afficher les contacts d'urgence appropriés)
• Nous ne collectons PAS de données de géolocalisation précise`
    },
    
    dataUsage: {
      title: "Utilisation des données",
      icon: Eye,
      content: `Mon Esprit Sain utilise les données collectées pour diverses fins :

**Fourniture du Service**
• Créer et gérer votre compte utilisateur
• Fournir les fonctionnalités de suivi d'humeur et d'évaluation
• Faciliter les consultations avec les thérapeutes
• Générer des rapports personnalisés de votre progression

**Amélioration du Service**
• Analyser l'utilisation pour améliorer l'expérience utilisateur
• Développer de nouvelles fonctionnalités
• Corriger les bugs et problèmes techniques

**Communication**
• Envoyer des rappels d'évaluation (si activés)
• Notifications de rendez-vous
• Informations importantes sur le service
• Répondre à vos demandes d'assistance

**Sécurité**
• Détecter et prévenir les fraudes
• Protéger contre les abus
• Assurer la sécurité du service

**Conformité légale**
• Respecter nos obligations légales
• Répondre aux demandes des autorités compétentes`
    },
    
    dataSharing: {
      title: "Partage des données",
      icon: Share2,
      content: `Nous ne vendons JAMAIS vos données personnelles à des tiers.

**Partage avec votre consentement**
• Avec les thérapeutes que vous choisissez de consulter
• Avec d'autres utilisateurs dans la communauté (uniquement les informations que vous choisissez de partager publiquement)

**Prestataires de services**
Nous pouvons employer des sociétés tierces pour :
• Hébergement cloud sécurisé (infrastructure)
• Analyse d'utilisation anonymisée
• Services d'envoi d'emails

Ces tiers n'ont accès à vos données que pour effectuer ces tâches en notre nom et sont tenus de ne pas les divulguer ou les utiliser à d'autres fins.

**Exigences légales**
Nous pouvons divulguer vos données si nous estimons de bonne foi que cette action est nécessaire pour :
• Se conformer à une obligation légale
• Protéger et défendre nos droits
• Prévenir ou enquêter sur d'éventuels actes répréhensibles
• Protéger la sécurité personnelle des utilisateurs ou du public
• En cas d'urgence psychiatrique déclarée

**Données anonymisées**
Nous pouvons partager des données agrégées et anonymisées à des fins de recherche en santé mentale, sans qu'aucune donnée ne puisse être reliée à un individu.`
    },
    
    dataSecurity: {
      title: "Sécurité des données",
      icon: Lock,
      content: `La sécurité de vos données est importante pour nous. Nous mettons en œuvre des mesures de sécurité appropriées :

**Chiffrement**
• Chiffrement SSL/TLS pour toutes les transmissions de données
• Chiffrement des données sensibles au repos (AES-256)
• Option de chiffrement de bout en bout pour les notes personnelles

**Contrôle d'accès**
• Authentification sécurisée obligatoire
• Accès restreint aux données sensibles (principe du moindre privilège)
• Journalisation des accès aux données

**Infrastructure**
• Hébergement sur des serveurs sécurisés conformes aux normes internationales
• Sauvegardes régulières et chiffrées
• Pare-feu et systèmes de détection d'intrusion

**Pratiques organisationnelles**
• Formation du personnel à la protection des données
• Audits de sécurité réguliers
• Politique de réponse aux incidents

Bien que nous nous efforcions d'utiliser des moyens commercialement acceptables pour protéger vos données personnelles, nous ne pouvons garantir leur sécurité absolue.`
    },
    
    userRights: {
      title: "Vos droits",
      icon: UserCheck,
      content: `Conformément au RGPD et autres réglementations applicables, vous disposez des droits suivants :

**Droit d'accès**
Vous pouvez demander une copie de toutes les données personnelles que nous détenons sur vous.

**Droit de rectification**
Vous pouvez corriger toute donnée personnelle inexacte ou incomplète.

**Droit à l'effacement**
Vous pouvez demander la suppression de vos données personnelles. Nous supprimerons vos données sauf si nous avons une obligation légale de les conserver.

**Droit à la portabilité**
Vous pouvez demander à recevoir vos données dans un format structuré, couramment utilisé et lisible par machine.

**Droit d'opposition**
Vous pouvez vous opposer au traitement de vos données personnelles à tout moment.

**Droit de retirer votre consentement**
Vous pouvez retirer votre consentement à tout moment, sans affecter la licéité du traitement effectué avant ce retrait.

**Comment exercer vos droits**
• Dans l'application : Paramètres > Profil > Gérer mes données
• Par email : infos@e-medicare.co
• Nous répondrons dans un délai de 30 jours

**Droit de déposer une plainte**
Vous avez le droit de déposer une plainte auprès d'une autorité de protection des données.`
    },
    
    dataRetention: {
      title: "Conservation des données",
      icon: Clock,
      content: `Nous conservons vos données personnelles uniquement aussi longtemps que nécessaire aux fins décrites dans cette politique :

**Données de compte**
• Conservées pendant toute la durée de votre inscription
• Supprimées dans les 30 jours suivant la suppression de votre compte

**Données de santé mentale**
• Journal d'humeur : conservé pendant 5 ans après votre dernière activité
• Évaluations : conservées pendant 5 ans
• Notes de consultation : conservées pendant 10 ans (obligation légale de santé)

**Données d'utilisation**
• Logs d'activité : 12 mois
• Données analytiques anonymisées : conservées indéfiniment

**Données de facturation**
• Conservées pendant 10 ans (obligation légale fiscale)

**Suppression de compte**
Lorsque vous supprimez votre compte :
• Vos données personnelles sont supprimées dans les 30 jours
• Les données anonymisées peuvent être conservées pour la recherche
• Les données soumises à des obligations légales sont archivées séparément`
    },
    
    cookies: {
      title: "Cookies et technologies de suivi",
      icon: Cookie,
      content: `Notre application utilise des cookies et technologies similaires :

**Cookies essentiels**
• Authentification et maintien de session
• Préférences de langue
• Ces cookies sont nécessaires au fonctionnement du service

**Cookies analytiques**
• Analyse de l'utilisation de l'application
• Amélioration des performances
• Vous pouvez les désactiver dans les paramètres

**Stockage local**
• Données hors-ligne pour utilisation sans connexion
• Préférences utilisateur
• Cache d'images

**Comment gérer les cookies**
Vous pouvez configurer vos préférences dans les paramètres de l'application ou de votre navigateur. Notez que la désactivation de certains cookies peut affecter le fonctionnement du service.`
    },
    
    children: {
      title: "Protection des mineurs",
      icon: Users,
      content: `**Restriction d'âge**
Notre Service n'est pas destiné aux personnes de moins de 16 ans. Nous ne collectons pas sciemment de données personnelles auprès de personnes de moins de 16 ans.

**Utilisateurs de 16 à 18 ans**
Les utilisateurs âgés de 16 à 18 ans doivent avoir le consentement parental pour utiliser le service. Les parents ou tuteurs légaux peuvent :
• Consulter les données collectées
• Demander la suppression des données
• Révoquer le consentement

**Signalement**
Si vous êtes parent et savez que votre enfant nous a fourni des données personnelles sans votre consentement, veuillez nous contacter à infos@e-medicare.co. Nous prendrons des mesures pour supprimer ces informations.

**Contenu approprié**
Nous modérons activement notre communauté pour garantir un environnement sûr et approprié pour tous les utilisateurs.`
    },
    
    thirdParty: {
      title: "Services tiers",
      icon: Share2,
      content: `Notre application peut contenir des liens vers d'autres sites ou services qui ne sont pas exploités par nous.

**Services intégrés**
• Authentification (Google, Apple - optionnel)
• Paiement sécurisé pour les consultations
• Services de vidéoconférence pour les consultations

**Responsabilité**
Nous n'avons aucun contrôle sur le contenu, les politiques de confidentialité ou les pratiques des sites ou services tiers. Nous vous conseillons de lire la politique de confidentialité de chaque site que vous visitez.

**SDK et bibliothèques**
Nous utilisons des SDK tiers qui peuvent collecter des informations :
• Analytics (données d'utilisation anonymisées)
• Crash reporting (données techniques en cas d'erreur)
• Push notifications`
    },
    
    international: {
      title: "Transferts internationaux",
      icon: MapPin,
      content: `**Localisation des données**
Vos données sont principalement stockées sur des serveurs situés en Europe, conformes au RGPD.

**Transferts hors UE**
Si des données sont transférées en dehors de l'Union Européenne, nous nous assurons que :
• Des clauses contractuelles types sont en place
• Le pays de destination offre un niveau de protection adéquat
• Des mesures de sécurité supplémentaires sont appliquées

**Utilisateurs africains**
Pour nos utilisateurs en Afrique, nous nous conformons également aux réglementations locales de protection des données applicables dans chaque pays.`
    },
    
    permissions: {
      title: "Permissions de l'application",
      icon: Smartphone,
      content: `**Permissions demandées**
Notre application peut demander les permissions suivantes :

**Appareil photo** (optionnel)
• Pour ajouter des photos à votre journal d'humeur
• Pour définir une photo de profil
• Vous pouvez refuser et utiliser l'app normalement

**Microphone** (optionnel)
• Pour les notes vocales dans le journal d'humeur
• Pour les consultations vidéo avec les thérapeutes
• Vous pouvez refuser et utiliser le texte à la place

**Stockage / Fichiers** (optionnel)
• Pour sauvegarder les rapports PDF que vous générez
• Pour accéder aux photos de votre galerie
• Nécessaire pour les fonctionnalités d'export

**Notifications** (optionnel)
• Pour les rappels d'humeur
• Pour les notifications de rendez-vous
• Vous pouvez les désactiver dans les paramètres

**Internet** (requis)
• Pour synchroniser vos données
• Pour les consultations en ligne
• Pour accéder aux ressources

**Comment gérer les permissions**
Vous pouvez modifier les permissions à tout moment dans les paramètres de votre appareil :
Android : Paramètres > Applications > Mon Esprit Sain > Autorisations
iOS : Réglages > Mon Esprit Sain > Autorisations

**Aucune permission abusive**
Nous ne demandons que les permissions strictement nécessaires aux fonctionnalités que vous utilisez. Aucune permission n'est obligatoire sauf celle d'accès Internet.`
    },
    
    googlePlay: {
      title: "Conformité Google Play",
      icon: Shield,
      content: `**Politique de sécurité Google Play**
Cette application respecte toutes les politiques de Google Play concernant :
• La protection des données utilisateur
• La sécurité des données de santé
• Les permissions d'application
• Le contenu généré par les utilisateurs

**Déclaration de sécurité des données**
• Chiffrement des données en transit et au repos
• Pas de vente de données à des tiers
• Possibilité de supprimer toutes vos données
• Politique de confidentialité accessible publiquement

**Section de sécurité des données Google Play**
Nos pratiques de données déclarées sur Google Play :
• Collecte de données personnelles : OUI (email, nom)
• Collecte de données de santé : OUI (journal d'humeur, évaluations)
• Partage avec des tiers : NON (sauf prestataires techniques)
• Chiffrement en transit : OUI (SSL/TLS)
• Possibilité de suppression : OUI (dans l'application)
• Politique de confidentialité : https://monespritsain.base44.app/Privacy

**Public cible**
• Application destinée aux adultes (16+ ans)
• Consentement parental requis pour 16-18 ans
• Contenu approprié et modéré

**Pas de publicité ciblée**
Nous n'utilisons aucun SDK publicitaire ni système de tracking à des fins marketing.`
    },
    
    notifications: {
      title: "Notifications et communications",
      icon: Bell,
      content: `**Types de notifications**
• Rappels d'humeur quotidiens (optionnel)
• Rappels d'évaluation mensuelle (optionnel)
• Notifications de rendez-vous
• Messages des thérapeutes
• Alertes de sécurité importantes

**Gestion des préférences**
Vous pouvez gérer vos préférences de notification dans :
• Paramètres de l'application > Notifications
• Paramètres de votre appareil

**Communications marketing**
Nous n'envoyons pas de communications marketing sans votre consentement explicite. Vous pouvez vous désabonner à tout moment.`
    },
    
    changes: {
      title: "Modifications de cette politique",
      icon: RefreshCw,
      content: `Nous pouvons mettre à jour notre politique de confidentialité de temps en temps.

**Notification des changements**
• Nous vous informerons de tout changement en publiant la nouvelle politique sur cette page
• Pour les changements significatifs, nous vous enverrons une notification par email et/ou via l'application
• Nous mettrons à jour la date de "dernière mise à jour" en haut de cette page

**Votre acceptation**
Votre utilisation continue du Service après la publication des modifications constitue votre acceptation de ces modifications.

**Historique des versions**
• Version 2.0 : 5 décembre 2024 - Mise en conformité Google Play
• Version 1.0 : 1er janvier 2024 - Version initiale`
    },
    
    deletion: {
      title: "Suppression de compte et données",
      icon: Trash2,
      content: `**Comment supprimer votre compte**
1. Ouvrez l'application Mon Esprit Sain
2. Allez dans Paramètres > Profil
3. Sélectionnez "Supprimer mon compte"
4. Confirmez votre choix

**Ce qui sera supprimé**
• Toutes vos données personnelles
• Journal d'humeur et évaluations
• Messages et historique de consultations
• Préférences et paramètres

**Ce qui sera conservé**
• Données anonymisées pour la recherche (non reliées à vous)
• Données requises par la loi (archivées séparément)

**Délai de suppression**
• Compte désactivé immédiatement
• Données supprimées dans les 30 jours
• Email de confirmation envoyé

**Demande par email**
Vous pouvez également demander la suppression par email à : infos@e-medicare.co`
    },
    
    contact: {
      title: "Nous contacter",
      icon: Mail,
      content: `Si vous avez des questions sur cette politique de confidentialité, vous pouvez nous contacter :

**Responsable de la protection des données**
Email : infos@e-medicare.co

**Adresse postale**
Mon Esprit Sain
Abidjan, Cocody
Côte d'Ivoire

**Support utilisateur**
Email : infos@e-medicare.co

**Délai de réponse**
Nous nous engageons à répondre à toutes les demandes relatives à la vie privée dans un délai de 30 jours.

**Langue**
Cette politique est disponible en français et en anglais. En cas de divergence, la version française prévaut.`
    }
  },
  en: {
    title: "Privacy Policy",
    subtitle: "How we protect and use your data",
    lastUpdate: "Last updated",
    effectiveDate: "Effective Date: December 5, 2024",
    
    developer: {
      title: "Developer and Data Controller",
      icon: Building2,
      content: `**Developer Identity**
Name: e-Medicare
Application: Mon Esprit Sain
Type: Mental health and wellness application
Developer contact: infos@e-medicare.co

**Data Controller**
e-Medicare acts as the data controller for your personal data.
Location: Abidjan, Cocody, Côte d'Ivoire

**Support and Contact**
Email: infos@e-medicare.co
Website: https://monespritsain.base44.app
Availability: Response within 48 business hours`
    },
    
    intro: {
      title: "Introduction",
      icon: Shield,
      content: `Mon Esprit Sain ("we", "our", "us") operates the Mon Esprit Sain mobile application (the "Service").

This page informs you of our policies regarding the collection, use, and disclosure of personal data when you use our Service and the choices you have associated with that data.

We use your data to provide and improve the Service. By using the Service, you agree to the collection and use of information in accordance with this policy.

This privacy policy complies with Google Play requirements and the General Data Protection Regulation (GDPR).`
    },
    
    dataTypes: {
      title: "Types of Data Collected",
      icon: Database,
      content: `We collect several types of information for various purposes to provide and improve our Service.

**Personal Data**
While using our Service, we may ask you to provide us with certain personally identifiable information, including:
• Email address
• First name and last name
• Country of residence
• Profile photo (optional)

**Mental Health Data (Sensitive Data)**
To provide our therapeutic services, we collect:
• Mood journal entries
• Self-assessment results (PHQ-9, GAD-7, etc.)
• Personal notes and reflections
• Consultation history with therapists
• Wellness goals and progress

**Usage Data**
We automatically collect:
• Device type and operating system
• Unique device identifier
• IP address
• Pages visited and features used
• Date and time of access
• Time spent on the application

**Location Data**
• Country (to display appropriate emergency contacts)
• We do NOT collect precise geolocation data`
    },
    
    dataUsage: {
      title: "Use of Data",
      icon: Eye,
      content: `Mon Esprit Sain uses the collected data for various purposes:

**Service Provision**
• Create and manage your user account
• Provide mood tracking and assessment features
• Facilitate consultations with therapists
• Generate personalized reports of your progress

**Service Improvement**
• Analyze usage to improve user experience
• Develop new features
• Fix bugs and technical issues

**Communication**
• Send assessment reminders (if enabled)
• Appointment notifications
• Important service information
• Respond to your support requests

**Security**
• Detect and prevent fraud
• Protect against abuse
• Ensure service security

**Legal Compliance**
• Comply with our legal obligations
• Respond to requests from competent authorities`
    },
    
    dataSharing: {
      title: "Data Sharing",
      icon: Share2,
      content: `We NEVER sell your personal data to third parties.

**Sharing with Your Consent**
• With therapists you choose to consult
• With other users in the community (only information you choose to share publicly)

**Service Providers**
We may employ third-party companies for:
• Secure cloud hosting (infrastructure)
• Anonymized usage analytics
• Email sending services

These third parties only have access to your data to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.

**Legal Requirements**
We may disclose your data if we believe in good faith that such action is necessary to:
• Comply with a legal obligation
• Protect and defend our rights
• Prevent or investigate possible wrongdoing
• Protect the personal safety of users or the public
• In case of declared psychiatric emergency

**Anonymized Data**
We may share aggregated and anonymized data for mental health research purposes, with no data traceable to any individual.`
    },
    
    dataSecurity: {
      title: "Data Security",
      icon: Lock,
      content: `The security of your data is important to us. We implement appropriate security measures:

**Encryption**
• SSL/TLS encryption for all data transmissions
• Encryption of sensitive data at rest (AES-256)
• End-to-end encryption option for personal notes

**Access Control**
• Mandatory secure authentication
• Restricted access to sensitive data (principle of least privilege)
• Data access logging

**Infrastructure**
• Hosting on secure servers compliant with international standards
• Regular encrypted backups
• Firewalls and intrusion detection systems

**Organizational Practices**
• Staff training on data protection
• Regular security audits
• Incident response policy

While we strive to use commercially acceptable means to protect your personal data, we cannot guarantee its absolute security.`
    },
    
    userRights: {
      title: "Your Rights",
      icon: UserCheck,
      content: `Under GDPR and other applicable regulations, you have the following rights:

**Right of Access**
You can request a copy of all personal data we hold about you.

**Right to Rectification**
You can correct any inaccurate or incomplete personal data.

**Right to Erasure**
You can request the deletion of your personal data. We will delete your data unless we have a legal obligation to retain it.

**Right to Portability**
You can request to receive your data in a structured, commonly used, and machine-readable format.

**Right to Object**
You can object to the processing of your personal data at any time.

**Right to Withdraw Consent**
You can withdraw your consent at any time, without affecting the lawfulness of processing based on consent before its withdrawal.

**How to Exercise Your Rights**
• In the app: Settings > Profile > Manage my data
• By email: infos@e-medicare.co
• We will respond within 30 days

**Right to Lodge a Complaint**
You have the right to lodge a complaint with a data protection authority.`
    },
    
    dataRetention: {
      title: "Data Retention",
      icon: Clock,
      content: `We retain your personal data only as long as necessary for the purposes described in this policy:

**Account Data**
• Retained for the duration of your registration
• Deleted within 30 days of account deletion

**Mental Health Data**
• Mood journal: retained for 5 years after your last activity
• Assessments: retained for 5 years
• Consultation notes: retained for 10 years (legal health obligation)

**Usage Data**
• Activity logs: 12 months
• Anonymized analytics data: retained indefinitely

**Billing Data**
• Retained for 10 years (legal tax obligation)

**Account Deletion**
When you delete your account:
• Your personal data is deleted within 30 days
• Anonymized data may be retained for research
• Data subject to legal obligations is archived separately`
    },
    
    cookies: {
      title: "Cookies and Tracking Technologies",
      icon: Cookie,
      content: `Our application uses cookies and similar technologies:

**Essential Cookies**
• Authentication and session maintenance
• Language preferences
• These cookies are necessary for the service to function

**Analytics Cookies**
• Application usage analysis
• Performance improvement
• You can disable these in settings

**Local Storage**
• Offline data for use without connection
• User preferences
• Image cache

**How to Manage Cookies**
You can configure your preferences in the application settings or your browser settings. Note that disabling certain cookies may affect the functioning of the service.`
    },
    
    children: {
      title: "Children's Privacy",
      icon: Users,
      content: `**Age Restriction**
Our Service is not intended for persons under 16 years of age. We do not knowingly collect personal data from persons under 16.

**Users aged 16-18**
Users aged 16 to 18 must have parental consent to use the service. Parents or legal guardians can:
• Review collected data
• Request data deletion
• Revoke consent

**Reporting**
If you are a parent and know that your child has provided us with personal data without your consent, please contact us at infos@e-medicare.co. We will take steps to remove that information.

**Appropriate Content**
We actively moderate our community to ensure a safe and appropriate environment for all users.`
    },
    
    thirdParty: {
      title: "Third-Party Services",
      icon: Share2,
      content: `Our application may contain links to other sites or services not operated by us.

**Integrated Services**
• Authentication (Google, Apple - optional)
• Secure payment for consultations
• Video conferencing services for consultations

**Responsibility**
We have no control over the content, privacy policies, or practices of third-party sites or services. We advise you to read the privacy policy of each site you visit.

**SDKs and Libraries**
We use third-party SDKs that may collect information:
• Analytics (anonymized usage data)
• Crash reporting (technical data in case of errors)
• Push notifications`
    },
    
    international: {
      title: "International Transfers",
      icon: MapPin,
      content: `**Data Location**
Your data is primarily stored on servers located in Europe, compliant with GDPR.

**Transfers Outside EU**
If data is transferred outside the European Union, we ensure that:
• Standard contractual clauses are in place
• The destination country offers an adequate level of protection
• Additional security measures are applied

**African Users**
For our users in Africa, we also comply with applicable local data protection regulations in each country.`
    },
    
    permissions: {
      title: "App Permissions",
      icon: Smartphone,
      content: `**Requested Permissions**
Our application may request the following permissions:

**Camera** (optional)
• To add photos to your mood journal
• To set a profile picture
• You can refuse and use the app normally

**Microphone** (optional)
• For voice notes in mood journal
• For video consultations with therapists
• You can refuse and use text instead

**Storage / Files** (optional)
• To save PDF reports you generate
• To access photos from your gallery
• Required for export features

**Notifications** (optional)
• For mood reminders
• For appointment notifications
• You can disable them in settings

**Internet** (required)
• To sync your data
• For online consultations
• To access resources

**How to Manage Permissions**
You can change permissions anytime in your device settings:
Android: Settings > Apps > Mon Esprit Sain > Permissions
iOS: Settings > Mon Esprit Sain > Permissions

**No Abusive Permissions**
We only request permissions strictly necessary for the features you use. No permission is mandatory except Internet access.`
    },
    
    googlePlay: {
      title: "Google Play Compliance",
      icon: Shield,
      content: `**Google Play Security Policy**
This application complies with all Google Play policies regarding:
• User data protection
• Health data security
• Application permissions
• User-generated content

**Data Safety Declaration**
• Data encryption in transit and at rest
• No sale of data to third parties
• Ability to delete all your data
• Publicly accessible privacy policy

**Google Play Data Safety Section**
Our data practices declared on Google Play:
• Personal data collection: YES (email, name)
• Health data collection: YES (mood journal, assessments)
• Sharing with third parties: NO (except technical providers)
• Encryption in transit: YES (SSL/TLS)
• Deletion possible: YES (in-app)
• Privacy policy: https://monespritsain.base44.app/Privacy

**Target Audience**
• Application intended for adults (16+ years)
• Parental consent required for 16-18 years
• Appropriate and moderated content

**No Targeted Advertising**
We do not use any advertising SDK or tracking system for marketing purposes.`
    },
    
    notifications: {
      title: "Notifications and Communications",
      icon: Bell,
      content: `**Types of Notifications**
• Daily mood reminders (optional)
• Monthly assessment reminders (optional)
• Appointment notifications
• Messages from therapists
• Important security alerts

**Managing Preferences**
You can manage your notification preferences in:
• Application settings > Notifications
• Your device settings

**Marketing Communications**
We do not send marketing communications without your explicit consent. You can unsubscribe at any time.`
    },
    
    changes: {
      title: "Changes to This Policy",
      icon: RefreshCw,
      content: `We may update our privacy policy from time to time.

**Notification of Changes**
• We will notify you of any changes by posting the new policy on this page
• For significant changes, we will send you a notification by email and/or via the application
• We will update the "last updated" date at the top of this page

**Your Acceptance**
Your continued use of the Service after the posting of changes constitutes your acceptance of those changes.

**Version History**
• Version 2.0: December 5, 2024 - Google Play compliance update
• Version 1.0: January 1, 2024 - Initial version`
    },
    
    deletion: {
      title: "Account and Data Deletion",
      icon: Trash2,
      content: `**How to Delete Your Account**
1. Open the Mon Esprit Sain app
2. Go to Settings > Profile
3. Select "Delete my account"
4. Confirm your choice

**What Will Be Deleted**
• All your personal data
• Mood journal and assessments
• Messages and consultation history
• Preferences and settings

**What Will Be Retained**
• Anonymized data for research (not linked to you)
• Data required by law (archived separately)

**Deletion Timeline**
• Account deactivated immediately
• Data deleted within 30 days
• Confirmation email sent

**Email Request**
You can also request deletion by email at: infos@e-medicare.co`
    },
    
    contact: {
      title: "Contact Us",
      icon: Mail,
      content: `If you have any questions about this privacy policy, you can contact us:

**Data Protection Officer**
Email: infos@e-medicare.co

**Postal Address**
Mon Esprit Sain
Abidjan, Cocody
Côte d'Ivoire

**User Support**
Email: infos@e-medicare.co

**Response Time**
We commit to responding to all privacy-related requests within 30 days.

**Language**
This policy is available in French and English. In case of discrepancy, the French version prevails.`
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
    t.developer,
    t.intro,
    t.dataTypes,
    t.dataUsage,
    t.dataSharing,
    t.dataSecurity,
    t.userRights,
    t.dataRetention,
    t.permissions,
    t.googlePlay,
    t.cookies,
    t.children,
    t.thirdParty,
    t.international,
    t.notifications,
    t.changes,
    t.deletion,
    t.contact
  ];

  const renderContent = (content) => {
    return content.split('\n').map((line, index) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return (
          <h4 key={index} className="font-bold text-gray-900 mt-4 mb-2">
            {line.replace(/\*\*/g, '')}
          </h4>
        );
      }
      if (line.startsWith('• ')) {
        return (
          <li key={index} className="ml-4 text-gray-700">
            {line.substring(2)}
          </li>
        );
      }
      if (line.match(/^\d\./)) {
        return (
          <li key={index} className="ml-4 text-gray-700 list-decimal">
            {line.substring(3)}
          </li>
        );
      }
      if (line.trim() === '') {
        return <br key={index} />;
      }
      return (
        <p key={index} className="text-gray-700">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t.title}
          </h1>
          <p className="text-lg text-gray-600 mb-4">
            {t.subtitle}
          </p>
          <div className="flex justify-center gap-3">
            <Badge className="bg-blue-100 text-blue-700">
              {t.effectiveDate}
            </Badge>
            <Badge className="bg-green-100 text-green-700">
              GDPR Compliant
            </Badge>
            <Badge className="bg-purple-100 text-purple-700">
              Google Play
            </Badge>
          </div>
        </div>

        {/* Table of Contents */}
        <Card className="border-none shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-900">
              {language === 'fr' ? 'Table des matières' : 'Table of Contents'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {sections.map((section, index) => (
                <a
                  key={index}
                  href={`#section-${index}`}
                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-2"
                >
                  <span className="w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center text-xs text-gray-600">
                    {index + 1}
                  </span>
                  {section.title}
                </a>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sections */}
        <div className="space-y-6">
          {sections.map((section, index) => {
            const Icon = section.icon || Shield;
            return (
              <Card key={index} id={`section-${index}`} className="border-none shadow-lg scroll-mt-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-gray max-w-none">
                    {renderContent(section.content)}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center space-y-4">
          <div className="flex justify-center gap-4 flex-wrap">
            <Badge variant="outline" className="text-sm">
              <Lock className="w-3 h-3 mr-1" />
              {language === 'fr' ? 'Chiffrement AES-256' : 'AES-256 Encryption'}
            </Badge>
            <Badge variant="outline" className="text-sm">
              <Shield className="w-3 h-3 mr-1" />
              {language === 'fr' ? 'Conforme RGPD' : 'GDPR Compliant'}
            </Badge>
            <Badge variant="outline" className="text-sm">
              <Smartphone className="w-3 h-3 mr-1" />
              {language === 'fr' ? 'Google Play vérifié' : 'Google Play Verified'}
            </Badge>
          </div>
          <p className="text-sm text-gray-500">
            {t.lastUpdate}: 5 {language === 'fr' ? 'décembre' : 'December'} 2024
          </p>
          <p className="text-sm text-gray-500">
            © 2024 Mon Esprit Sain. {language === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.'}
          </p>
        </div>
      </div>
    </div>
  );
}