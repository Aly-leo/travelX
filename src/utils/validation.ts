import { z } from "zod"; // Bibliothèque de validation : on décrit la forme attendue des données, elle vérifie

// Règles de validation partagées par plusieurs fonctionnalités : écrites une seule fois pour toute l'application.
export const champTelephone = z // Numéro de téléphone camerounais, saisi avec ou sans espaces
  .string() // Ce qu'on tape dans un champ est toujours un texte
  .refine((valeur) => /^\d{9}$/.test(valeur.replace(/\s/g, "")), "Le numéro doit contenir 9 chiffres"); // Sans les espaces, exactement 9 chiffres
