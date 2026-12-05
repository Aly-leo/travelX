import { z } from "zod"; // Bibliothèque de validation
import { champTelephone } from "@/utils/validation"; // Règle partagée du numéro de téléphone

// Schéma de l'écran 3. Inscription : la forme attendue des données, règle par règle
export const schemaInscription = z.object({
  nom: z.string().trim().min(2, "Entrez votre nom complet"), // Au moins deux caractères, espaces du début et de la fin retirés
  telephone: champTelephone, // 9 chiffres, avec ou sans espaces
  motDePasse: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"), // Longueur minimale
});

export type ValeursInscription = z.infer<typeof schemaInscription>; // Type déduit du schéma, jamais écrit à la main

// Schéma de l'écran 14. Inscription agence (étape 1 sur 3) : l'agence s'identifie par son téléphone, comme un voyageur
export const schemaInscriptionAgence = z.object({
  nom: z.string().trim().min(2, "Entrez le nom de l'agence"), // Nom affiché aux voyageurs
  emailPro: z.string().trim().pipe(z.email("Entrez un e-mail valide")), // Adresse de contact professionnelle
  telephone: champTelephone, // 9 chiffres : sert d'identifiant de connexion
  villeSiege: z.string().trim().min(2, "Entrez la ville du siège"), // Ville du siège
  motDePasse: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

export type ValeursInscriptionAgence = z.infer<typeof schemaInscriptionAgence>;

// Schéma de l'écran 2. Connexion : le numéro (même règle que l'inscription) et un mot de passe d'au moins 8 caractères
export const schemaConnexion = z.object({
  telephone: champTelephone, // Règle partagée, écrite une seule fois dans src/utils/validation.ts
  motDePasse: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

export type ValeursConnexion = z.infer<typeof schemaConnexion>;

// Schéma de l'écran 12. Mot de passe oublié : le numéro qui recevra le code de réinitialisation par SMS
export const schemaRecuperation = z.object({
  telephone: champTelephone, // Même règle partagée que la connexion et l'inscription
});

export type ValeursRecuperation = z.infer<typeof schemaRecuperation>;
