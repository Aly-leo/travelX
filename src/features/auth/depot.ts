import { supabase } from "@/services/supabase"; // Client Supabase
import { chiffresTelephone, emailTechnique } from "./identifiant"; // Numéro vers e-mail technique
import type { ValeursInscription } from "./schemas"; // Valeurs validées du formulaire d'inscription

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
      },
    },
  });
  if (error) throw error; // Erreur (numéro déjà inscrit, réseau...) : elle remonte à TanStack Query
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
