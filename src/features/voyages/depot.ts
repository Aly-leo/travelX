import { urlPhoto } from "@/services/photos"; // Nom de fichier du logo vers adresse (séance 6)
import { supabase } from "@/services/supabase"; // Client Supabase
import type { BadgeCompagnie, Depart, Operateur, Voyageur } from "./types"; // Types de la fonctionnalité

// Le dépôt des départs : seul fichier qui sait d'où ils viennent. Les hooks l'appellent, les écrans ne le connaissent pas.
// Depuis la séance 5, il interroge les tables departs et reservations de Supabase.
export const TAILLE_PAGE = 6; // Nombre de départs chargés à la fois

// La photo d'une agence est un fichier de l'application : la base ne garde que sa clé (mvan, finexs, general)
const PHOTOS = {
  mvan: require("../../../assets/images/maquette/compagnie-mvan.jpg"),
  finexs: require("../../../assets/images/maquette/compagnie-finexs.jpg"),
  general: require("../../../assets/images/maquette/compagnie-general.jpg"),
} as const;

type LigneDepart = {
  // Une ligne de la table departs, telle que Supabase la renvoie (noms en snake_case)
  id: string;
  compagnie: string;
  badge: BadgeCompagnie | null;
  photo: keyof typeof PHOTOS;
  ville: string;
  destination: string;
  jour: string;
  heure: string;
  prix: number;
  classe: string;
  gare_depart: string;
  gare_arrivee: string;
  duree: string;
  places_occupees: number[];
  places_libres: number;
  capacite: number;
  agences?: { logo: string | null } | { logo: string | null }[] | null; // Logo de l'agence qui a publié le départ (séance 6)
};

const COLONNES = "*, agences(logo)"; // Le départ et le logo de son agence (les départs d'origine n'ont pas d'agence)

function versDepart(ligne: LigneDepart): Depart {
  // Ligne de la base vers type de l'application (noms en camelCase) : les écrans ne voient jamais les noms de colonnes
  const agence = Array.isArray(ligne.agences) ? ligne.agences[0] : ligne.agences; // Objet ou liste d'un élément selon l'inférence
  const logo = urlPhoto("logos", agence?.logo); // Adresse du logo envoyé par l'agence, ou undefined
  return {
    id: ligne.id,
    compagnie: ligne.compagnie,
    badge: ligne.badge ?? undefined,
    photo: logo ? { uri: logo } : (PHOTOS[ligne.photo] ?? PHOTOS.general), // Le logo de l'agence remplace l'image de l'application
    ville: ligne.ville,
    destination: ligne.destination,
    jour: ligne.jour,
    heure: ligne.heure,
    prix: ligne.prix,
    classe: ligne.classe,
    gareDepart: ligne.gare_depart,
    gareArrivee: ligne.gare_arrivee,
    duree: ligne.duree,
    capacite: ligne.capacite,
    placesRestantes: ligne.places_libres,
    placesOccupees: ligne.places_occupees,
    disponible: ligne.places_libres > 0,
  };
}

export type FiltresDeparts = {
  ville: string; // Texte de la ville de départ (vide : toutes)
  destination: string; // Texte de la ville d'arrivée (vide : toutes)
  agence?: string; // Nom exact de l'agence choisie dans l'onglet Agences
  seulementDisponibles: boolean; // Masquer les départs complets
};

export async function listerDeparts(page: number, filtres: FiltresDeparts): Promise<Depart[]> {
  // Une page de départs filtrés
  const debut = page * TAILLE_PAGE; // Page 0 : lignes 0 à 5 ; page 1 : lignes 6 à 11...
  let requete = supabase // Construction de la requête, pas encore envoyée
    .from("departs") // Table departs
    .select(COLONNES) // Toutes les colonnes et le logo de l'agence
    .eq("statut", "publie") // Les brouillons des agences ne sont pas proposés aux voyageurs
    .order("cree_le", { ascending: false }) // Les plus récents d'abord
    .order("id") // Ordre de secours, pour que deux départs créés au même instant gardent toujours le même ordre
    .range(debut, debut + TAILLE_PAGE - 1); // Seulement les lignes de cette page (bornes incluses)

  const ville = filtres.ville.trim();
  const destination = filtres.destination.trim();
  if (ville) requete = requete.ilike("ville", `%${ville}%`); // Ville qui contient le texte, sans tenir compte des majuscules
  if (destination) requete = requete.ilike("destination", `%${destination}%`); // Idem pour l'arrivée
  if (filtres.agence) requete = requete.eq("compagnie", filtres.agence); // Seulement les départs de cette agence
  if (filtres.seulementDisponibles) requete = requete.gt("places_libres", 0); // Départs qui ont encore des places

  const { data, error } = await requete; // Envoi de la requête et attente de la réponse
  if (error) throw error; // Erreur réseau ou refus : TanStack Query la transmet à l'écran
  return (data ?? []).map((ligne: LigneDepart) => versDepart(ligne)); // Lignes converties
}

// Les écrans 5. Détail, 6. Formulaire et 7. Paiement ont besoin d'un seul départ : on le demande par son identifiant.
// maybeSingle renvoie null au lieu d'une erreur si aucune ligne ne correspond.
export async function trouverDepart(id: string): Promise<Depart | null> {
  const { data, error } = await supabase.from("departs").select(COLONNES).eq("id", id).maybeSingle(); // Une ligne au plus
  if (error) throw error; // Erreur réseau ou refus
  return data ? versDepart(data as LigneDepart) : null; // null si aucun départ ne porte cet identifiant
}

export type NouvelleReservation = {
  departId: string;
  place: number;
  voyageur: Voyageur;
  operateur: Operateur;
};

// Écran 7. Paiement : crée la réservation. Seules les valeurs saisies sont envoyées ; le client, le montant et le statut
// sont fixés par la base (trigger avant_reservation), et la place est réservée en même temps.
export async function reserver(reservation: NouvelleReservation): Promise<void> {
  const { error } = await supabase.from("reservations").insert({
    depart_id: reservation.departId, // Départ réservé
    place: reservation.place, // Place choisie dans le Détail
    nom_voyageur: reservation.voyageur.nom.trim(), // Saisi dans le Formulaire
    telephone_voyageur: reservation.voyageur.telephone.replace(/\D/g, ""), // 9 chiffres, sans espaces
    bagages: reservation.voyageur.bagages, // Nombre de bagages
    operateur: reservation.operateur, // MTN MoMo ou Orange Money
  });
  if (error) throw error; // Place déjà prise, refus ou réseau
}
