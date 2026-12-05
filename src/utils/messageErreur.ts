// Transforme une erreur de Supabase (authentification ou base de données) en phrase compréhensible par l'utilisateur
const MESSAGES: Record<string, string> = {
  // Code d'erreur renvoyé par Supabase → message affiché
  invalid_credentials: "Numéro ou mot de passe incorrect.", // Connexion refusée
  user_already_exists: "Un compte existe déjà avec ce numéro. Connectez-vous.", // Inscription en double
  weak_password: "Mot de passe trop faible : choisissez-en un plus long.", // Règle de mot de passe du projet
  over_request_rate_limit: "Trop de tentatives. Patientez quelques minutes.", // Limite de Supabase
  email_address_invalid: "Inscription refusée par le serveur : l'enseignant doit vérifier la configuration du projet Supabase.", // Domaine technique refusé
  signup_disabled: "Les inscriptions sont fermées sur ce projet.", // Réglage « Allow new users to sign up » désactivé
  "42501": "Action non autorisée pour votre compte.", // Refus d'une politique RLS
};

// Messages déclenchés par les triggers de la base (voir supabase/schema.sql) : ils arrivent dans « message »
const MESSAGES_BASE: Record<string, string> = {
  place_prise: "Cette place vient d'être prise. Choisissez-en une autre.", // Deux voyageurs, une même place
  depart_introuvable: "Ce départ n'existe plus.", // Départ supprimé entre-temps
  place_inexistante: "Cette place n'existe pas dans ce bus.", // Numéro supérieur à la capacité
  agence_non_verifiee: "Votre agence doit être vérifiée avant de publier un départ.", // Publication refusée
  documents_manquants: "Envoyez les 2 documents avant de demander la validation.", // Vérification incomplète
  agence_introuvable: "Aucune agence n'est liée à ce compte.", // Compte voyageur sur un écran d'agence
  hors_ligne: "Vous êtes hors ligne : cette action demande une connexion internet.", // Envoi d'une photo ou paiement sans réseau (séance 6)
  "Payload too large": "Cette image est trop lourde. Choisissez-en une plus petite.", // Fichier refusé par Storage (taille maximale du dossier)
  "mime type": "Ce format d'image n'est pas accepté (JPEG, PNG ou WebP).", // Fichier refusé par Storage (type non autorisé)
};

// Vrai si l'erreur vient d'une absence de réseau : la requête n'a pas pu atteindre le serveur (utilisée par la file d'attente)
export function estErreurReseau(erreur: unknown): boolean {
  if (!erreur || typeof erreur !== "object") return false;
  const { message } = erreur as { message?: unknown }; // fetch échoue avec « Network request failed »
  return typeof message === "string" && /network|fetch/i.test(message);
}

export function messageErreur(erreur: unknown): string {
  // Accepte n'importe quelle erreur, renvoie toujours un texte
  if (!erreur || typeof erreur !== "object") return "Une erreur inattendue est survenue."; // Rien d'exploitable
  const { code, message } = erreur as { code?: unknown; message?: unknown }; // Les erreurs de Supabase ont un code et un message
  if (typeof code === "string" && MESSAGES[code]) return MESSAGES[code]; // Code connu : message dédié
  if (typeof message === "string") {
    const connu = Object.keys(MESSAGES_BASE).find((cle) => message.includes(cle));
    if (connu) return MESSAGES_BASE[connu]; // Message d'un trigger de la base
    if (estErreurReseau(erreur)) return "Pas de connexion au serveur. Vérifiez votre connexion internet."; // Réseau coupé
  }
  return "Une erreur est survenue. Réessayez."; // Cas non prévu
}
