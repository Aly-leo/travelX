export type StatutBillet = "avenir" | "termine";

// Un billet électronique : à venir (avec QR code) ou déjà utilisé (historique).
export type Billet = {
  id: string;
  agence: string;
  classe: string;
  depart: string;
  arrivee: string;
  gareDepart: string;
  gareArrivee: string;
  duree: string;
  delai: string;
  date: string;
  heure: string;
  embarquement: string;
  place: string;
  prix: number;
  operateur: string;
  numero: string;
  statut: StatutBillet;
};
