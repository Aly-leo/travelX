import type { ImageSourcePropType } from "react-native";

export type BadgeCompagnie = "verifiee" | "premium";

export type Depart = {
  id: string;
  compagnie: string;
  badge?: BadgeCompagnie;
  photo: ImageSourcePropType;
  ville: string;
  destination: string;
  jour: string;
  heure: string;
  prix: number;
  classe: string;
  gareDepart: string;
  gareArrivee: string;
  duree: string;
  capacite: number; // Nombre de places du bus (fixé par l'agence)
  placesRestantes: number;
  placesOccupees: readonly number[];
  disponible: boolean;
};

// Ce que le Formulaire (écran 6) saisit et que le Paiement (écran 7) enregistre avec la réservation.
export type Voyageur = {
  nom: string;
  telephone: string;
  bagages: number;
};

export type Operateur = "mtn" | "orange";
