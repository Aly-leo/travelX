import { departs } from "./donnees";
import type { Depart } from "./types";

// Le dépôt des départs : seul fichier qui sait d'où ils viennent. Les hooks l'appellent, les écrans ne le connaissent pas.
// À la séance 5, seul ce fichier changera : il interrogera le serveur au lieu de lire donnees.ts.
export function listerDeparts(): readonly Depart[] {
  return departs;
}

export function trouverDepart(id: string): Depart | undefined {
  return departs.find((depart) => depart.id === id);
}
