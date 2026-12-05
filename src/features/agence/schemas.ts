import { z } from "zod"; // Bibliothèque de validation
import { analyserDate, debutDeJour } from "@/utils/dates"; // Dates saisies en français
import { champTelephone } from "@/utils/validation"; // Règle partagée du numéro de téléphone

const prixEnChiffres = (texte: string) => texte.replace(/\s/g, ""); // « 5 000 » devient « 5000 »

// Schéma de l'écran 19. Ajouter un départ
export const schemaDepart = z
  .object({
    villeDepart: z.string().trim().min(2, "Entrez la ville de départ"),
    villeArrivee: z.string().trim().min(2, "Entrez la ville d'arrivée"),
    date: z
      .string()
      .refine((texte) => analyserDate(texte) !== null, "Entrez une date valide, par exemple 12/12/2026")
      .refine((texte) => {
        const date = analyserDate(texte);
        return date === null || date >= debutDeJour(new Date()); // Un texte invalide est déjà refusé par la règle précédente
      }, "La date ne peut pas être passée"),
    heure: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Entrez l'heure au format 07:30"),
    classe: z.enum(["Standard", "VIP climatisé"]),
    places: z.number().int().min(1, "Au moins 1 place").max(100, "100 places au maximum"), // Même plage que la base
    prix: z
      .string()
      .refine(
        (texte) => /^\d+$/.test(prixEnChiffres(texte)) && Number(prixEnChiffres(texte)) >= 50,
        "Entrez un prix d'au moins 50 FCFA",
      ),
  })
  .refine((valeurs) => valeurs.villeDepart.trim().toLowerCase() !== valeurs.villeArrivee.trim().toLowerCase(), {
    message: "Choisissez deux villes différentes",
    path: ["villeArrivee"],
  });

export type ValeursDepart = z.infer<typeof schemaDepart>;

// Schéma de l'écran 18. Mon agence : les informations affichées aux voyageurs
export const schemaAgence = z.object({
  nom: z.string().trim().min(2, "Entrez le nom de l'agence"),
  villeSiege: z.string().trim().min(2, "Entrez la ville du siège"),
  adresse: z.string().trim().min(3, "Entrez l'adresse de l'agence"),
  telephone: champTelephone, // 9 chiffres
  description: z.string().trim().max(160, "160 caractères au maximum"),
});

export type ValeursAgence = z.infer<typeof schemaAgence>;

export function prixSaisi(texte: string): number {
  return Number(prixEnChiffres(texte)); // Le schéma a déjà vérifié que ce sont des chiffres
}
