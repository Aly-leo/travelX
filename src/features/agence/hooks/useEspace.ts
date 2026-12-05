import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes et mutations
import { useSession } from "@/services/session"; // Utilisateur connecté
import { creerDepart, listerDepartsAgence, listerReservationsRecues, publierDepart } from "../depot";
import type { ValeursDepart } from "../schemas";
import type { StatutDepart } from "../types";

// Départs de l'agence : écran 17 (tableau de bord), onglet Départs
export function useDepartsAgence(agenceId: string | undefined) {
  return useQuery({
    queryKey: ["agence", "departs", agenceId],
    queryFn: () => listerDepartsAgence(agenceId ?? ""),
    enabled: Boolean(agenceId),
  });
}

// Écran 20. Réservations reçues (et base des statistiques)
export function useReservationsRecues() {
  return useQuery({ queryKey: ["agence", "reservations"], queryFn: listerReservationsRecues });
}

// Écran 19. Ajouter un départ : publié ou enregistré en brouillon
export function useCreerDepart() {
  const clientRequetes = useQueryClient();
  const utilisateur = useSession((etat) => etat.utilisateur); // Propriétaire du départ si celui-ci doit attendre le réseau
  return useMutation({
    mutationFn: ({ valeurs, statut }: { valeurs: ValeursDepart; statut: StatutDepart }) => {
      if (!utilisateur) throw new Error("hors_ligne"); // Jamais atteint : l'écran n'existe qu'avec une session
      return creerDepart(valeurs, statut, utilisateur.id); // "cree" ou "en_attente"
    },
    onSuccess: (resultat) => {
      if (resultat === "cree")
        return Promise.all([
          clientRequetes.invalidateQueries({ queryKey: ["agence", "departs"] }), // La liste de l'agence
          clientRequetes.invalidateQueries({ queryKey: ["departs"] }), // L'Accueil des voyageurs
        ]);
      // Un départ en attente sera rafraîchi par la file d'attente, après son envoi
    },
  });
}

// Publier un brouillon depuis sa carte
export function usePublierDepart() {
  const clientRequetes = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => publierDepart(id),
    onSuccess: () =>
      Promise.all([
        clientRequetes.invalidateQueries({ queryKey: ["agence", "departs"] }),
        clientRequetes.invalidateQueries({ queryKey: ["departs"] }),
      ]),
  });
}
