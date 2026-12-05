import { supabase } from "@/services/supabase"; // Client Supabase
import { chiffresTelephone, emailTechnique } from "./identifiant"; // Numéro vers e-mail technique
import type { ValeursInscription, ValeursInscriptionAgence } from "./schemas"; // Valeurs validées des formulaires d'inscription

// Le dépôt de l'authentification : seul fichier de la fonctionnalité qui parle à Supabase Auth
export async function inscrire(valeurs: ValeursInscription): Promise<void> {
  // Crée le compte puis ouvre la session
  const { error } = await supabase.auth.signUp({
    // Inscription par e-mail et mot de passe
    email: emailTechnique(valeurs.telephone), // L'e-mail technique construit à partir du numéro
    password: valeurs.motDePasse, // Le mot de passe saisi ; Supabase ne garde que son empreinte
    options: {
      // Données supplémentaires
      data: {
        // Copiées dans auth.users, puis dans la table profils par le trigger apres_inscription
        nom: valeurs.nom.trim(), // Nom complet, sans espaces au début ni à la fin
        telephone: chiffresTelephone(valeurs.telephone), // Numéro sans espaces
        role: "voyageur", // Choisi à l'écran 13. Choix du profil
      },
    },
  });
  if (error) throw error; // Erreur (numéro déjà inscrit, réseau...) : elle remonte à TanStack Query
}

// Écran 14. Inscription agence : même principe, avec le rôle « agence ». Le trigger apres_inscription crée le profil
// puis la ligne de la table agences à partir de ces données.
export async function inscrireAgence(valeurs: ValeursInscriptionAgence): Promise<void> {
  const { error } = await supabase.auth.signUp({
    email: emailTechnique(valeurs.telephone), // L'agence se connecte avec son numéro, comme un voyageur
    password: valeurs.motDePasse,
    options: {
      data: {
        role: "agence", // Rôle lu par le trigger et par le layout racine
        nom: valeurs.nom.trim(), // Nom de l'agence
        telephone: chiffresTelephone(valeurs.telephone),
        email_pro: valeurs.emailPro.trim(), // E-mail professionnel de contact
        ville_siege: valeurs.villeSiege.trim(),
      },
    },
  });
  if (error) throw error;
}

export async function connecter(telephone: string, motDePasse: string): Promise<void> {
  // Ouvre une session existante
  const { error } = await supabase.auth.signInWithPassword({
    // Connexion par e-mail et mot de passe
    email: emailTechnique(telephone), // Même e-mail technique qu'à l'inscription
    password: motDePasse, // Mot de passe saisi
  });
  if (error) throw error; // Mauvais identifiants, réseau... : l'erreur remonte
}
