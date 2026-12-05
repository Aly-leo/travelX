import type { Session, User } from "@supabase/supabase-js"; // Types de la session et de l'utilisateur
import { create } from "zustand"; // Petit magasin d'état partagé
import { clientRequetes, persisteur } from "./requetes"; // Cache des données du serveur et son enregistrement sur le téléphone
import { supabase } from "./supabase"; // Client Supabase

export type RoleUtilisateur = "voyageur" | "agence"; // Choisi à l'inscription (écran 13. Choix du profil)

type EtatSession = {
  // Ce que le magasin contient
  session: Session | null; // Session ouverte, ou null si personne n'est connecté
  utilisateur: User | null; // Utilisateur connecté (identifiant, métadonnées), ou null
  pret: boolean; // Vrai quand la session enregistrée a été relue au démarrage
  bienvenue: string | null; // Prénom à saluer dans le pop-up « Compte créé ! » juste après une inscription
  transition: boolean; // Vrai un instant après une connexion ou une déconnexion : l'écran de chargement TravelX recouvre la navigation
};

// Le magasin Zustand : un état client partagé par tous les écrans, sans Provider
export const useSession = create<EtatSession>()(() => ({
  // Les parenthèses vides avant l'appel sont exigées par TypeScript
  session: null, // Personne au départ
  utilisateur: null, // Personne au départ
  pret: false, // La session n'a pas encore été relue
  bienvenue: null, // Aucun pop-up en attente
  transition: false, // Aucun changement de session en cours
}));

// Le rôle de l'utilisateur, lu dans les données envoyées à l'inscription (voyageur par défaut)
export function roleDe(utilisateur: User | null): RoleUtilisateur {
  return utilisateur?.user_metadata?.role === "agence" ? "agence" : "voyageur";
}

const DUREE_TRANSITION = 1000; // Millisecondes pendant lesquelles l'écran de chargement masque le changement de pile
let minuteurTransition: ReturnType<typeof setTimeout> | undefined;

// Abonnement aux changements de session : connexion, déconnexion, renouvellement du jeton
export function suivreSession(): () => void {
  // Renvoie la fonction qui arrête l'abonnement
  const { data } = supabase.auth.onAuthStateChange((evenement, session) => {
    // Appelée au démarrage (INITIAL_SESSION) puis à chaque changement
    if (evenement === "SIGNED_OUT") {
      // Déconnexion : on vide le cache en mémoire ET celui enregistré sur le téléphone (séance 6), le prochain utilisateur ne verra pas les données du précédent
      clientRequetes.clear();
      void persisteur.removeClient();
    }
    const etat = useSession.getState();
    // Connexion ou déconnexion (la session apparaît ou disparaît) : la pile change d'écrans. Pendant ce changement,
    // expo-router peut montrer une page d'erreur une fraction de seconde ; on la cache derrière l'écran de chargement.
    const changement = etat.pret && Boolean(etat.session) !== Boolean(session);
    useSession.setState({ session, utilisateur: session?.user ?? null, pret: true, ...(changement ? { transition: true } : {}) });
    if (changement) {
      clearTimeout(minuteurTransition);
      minuteurTransition = setTimeout(() => useSession.setState({ transition: false }), DUREE_TRANSITION);
    }
  });
  return () => {
    clearTimeout(minuteurTransition);
    data.subscription.unsubscribe(); // Nettoyage : fin de l'abonnement
  };
}

// Déconnexion : partagée par toutes les fonctionnalités (aujourd'hui le Profil)
export async function deconnecter(): Promise<void> {
  // Ferme la session sur le serveur et sur le téléphone
  const { error } = await supabase.auth.signOut(); // Supabase efface aussi la session de SecureStore
  if (error) throw error; // L'erreur remonte à TanStack Query, qui l'expose à l'écran
}
