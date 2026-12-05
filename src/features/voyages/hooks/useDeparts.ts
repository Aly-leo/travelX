import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query"; // Requête paginée : les pages s'ajoutent les unes aux autres
import { useState } from "react"; // État local
import { useValeurDifferee } from "@/hooks/useValeurDifferee"; // Attend 400 ms sans frappe avant d'envoyer la requête
import { listerDeparts, TAILLE_PAGE } from "../depot"; // Accès aux données

// Hook de l'écran 4. Accueil : il garde la saisie, la recherche validée et le filtre, et charge les départs page par page
// (pagination infinie). agence : nom de l'agence choisie dans l'onglet Agences (paramètre de l'adresse), ou undefined.
export function useDeparts(agence?: string) {
  // L'écran ne sait pas d'où viennent les départs
  const [villeDepart, setVilleDepart] = useState(""); // Texte tapé dans « Ville de départ »
  const [destination, setDestination] = useState(""); // Texte tapé dans « Ville d'arrivée »
  const [date, setDate] = useState(""); // Texte tapé dans « Date du trajet » (pas encore utilisé par la recherche)
  // La recherche suit la saisie, mais seulement quand l'utilisateur s'arrête de taper pendant 400 ms : « Douala » tapé d'un trait
  // envoie une seule requête au lieu de six (une par lettre)
  const recherche = { ville: useValeurDifferee(villeDepart, 400), destination: useValeurDifferee(destination, 400) };
  const [seulementDisponibles, setSeulementDisponibles] = useState(false); // Filtre « Places disponibles uniquement »

  const requete = useInfiniteQuery({
    // TanStack Query gère le chargement, le cache, les erreurs et les pages
    queryKey: ["departs", "liste", { ...recherche, agence, seulementDisponibles }], // Clé du cache : une liste différente par recherche et par filtre
    queryFn: ({ pageParam }) => listerDeparts(pageParam, { ...recherche, agence, seulementDisponibles }), // Charge la page demandée
    initialPageParam: 0, // La première page porte le numéro 0
    getNextPageParam: (dernierePage, pages) => (dernierePage.length < TAILLE_PAGE ? undefined : pages.length), // Page incomplète : c'était la dernière ; sinon, numéro de la suivante
    placeholderData: keepPreviousData, // Pendant une nouvelle recherche, l'ancienne liste reste affichée au lieu d'un écran vide
  });

  const permuter = () => {
    // Bouton d'échange des deux villes
    setVilleDepart(destination);
    setDestination(villeDepart);
  };
  const basculerDisponibles = () => setSeulementDisponibles((actuel) => !actuel);

  return {
    // Ce dont l'écran a besoin
    resultats: requete.data?.pages.flat() ?? [], // Toutes les pages chargées, mises bout à bout
    chargement: requete.isPending, // Vrai au tout premier chargement, quand rien n'est encore affichable
    erreur: requete.error, // Erreur du dernier chargement, ou null
    chargerLaSuite: () => {
      // Page suivante, s'il y en a une et qu'elle n'est pas déjà demandée
      if (requete.hasNextPage && !requete.isFetchingNextPage) requete.fetchNextPage();
    },
    chargementSuite: requete.isFetchingNextPage, // Vrai pendant le chargement de la page suivante
    actualiser: () => {
      void requete.refetch(); // Recharge la liste (geste « tirer pour actualiser » et bouton Réessayer)
    },
    actualisation: requete.isRefetching && !requete.isFetchingNextPage, // Vrai pendant l'actualisation
    villeDepart,
    setVilleDepart,
    destination,
    setDestination,
    date,
    setDate,
    permuter,
    seulementDisponibles,
    basculerDisponibles,
  };
}
