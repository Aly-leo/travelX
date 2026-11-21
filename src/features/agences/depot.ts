import { agences, villes } from "./donnees";
import type { Agence } from "./types";

// Le dépôt des agences : seul fichier qui sait d'où elles viennent.
export function listerAgences(): readonly Agence[] {
  return agences;
}

export function listerVilles(): readonly string[] {
  return villes;
}
