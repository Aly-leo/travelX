import { useMutation, useQuery } from "@tanstack/react-query"; // Requête et mutation
import { deconnecter, useSession } from "@/services/session"; // Session partagée et déconnexion
import { lireProfil } from "../depot"; // Accès aux données

// Hook de l'écran 8. Profil : le profil de l'utilisateur connecté, lu dans la table profils
export function useProfil() {
  // L'écran ne sait pas d'où vient le profil
  const id = useSession((etat) => etat.utilisateur?.id); // Identifiant de l'utilisateur connecté
  const requete = useQuery({
    // Lecture du profil
    queryKey: ["profil", id], // Clé du cache : un profil par utilisateur
    queryFn: () => lireProfil(id ?? ""), // Fonction de chargement
    enabled: Boolean(id), // Pas de requête sans utilisateur connecté
  });
  return { profil: requete.data ?? null, erreur: requete.error }; // null tant que rien n'est chargé
}

// Déconnexion : aucune navigation ici ; quand la session disparaît, le layout racine affiche l'écran Bienvenue
export function useDeconnexion() {
  // Renvoie mutate, isPending et error
  return useMutation({ mutationFn: deconnecter }); // L'action à exécuter
}
