import { useQuery } from "@tanstack/react-query"; // Requête simple : une donnée lue sur le serveur
import { trouverDepart } from "../depot"; // Accès aux données

// Hook des écrans Détail, Formulaire, Paiement et Confirmation : le départ dont l'identifiant est dans l'adresse.
export function useDepart(id: string | undefined) {
  const requete = useQuery({
    queryKey: ["departs", "detail", id], // Un départ par identifiant dans le cache ; commence par "departs" comme la liste
    queryFn: () => trouverDepart(id ?? ""), // Fonction de chargement
    enabled: Boolean(id), // Pas de requête sans identifiant
  });
  return {
    depart: requete.data ?? undefined, // undefined tant que rien n'est chargé, ou si aucun départ ne porte cet identifiant
    chargement: Boolean(id) && requete.isPending, // Vrai pendant le chargement
    erreur: requete.error, // Erreur réseau ou refus, ou null
    recharger: () => requete.refetch(), // Bouton « Réessayer »
  };
}
