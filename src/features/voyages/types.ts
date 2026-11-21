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
  placesRestantes: number;
  placesOccupees: readonly number[];
  disponible: boolean;
};
