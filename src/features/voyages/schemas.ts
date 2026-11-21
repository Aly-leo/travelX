import { z } from "zod"; // Bibliothèque de validation
import { champTelephone } from "@/utils/validation"; // Règle partagée du numéro de téléphone

export const BAGAGES_MAX = 4; // Au-delà, le voyageur s'adresse à l'agence

// Schéma de l'écran 6. Formulaire : une règle par champ, avec le message affiché sous le champ (état Erreur)
export const schemaVoyageur = z.object({
  nom: z.string().trim().min(2, "Saisissez le nom du voyageur"), // Au moins deux caractères, espaces retirés
  telephone: champTelephone, // 9 chiffres, avec ou sans espaces
  bagages: z
    .number()
    .int()
    .min(0, "Le nombre de bagages ne peut pas être négatif")
    .max(BAGAGES_MAX, `Maximum ${BAGAGES_MAX} bagages`),
});

export type ValeursVoyageur = z.infer<typeof schemaVoyageur>; // Type déduit du schéma, jamais écrit à la main

// Schéma de l'écran 7. Paiement : l'opérateur choisi et le numéro à débiter
export const schemaPaiement = z.object({
  operateur: z.enum(["mtn", "orange"]), // Une des deux lignes de la maquette : MTN MoMo ou Orange Money
  numero: champTelephone, // Même règle que l'inscription, écrite une seule fois dans src/utils/validation.ts
});

export type ValeursPaiement = z.infer<typeof schemaPaiement>;
