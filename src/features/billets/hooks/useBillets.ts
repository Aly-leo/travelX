import { useQuery } from "@tanstack/react-query"; // Requête simple : une liste lue sur le serveur
import { useState } from "react"; // État local
import { listerBillets } from "../depot"; // Accès aux données
import type { StatutBillet } from "../types";

// Hook de l'onglet Billets : les réservations de l'utilisateur, et l'onglet choisi (À venir / Passés).
export function useBillets() {
  const [statut, setStatut] = useState<StatutBillet>("avenir");
  const requete = useQuery({
    queryKey: ["reservations", "liste"], // Invalidée par le Paiement quand une réservation est créée
    queryFn: listerBillets, // Fonction de chargement
  });
  const tous = requete.data ?? [];

  return {
    statut,
    setStatut,
    billets: tous.filter((billet) => billet.statut === statut), // La liste filtrée est calculée à chaque rendu, sans useEffect
    nombreAVenir: tous.filter((billet) => billet.statut === "avenir").length,
    nombrePasses: tous.filter((billet) => billet.statut === "termine").length,
    chargement: requete.isPending, // Premier chargement
    erreur: requete.error, // Erreur réseau ou refus, ou null
    recharger: () => {
      void requete.refetch(); // Bouton « Réessayer » et geste « tirer pour actualiser »
    },
    actualisation: requete.isRefetching,
  };
}
