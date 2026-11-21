import { lireUtilisateur } from "../depot";

// Hook de l'écran Profil : l'utilisateur connecté, fourni par le dépôt.
export function useUtilisateur() {
  return lireUtilisateur();
}
