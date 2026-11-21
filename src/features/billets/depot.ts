import { billets } from "./donnees";
import type { Billet, StatutBillet } from "./types";

// Le dépôt des billets : seul fichier qui sait d'où ils viennent. À la séance 5, seul ce fichier changera.
export function listerBillets(statut: StatutBillet): readonly Billet[] {
  return billets.filter((billet) => billet.statut === statut);
}

export function trouverBillet(id: string): Billet | undefined {
  return billets.find((billet) => billet.id === id);
}
