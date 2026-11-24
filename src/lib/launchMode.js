// Mode lancement / phase de test.
//
// Aucun abonnement n'est requis, ni pour les patients, ni pour les spécialistes :
// la prise de rendez-vous reste ouverte à tous les spécialistes listés dans
// l'annuaire, et toutes les pages restent accessibles.
//
// Repasser cette valeur à true quand le modèle d'affaires sera en place : les
// contrôles de forfait de SubscriptionGate se réactiveront et seuls les
// spécialistes explicitement marqués comme non abonnés seront exclus de la
// réservation.
export const SUBSCRIPTIONS_ENABLED = false;