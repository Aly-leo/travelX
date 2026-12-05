import { randomUUID } from "expo-crypto"; // Identifiant créé sur le téléphone (séance 6)
import { mettreEnAttente } from "@/services/fileAttente"; // File d'attente SQLite des actions faites hors ligne
import { envoyerPhoto, supprimerPhoto, urlPhoto, type ImageChoisie } from "@/services/photos"; // Photos dans Supabase Storage (séance 6)
import { supabase } from "@/services/supabase"; // Client Supabase
import { dateIso, jourComplet, analyserDate } from "@/utils/dates"; // Dates saisies en français
import { estErreurReseau } from "@/utils/messageErreur"; // Reconnaît une erreur due à l'absence de réseau
import { prixSaisi, type ValeursAgence, type ValeursDepart } from "./schemas";
import type { Agence, DepartAgence, DocumentAgence, ReservationRecue, StatutDepart, TypeDocument } from "./types";

// Le dépôt de l'agence : seul fichier de la fonctionnalité qui parle à Supabase. Les tables sont agences, documents_agence,
// departs et reservations ; la sécurité (RLS) limite chaque requête à l'agence connectée.

type LigneAgence = {
  id: string;
  nom: string;
  email_pro: string;
  telephone: string;
  ville_siege: string;
  adresse: string;
  description: string;
  villes_desservies: string[];
  statut: "en_attente" | "verifiee";
  logo: string | null; // Chemin du logo dans le dossier « logos »
};

function versAgence(ligne: LigneAgence): Agence {
  return {
    id: ligne.id,
    nom: ligne.nom,
    emailPro: ligne.email_pro,
    telephone: ligne.telephone,
    villeSiege: ligne.ville_siege,
    adresse: ligne.adresse,
    description: ligne.description,
    villesDesservies: ligne.villes_desservies,
    statut: ligne.statut,
    logo: urlPhoto("logos", ligne.logo),
  };
}

// L'agence du compte connecté. Les agences vérifiées des autres sont lisibles aussi : on filtre donc par propriétaire.
export async function lireAgence(proprietaireId: string): Promise<Agence | null> {
  const { data, error } = await supabase.from("agences").select("*").eq("proprietaire_id", proprietaireId).maybeSingle();
  if (error) throw error;
  return data ? versAgence(data as LigneAgence) : null;
}

export type ModificationAgence = ValeursAgence & { villesDesservies: readonly string[] };

export async function modifierAgence(id: string, valeurs: ModificationAgence): Promise<void> {
  const { error } = await supabase
    .from("agences")
    .update({
      nom: valeurs.nom.trim(),
      ville_siege: valeurs.villeSiege.trim(),
      adresse: valeurs.adresse.trim(),
      telephone: valeurs.telephone.replace(/\D/g, ""),
      description: valeurs.description.trim(),
      villes_desservies: [...valeurs.villesDesservies],
    })
    .eq("id", id);
  if (error) throw error;
}

type LigneDocument = { type: TypeDocument; nom_fichier: string; taille_octets: number; statut: "envoye" | "valide" };

export async function listerDocuments(agenceId: string): Promise<DocumentAgence[]> {
  const { data, error } = await supabase
    .from("documents_agence")
    .select("type, nom_fichier, taille_octets, statut")
    .eq("agence_id", agenceId);
  if (error) throw error;
  return ((data ?? []) as LigneDocument[]).map((ligne) => ({
    type: ligne.type,
    nomFichier: ligne.nom_fichier,
    tailleOctets: ligne.taille_octets,
    statut: ligne.statut,
  }));
}

// Envoie la photo du document dans le dossier privé « documents-agence », puis enregistre sa ligne (séance 6)
export async function envoyerDocument(
  agenceId: string,
  utilisateurId: string,
  type: TypeDocument,
  image: ImageChoisie,
): Promise<void> {
  const fichier = await envoyerPhoto("documents-agence", utilisateurId, image, type); // Chemin : <utilisateur>/<type>-<date>.jpg
  const { error } = await supabase.from("documents_agence").upsert(
    { agence_id: agenceId, type, nom_fichier: fichier.chemin, taille_octets: fichier.tailleOctets },
    { onConflict: "agence_id,type", ignoreDuplicates: true }, // Un document déjà envoyé n'est pas remplacé
  );
  if (error) {
    await supprimerPhoto("documents-agence", fichier.chemin); // La ligne n'a pas été enregistrée : on ne laisse pas un fichier orphelin
    throw error;
  }
}

// Remplace le logo de l'agence : envoi de la nouvelle image, enregistrement de son chemin, puis suppression de l'ancienne
export async function changerLogo(agenceId: string, utilisateurId: string, image: ImageChoisie): Promise<void> {
  const ancien = await supabase.from("agences").select("logo").eq("id", agenceId).maybeSingle();
  const fichier = await envoyerPhoto("logos", utilisateurId, image, "logo");
  const { error } = await supabase.from("agences").update({ logo: fichier.chemin }).eq("id", agenceId);
  if (error) {
    await supprimerPhoto("logos", fichier.chemin);
    throw error;
  }
  await supprimerPhoto("logos", (ancien.data as { logo: string | null } | null)?.logo);
}

// Les 2 documents sont envoyés : la base valide l'agence automatiquement (fonction soumettre_verification)
export async function soumettreVerification(): Promise<void> {
  const { error } = await supabase.rpc("soumettre_verification");
  if (error) throw error;
}

type LigneDepart = {
  id: string;
  ville: string;
  destination: string;
  jour: string;
  date_depart: string | null;
  heure: string;
  classe: string;
  prix: number;
  capacite: number;
  places_libres: number;
  statut: StatutDepart;
};

export async function listerDepartsAgence(agenceId: string): Promise<DepartAgence[]> {
  const { data, error } = await supabase
    .from("departs")
    .select("id, ville, destination, jour, date_depart, heure, classe, prix, capacite, places_libres, statut")
    .eq("agence_id", agenceId)
    .order("cree_le", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as LigneDepart[]).map((ligne) => ({
    id: ligne.id,
    ville: ligne.ville,
    destination: ligne.destination,
    jour: ligne.jour,
    dateDepart: ligne.date_depart,
    heure: ligne.heure,
    classe: ligne.classe,
    prix: ligne.prix,
    capacite: ligne.capacite,
    placesLibres: ligne.places_libres,
    statut: ligne.statut,
  }));
}

export type ResultatDepart = "cree" | "en_attente"; // Créé tout de suite, ou gardé pour le retour du réseau

// Écran 19. Ajouter un départ : seules les valeurs saisies sont envoyées ; l'agence, son nom et les places occupées sont
// fixés par le trigger avant_depart, et la publication est refusée tant que l'agence n'est pas vérifiée.
// Sans réseau, le départ entre dans la file d'attente SQLite et part tout seul au retour de la connexion (séance 6).
export async function creerDepart(valeurs: ValeursDepart, statut: StatutDepart, utilisateurId: string): Promise<ResultatDepart> {
  const date = analyserDate(valeurs.date);
  if (!date) throw new Error("date_invalide"); // Le schéma l'a déjà vérifiée
  const ligne = {
    id: `d${randomUUID().replace(/-/g, "").slice(0, 10)}`, // Identifiant créé sur le téléphone : si la ligne est envoyée deux fois, la base refuse le doublon
    ville: valeurs.villeDepart.trim(),
    destination: valeurs.villeArrivee.trim(),
    jour: jourComplet(date),
    date_depart: dateIso(date),
    heure: valeurs.heure,
    classe: valeurs.classe,
    prix: prixSaisi(valeurs.prix),
    capacite: valeurs.places,
    statut,
  };
  const { error } = await supabase.from("departs").insert(ligne); // Première tentative d'envoi
  if (!error) return "cree"; // Réussite : le départ est enregistré
  if (estErreurReseau(error)) {
    // Pas de réseau : rien n'est perdu
    await mettreEnAttente("departs", ligne, utilisateurId); // La ligne attend dans la file SQLite du téléphone
    return "en_attente"; // Le bandeau l'annonce à l'utilisateur
  }
  throw error; // Autre refus (agence non vérifiée, valeur invalide) : l'erreur remonte à l'écran
}

export async function publierDepart(id: string): Promise<void> {
  const { error } = await supabase.from("departs").update({ statut: "publie" }).eq("id", id);
  if (error) throw error;
}

type LigneReservationRecue = {
  id: string;
  nom_voyageur: string;
  montant: number;
  statut: "Confirmée" | "En attente" | "Annulée";
  cree_le: string;
  departs: LigneDepartReservation | LigneDepartReservation[] | null; // Objet ou liste d'un élément selon l'inférence
};
type LigneDepartReservation = { ville: string; destination: string; jour: string; date_depart: string | null; heure: string };

// Les réservations des départs de l'agence, de la plus récente à la plus ancienne (la RLS ne renvoie que les siennes)
export async function listerReservationsRecues(): Promise<ReservationRecue[]> {
  const { data, error } = await supabase
    .from("reservations")
    .select("id, nom_voyageur, montant, statut, cree_le, departs(ville, destination, jour, date_depart, heure)")
    .order("cree_le", { ascending: false });
  if (error) throw error;
  const recues: ReservationRecue[] = [];
  for (const ligne of (data ?? []) as unknown as LigneReservationRecue[]) {
    const depart = Array.isArray(ligne.departs) ? ligne.departs[0] : ligne.departs;
    if (!depart) continue;
    recues.push({
      id: ligne.id,
      nomVoyageur: ligne.nom_voyageur,
      ville: depart.ville,
      destination: depart.destination,
      jour: depart.jour,
      dateDepart: depart.date_depart,
      heure: depart.heure,
      montant: ligne.montant,
      statut: ligne.statut,
      creeLe: ligne.cree_le,
    });
  }
  return recues;
}
