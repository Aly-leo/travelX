import { useMutation } from "@tanstack/react-query"; // Mutation : une action qui modifie des données sur le serveur
import { useSession } from "@/services/session"; // Magasin de la session
import { connecter, inscrire, inscrireAgence } from "../depot"; // Accès à Supabase Auth
import type { ValeursInscription, ValeursInscriptionAgence } from "../schemas"; // Valeurs des formulaires

// Hooks des écrans Connexion et Inscription. Aucune navigation ici : quand la session change, le layout racine
// affiche les onglets.
export function useConnexion() {
  // Pour l'écran 2. Connexion
  return useMutation({
    // Donne mutate, isPending (envoi en cours) et error
    mutationFn: ({ telephone, motDePasse }: { telephone: string; motDePasse: string }) => connecter(telephone, motDePasse), // L'action à exécuter
  });
}

export function useInscriptionAgence() {
  // Pour l'écran 14. Inscription agence : pas de pop-up, le parcours continue par la vérification des documents
  return useMutation({
    mutationFn: (valeurs: ValeursInscriptionAgence) => inscrireAgence(valeurs),
  });
}

export function useInscription() {
  // Pour l'écran 3. Inscription
  return useMutation({
    mutationFn: (valeurs: ValeursInscription) => inscrire(valeurs), // L'action à exécuter
    // Compte créé : on mémorise le prénom, le pop-up « Compte créé ! » s'affichera sur l'écran connecté
    onSuccess: (_resultat, valeurs) => useSession.setState({ bienvenue: valeurs.nom.trim().split(" ")[0] ?? valeurs.nom }),
  });
}
