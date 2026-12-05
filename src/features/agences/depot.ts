import { urlPhoto } from "@/services/photos"; // Nom de fichier du logo vers adresse (séance 6)
import { supabase } from "@/services/supabase"; // Client Supabase
import { agences, villes } from "./donnees";
import type { Agence } from "./types";

// Le dépôt des agences : seul fichier qui sait d'où elles viennent. Les agences partenaires d'origine sont des données
// de démonstration ; les agences inscrites sur TravelX (table agences, vérifiées) s'y ajoutent depuis le serveur.
export function listerAgences(): readonly Agence[] {
  return agences;
}

export function listerVilles(): readonly string[] {
  return villes;
}

type LigneAgenceInscrite = {
  id: string;
  nom: string;
  ville_siege: string;
  adresse: string;
  description: string;
  villes_desservies: string[];
  logo: string | null;
};

// Les agences vérifiées inscrites par leurs propriétaires (les agences de démonstration n'ont pas de propriétaire)
export async function listerAgencesInscrites(): Promise<Agence[]> {
  const { data, error } = await supabase
    .from("agences")
    .select("id, nom, ville_siege, adresse, description, villes_desservies, logo")
    .eq("statut", "verifiee")
    .not("proprietaire_id", "is", null)
    .order("nom");
  if (error) throw error;
  return ((data ?? []) as LigneAgenceInscrite[]).map((ligne) => ({
    id: ligne.id,
    nom: ligne.nom,
    couleur: "agenceGeneral",
    icone: "business-outline",
    logo: urlPhoto("logos", ligne.logo),
    badge: { icone: "shield-checkmark-outline", libelle: "Agence vérifiée" },
    gares: ligne.adresse ? `${ligne.adresse}, ${ligne.ville_siege}` : ligne.ville_siege,
    villes: ligne.villes_desservies,
    lignes: [
      {
        id: `${ligne.id}-presentation`,
        trajet: ligne.villes_desservies.join(" · ") || ligne.ville_siege,
        horaires: ligne.description || "Départs publiés sur TravelX",
      },
    ],
    equipements: [],
  }));
}
