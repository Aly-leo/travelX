import { supabase } from "@/services/supabase"; // Client Supabase
import { heureMoinsMinutes } from "@/utils/formaterHeure"; // 07:30 moins 30 minutes : 07:00
import { positionPlace } from "@/utils/positionPlace"; // Fenêtre ou couloir
import type { Billet } from "./types";

// Le dépôt des billets : seul fichier qui sait d'où ils viennent. Depuis la séance 5, un billet est une réservation
// (table reservations) jointe à son départ (table departs) : la politique RLS ne renvoie que celles de l'utilisateur connecté.
type LigneDepartBillet = {
  compagnie: string;
  ville: string;
  destination: string;
  jour: string;
  heure: string;
  classe: string;
  gare_depart: string;
  gare_arrivee: string;
  duree: string;
};

type LigneReservation = {
  // Une ligne de la table reservations, avec son départ (noms en snake_case)
  id: string;
  place: number;
  montant: number;
  operateur: "mtn" | "orange";
  statut: "Confirmée" | "Annulée";
  departs: LigneDepartBillet | LigneDepartBillet[] | null; // Selon l'inférence, un objet ou une liste d'un élément
};

const COLONNES =
  "id, place, montant, operateur, statut, departs(compagnie, ville, destination, jour, heure, classe, gare_depart, gare_arrivee, duree)";
const OPERATEURS = { mtn: "MTN MoMo", orange: "Orange Money" } as const; // Nom affiché de l'opérateur

function versBillet(ligne: LigneReservation): Billet | null {
  // Ligne de la base vers type de l'application ; null si le départ n'a pas pu être joint
  const depart = Array.isArray(ligne.departs) ? ligne.departs[0] : ligne.departs;
  if (!depart) return null;
  const avenir = ligne.statut === "Confirmée"; // Une réservation confirmée est un billet à venir ; annulée, elle passe dans l'historique
  return {
    id: ligne.id,
    agence: depart.compagnie,
    classe: depart.classe,
    depart: depart.ville,
    arrivee: depart.destination,
    gareDepart: depart.gare_depart,
    gareArrivee: depart.gare_arrivee,
    duree: depart.duree,
    delai: avenir ? "Confirmé" : "Annulé",
    date: depart.jour,
    heure: depart.heure,
    embarquement: `Emb. ${heureMoinsMinutes(depart.heure, 30)}`,
    place: `Place ${ligne.place} (${positionPlace(ligne.place)})`,
    prix: ligne.montant,
    operateur: OPERATEURS[ligne.operateur],
    numero: `TX-${ligne.id.slice(0, 4).toUpperCase()}-${depart.ville[0] ?? ""}${depart.destination[0] ?? ""}`.toUpperCase(),
    statut: avenir ? "avenir" : "termine",
  };
}

export async function listerBillets(): Promise<Billet[]> {
  // Tous les billets de l'utilisateur, du plus récent au plus ancien
  const { data, error } = await supabase.from("reservations").select(COLONNES).order("cree_le", { ascending: false }); // Jointure avec le départ
  if (error) throw error; // Erreur réseau ou refus
  return ((data ?? []) as unknown as LigneReservation[]).map(versBillet).filter((billet): billet is Billet => billet !== null);
}

export async function trouverBillet(id: string): Promise<Billet | null> {
  // Un billet d'après son identifiant ; null s'il n'existe pas ou s'il appartient à quelqu'un d'autre (la RLS ne le renvoie pas)
  const { data, error } = await supabase.from("reservations").select(COLONNES).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? versBillet(data as unknown as LigneReservation) : null;
}
