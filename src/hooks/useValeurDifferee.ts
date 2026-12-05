import { useEffect, useState } from "react";

// Renvoie la valeur seulement quand elle n'a pas changé depuis `delai` millisecondes.
// Tant que l'utilisateur tape, l'ancienne valeur reste renvoyée : une frappe relance la minuterie, au lieu de partir tout de suite.
export function useValeurDifferee<T>(valeur: T, delai: number): T {
  const [valeurDifferee, setValeurDifferee] = useState(valeur);

  useEffect(() => {
    const minuterie = setTimeout(() => setValeurDifferee(valeur), delai); // La nouvelle valeur n'est prise en compte qu'après le délai
    return () => clearTimeout(minuterie); // Nettoyage : une nouvelle frappe annule la minuterie précédente
  }, [valeur, delai]);

  return valeurDifferee;
}
