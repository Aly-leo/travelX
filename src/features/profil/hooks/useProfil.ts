import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requête et mutation
import { choisirImage } from "@/services/photos"; // Choix d'une image dans la galerie (séance 6)
import { deconnecter, useSession } from "@/services/session"; // Session partagée et déconnexion
import { changerAvatar, lireProfil } from "../depot"; // Accès aux données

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

// Photo de profil : ouvre la galerie, envoie l'image choisie, puis recharge le profil (séance 6)
export function useChangerAvatar() {
  const clientRequetes = useQueryClient();
  const id = useSession((etat) => etat.utilisateur?.id);
  return useMutation({
    mutationFn: async () => {
      if (!id) return false;
      const image = await choisirImage(true); // Photo carrée
      if (!image) return false; // Galerie fermée sans choix
      await changerAvatar(id, image);
      return true;
    },
    onSuccess: (change) => {
      if (change) return clientRequetes.invalidateQueries({ queryKey: ["profil"] });
    },
  });
}
