import { useQuery } from "@tanstack/react-query"; // Requête simple : une donnée lue sur le serveur
import { trouverBillet } from "../depot"; // Accès aux données

// Hook de l'écran Détail d'un billet : le billet dont l'identifiant est dans l'adresse.
export function useBillet(id: string | undefined) {
  const requete = useQuery({
    queryKey: ["reservations", "detail", id], // Commence par "reservations" comme la liste
    queryFn: () => trouverBillet(id ?? ""),
    enabled: Boolean(id), // Pas de requête sans identifiant
  });
  return {
    billet: requete.data ?? undefined, // undefined tant que rien n'est chargé, ou si le billet n'existe pas
    chargement: Boolean(id) && requete.isPending,
    erreur: requete.error,
    recharger: () => {
      void requete.refetch();
    },
  };
}
