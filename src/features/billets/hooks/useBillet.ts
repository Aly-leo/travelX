import { trouverBillet } from "../depot";

// Hook de l'écran Détail d'un billet : le billet dont l'identifiant est dans l'adresse, ou undefined.
export function useBillet(id: string | undefined) {
  return id ? trouverBillet(id) : undefined; // À la séance 5, ce hook utilisera TanStack Query
}
