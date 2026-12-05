import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query"; // Lecture des agences inscrites
import { listerAgences, listerAgencesInscrites, listerVilles } from "../depot";

// Minuscules et sans accents, pour une recherche tolérante.
function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// Hook de l'écran Agences : recherche par nom ou par ville, filtre par ville. Les agences partenaires d'origine s'affichent
// tout de suite ; les agences inscrites sur TravelX arrivent du serveur. Liste calculée sans useEffect.
export function useAgences() {
  const [recherche, setRecherche] = useState("");
  const [ville, setVille] = useState<string | null>(null);
  const inscrites = useQuery({ queryKey: ["agences"], queryFn: listerAgencesInscrites });

  const toutes = useMemo(() => [...listerAgences(), ...(inscrites.data ?? [])], [inscrites.data]);
  const villes = useMemo(() => [...new Set([...listerVilles(), ...toutes.flatMap((agence) => agence.villes)])], [toutes]);

  const resultats = useMemo(() => {
    const texte = normaliser(recherche);
    return toutes.filter(
      (agence) =>
        (ville === null || agence.villes.includes(ville)) &&
        (texte === "" ||
          normaliser(agence.nom).includes(texte) ||
          agence.villes.some((v) => normaliser(v).includes(texte)) ||
          agence.lignes.some((ligne) => normaliser(ligne.trajet).includes(texte))),
    );
  }, [toutes, recherche, ville]);

  return { villes, recherche, setRecherche, ville, setVille, resultats };
}
