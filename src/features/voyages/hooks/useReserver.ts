import { useMutation, useQueryClient } from "@tanstack/react-query"; // Mutation et accès au cache
import { reserver, type NouvelleReservation } from "../depot"; // Accès aux données

// Hook de l'écran 7. Paiement : créer la réservation, puis faire recharger les listes concernées
export function useReserver() {
  // Renvoie mutate, mutateAsync, isPending et error
  const clientRequetes = useQueryClient(); // Le cache partagé
  return useMutation({
    // Action d'écriture
    mutationFn: (reservation: NouvelleReservation) => reserver(reservation), // Seules les valeurs saisies sont envoyées
    onSuccess: () =>
      Promise.all([
        clientRequetes.invalidateQueries({ queryKey: ["departs"] }), // Les places occupées ont changé : Accueil et Détail se rechargent
        clientRequetes.invalidateQueries({ queryKey: ["reservations"] }), // L'onglet Billets affichera la nouvelle réservation
        clientRequetes.invalidateQueries({ queryKey: ["profil"] }), // Les statistiques du Profil changent
      ]),
  });
}
