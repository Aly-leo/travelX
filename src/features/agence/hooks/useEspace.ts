import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes et mutations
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
  return useMutation({
    mutationFn: ({ valeurs, statut }: { valeurs: ValeursDepart; statut: StatutDepart }) => creerDepart(valeurs, statut),
    onSuccess: () =>
      Promise.all([
        clientRequetes.invalidateQueries({ queryKey: ["agence", "departs"] }), // La liste de l'agence
        clientRequetes.invalidateQueries({ queryKey: ["departs"] }), // L'Accueil des voyageurs
      ]),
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
