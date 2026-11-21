import { useMemo, useState } from "react";
import { listerAgences, listerVilles } from "../depot";

// Minuscules et sans accents, pour une recherche tolérante.
function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// Hook de l'écran Agences : recherche par nom ou par ville, filtre par ville. Liste calculée sans useEffect.
export function useAgences() {
  const [recherche, setRecherche] = useState("");
  const [ville, setVille] = useState<string | null>(null);

  const resultats = useMemo(() => {
    const texte = normaliser(recherche);
    return listerAgences().filter(
      (agence) =>
        (ville === null || agence.villes.includes(ville)) &&
        (texte === "" ||
          normaliser(agence.nom).includes(texte) ||
          agence.villes.some((v) => normaliser(v).includes(texte)) ||
          agence.lignes.some((ligne) => normaliser(ligne.trajet).includes(texte))),
    );
  }, [recherche, ville]);

  return { villes: listerVilles(), recherche, setRecherche, ville, setVille, resultats };
}
