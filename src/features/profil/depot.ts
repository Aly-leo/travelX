import { supabase } from "@/services/supabase"; // Client Supabase

// Le dépôt du profil : seul fichier de la fonctionnalité qui lit les tables profils et reservations
export type Profil = {
  nom: string;
  initiales: string;
  telephone: string;
  trajets: number; // Nombre de réservations de l'utilisateur
  agences: number; // Nombre d'agences différentes utilisées
  statut: string;
  version: string;
};

type LigneProfil = { nom: string; telephone: string }; // Ligne de la table (snake_case)
type LigneReservation = { departs: { compagnie: string } | { compagnie: string }[] | null }; // Réservation et son départ

const VERSION = "TravelX v2.4.1 (Build 890) • Yaoundé, CM"; // Texte de bas de page de la maquette

function initiales(nom: string): string {
  // "Alyssa Bella" devient "AB"
  return (
    nom
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((mot) => mot[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

export async function lireProfil(id: string): Promise<Profil | null> {
  // Le profil de l'utilisateur connecté
  const { data, error } = await supabase.from("profils").select("nom,telephone").eq("id", id).maybeSingle(); // La politique RLS interdit de toute façon de lire celles des autres
  if (error) throw error; // Erreur réseau ou refus
  if (!data) return null; // Profil absent (trigger non installé, par exemple)
  const ligne: LigneProfil = data;

  // Statistiques : les réservations de l'utilisateur (la politique RLS ne renvoie que les siennes)
  const reservations = await supabase.from("reservations").select("departs(compagnie)");
  if (reservations.error) throw reservations.error;
  const lignes = (reservations.data ?? []) as LigneReservation[];
  const compagnies = lignes.map((l) => (Array.isArray(l.departs) ? l.departs[0]?.compagnie : l.departs?.compagnie));

  return {
    nom: ligne.nom,
    initiales: initiales(ligne.nom),
    telephone: ligne.telephone,
    trajets: lignes.length,
    agences: new Set(compagnies.filter(Boolean)).size,
    statut: "Voyageur vérifié",
    version: VERSION,
  };
}
