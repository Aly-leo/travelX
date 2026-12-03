import { create } from "zustand"; // Petit magasin d'état partagé
import type { Voyageur } from "../types"; // Type de la fonctionnalité

type Etat = {
  voyageur: Voyageur | null; // Informations saisies dans le Formulaire, en attendant le Paiement
};

// Les informations du voyageur passent du Formulaire au Paiement par ce magasin, pas par l'adresse : on ne met pas
// un nom ni un numéro de téléphone dans une URL.
export const useVoyageurEnCours = create<Etat>()(() => ({ voyageur: null }));
