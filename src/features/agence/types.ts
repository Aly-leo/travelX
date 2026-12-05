// Types de la fonctionnalité Agence : espace de l'agence de voyage (écrans 14 à 22 de la maquette)
export type StatutVerification = "en_attente" | "verifiee";

export type Agence = {
  id: string;
  nom: string;
  emailPro: string;
  telephone: string;
  villeSiege: string;
  adresse: string;
  description: string;
  villesDesservies: readonly string[];
  statut: StatutVerification;
  logo?: string; // Adresse du logo envoyé par l'agence (séance 6), absente tant qu'aucun logo n'est importé
};

export type TypeDocument = "rccm" | "piece_identite";

export type DocumentAgence = {
  type: TypeDocument;
  nomFichier: string;
  tailleOctets: number;
  statut: "envoye" | "valide";
};

export type StatutDepart = "publie" | "brouillon";

export type DepartAgence = {
  id: string;
  ville: string;
  destination: string;
  jour: string; // « Samedi 12 décembre », comme dans l'Accueil des voyageurs
  dateDepart: string | null; // « 2026-12-12 » ; absent pour les départs d'origine
  heure: string;
  classe: string;
  prix: number;
  capacite: number;
  placesLibres: number;
  statut: StatutDepart;
};

export type StatutReservation = "Confirmée" | "En attente" | "Annulée";

export type ReservationRecue = {
  id: string;
  nomVoyageur: string;
  ville: string;
  destination: string;
  jour: string;
  dateDepart: string | null;
  heure: string;
  montant: number;
  statut: StatutReservation;
  creeLe: string; // Date ISO de la réservation
};

export type Periode = "7j" | "30j" | "12m";

export type BarreRevenus = { libelle: string; montant: number };

export type Statistiques = {
  revenus: number; // Revenus de la période
  variation: number | null; // Évolution en % par rapport à la période précédente (null si aucune base de comparaison)
  barres: BarreRevenus[]; // Revenus par jour, semaine ou mois
  tauxRemplissage: number; // % de places occupées sur les départs publiés
  billetsVendus: number;
  trajets: { trajet: string; montant: number }[]; // Les trajets les plus rentables
};

export type TableauDeBord = {
  revenusMois: number;
  variation: number | null;
  departsActifs: number;
  placesLibres: number;
  reservations: number;
};
