import type { Ionicons } from "@expo/vector-icons";

type NomIcone = keyof typeof Ionicons.glyphMap;

export type CouleurAgence = "agenceMvan" | "agenceFinexs" | "agenceGeneral" | "agenceTouristique";

export type LigneAgence = {
  id: string;
  trajet: string;
  detail?: string;
  prixDes?: number;
  horaires: string;
};

export type EquipementAgence = {
  icone: NomIcone;
  libelle: string;
};

export type Agence = {
  id: string;
  nom: string;
  couleur: CouleurAgence;
  icone: NomIcone;
  note?: number; // Absente pour une agence inscrite sur TravelX qui n'a pas encore d'avis
  avis?: number;
  logo?: string; // Adresse du logo envoyé par l'agence inscrite (séance 6)
  badge: { icone: NomIcone; libelle: string };
  gares?: string;
  villes: readonly string[];
  lignes: readonly LigneAgence[];
  equipements: readonly EquipementAgence[];
};
