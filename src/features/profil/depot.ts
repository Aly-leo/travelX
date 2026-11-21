import { utilisateur } from "./donnees";

// Le dépôt du profil : seul fichier qui sait d'où vient l'utilisateur (à la séance 5 : celui qui s'est connecté).
export function lireUtilisateur() {
  return utilisateur;
}
