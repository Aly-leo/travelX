import type { Agence } from "./types";

// Villes proposées dans les filtres de l'écran Agences, dans l'ordre de la maquette.
export const villes: readonly string[] = ["Yaoundé", "Douala", "Bafoussam"];

// Données fictives : seul depot.ts les lit ; elles viendront du serveur à la séance 5.
export const agences: readonly Agence[] = [
  {
    id: "a1",
    nom: "Mvan Voyages",
    couleur: "agenceMvan",
    icone: "bus",
    note: 4.8,
    avis: 120,
    badge: { icone: "checkmark-circle-outline", libelle: "Certifié TravelX" },
    gares: "Gare routière de Mvan, Yaoundé",
    villes: ["Yaoundé", "Douala"],
    lignes: [
      { id: "l1", trajet: "Yaoundé ⇄ Douala", prixDes: 5000, horaires: "Départs toutes les heures de 06:00 à 19:30" },
      { id: "l2", trajet: "Yaoundé ⇄ Kribi", prixDes: 4500, horaires: "07:00, 11:30, 15:00" },
    ],
    equipements: [
      { icone: "snow-outline", libelle: "Climatisation" },
      { icone: "wifi-outline", libelle: "Wifi" },
      { icone: "flash-outline", libelle: "Prises USB" },
    ],
  },
  {
    id: "a2",
    nom: "Finexs Voyages",
    couleur: "agenceFinexs",
    icone: "bus",
    note: 4.9,
    avis: 340,
    badge: { icone: "star-outline", libelle: "Flotte VIP" },
    gares: "Douala (Akwa) & Yaoundé (Mvan)",
    villes: ["Yaoundé", "Douala"],
    lignes: [
      {
        id: "l3",
        trajet: "Douala ⇄ Yaoundé",
        detail: "VIP Confort Plus",
        prixDes: 6000,
        horaires: "Départs 06:30, 08:30, 11:30, 14:30, 17:30",
      },
    ],
    equipements: [
      { icone: "body-outline", libelle: "Sièges inclinables" },
      { icone: "tv-outline", libelle: "Écrans individuels" },
      { icone: "restaurant-outline", libelle: "Collation" },
    ],
  },
  {
    id: "a3",
    nom: "General Express",
    couleur: "agenceGeneral",
    icone: "bus",
    note: 4.6,
    avis: 210,
    badge: { icone: "bus-outline", libelle: "Réseau National" },
    gares: "Bassa (Douala) & Nsam (Yaoundé)",
    villes: ["Yaoundé", "Douala", "Bafoussam"],
    lignes: [
      { id: "l4", trajet: "Yaoundé ⇄ Bafoussam", prixDes: 4500, horaires: "07:00, 09:15, 12:30, 16:00" },
      { id: "l5", trajet: "Douala ⇄ Bamenda", prixDes: 7000, horaires: "06:00, 13:00" },
    ],
    equipements: [
      { icone: "people-outline", libelle: "Standard & Confort" },
      { icone: "briefcase-outline", libelle: "Bagages sécurisés" },
    ],
  },
  {
    id: "a4",
    nom: "Touristique Express",
    couleur: "agenceTouristique",
    icone: "compass-outline",
    note: 4.7,
    avis: 180,
    badge: { icone: "map-outline", libelle: "Grand Nord" },
    villes: ["Yaoundé"],
    lignes: [
      {
        id: "l6",
        trajet: "Liaisons Grand Nord",
        detail: "Garoua • Maroua • Ngaoundéré",
        horaires: "Horaires réguliers matin et soir • Couchettes disponibles",
      },
    ],
    equipements: [
      { icone: "bed-outline", libelle: "Lignes longues distances" },
      { icone: "snow-outline", libelle: "Climatisation intégrale" },
    ],
  },
];
