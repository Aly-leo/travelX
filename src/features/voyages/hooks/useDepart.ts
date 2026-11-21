import { trouverDepart } from "../depot";

// Hook des écrans Détail, Formulaire et Paiement : le départ dont l'identifiant est dans l'adresse, ou undefined.
export function useDepart(id: string | undefined) {
  return id ? trouverDepart(id) : undefined; // À la séance 5, ce hook utilisera TanStack Query
}
