import { onlineManager } from "@tanstack/react-query"; // État du réseau, tenu à jour par services/reseau.ts
import { ImageManipulator, SaveFormat } from "expo-image-manipulator"; // Réduction de la photo avant l'envoi
import * as ImagePicker from "expo-image-picker"; // Choix d'une image dans la galerie du téléphone
import { supabase } from "./supabase"; // Client Supabase

// Les photos de TravelX sont rangées dans Supabase Storage (voir supabase/seance6.sql) :
// avatars et logos sont des dossiers publics, documents-agence est un dossier privé.
export type DossierPhoto = "avatars" | "logos" | "documents-agence";

const LARGEUR_MAX = 640; // Largeur maximale envoyée : une photo légère (moins de 200 Ko) pour économiser les données mobiles
const QUALITE = 0.7; // Compression JPEG

export type ImageChoisie = { uri: string; largeur: number; hauteur: number }; // Image prête à être envoyée

// Transforme le nom de fichier enregistré dans la base en adresse Web de la photo, ou undefined s'il n'y a pas de photo.
// Réservé aux dossiers publics : l'adresse d'un document privé ne s'afficherait pas.
export function urlPhoto(dossier: "avatars" | "logos", nomFichier: string | null | undefined): string | undefined {
  if (!nomFichier) return undefined; // Pas de photo : l'écran garde son repli (initiales, icône ou image de l'application)
  return supabase.storage.from(dossier).getPublicUrl(nomFichier).data.publicUrl; // https://xxxx.supabase.co/storage/v1/object/public/avatars/...
}

// Ouvre la galerie, laisse choisir une image puis la réduit (640 px de large, JPEG). Renvoie null si l'utilisateur annule.
// carre : recadrage carré proposé (photo de profil, logo).
export async function choisirImage(carre: boolean): Promise<ImageChoisie | null> {
  const choix = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"], // Les images seulement, pas les vidéos
    allowsEditing: carre, // Recadrage proposé pour une photo carrée
    aspect: carre ? [1, 1] : undefined,
    quality: 1, // La compression est faite ensuite, une seule fois
  });
  const asset = choix.canceled ? undefined : choix.assets[0];
  if (!asset) return null; // L'utilisateur a fermé la galerie sans choisir
  const contexte = ImageManipulator.manipulate(asset.uri);
  if (asset.width > LARGEUR_MAX) contexte.resize({ width: LARGEUR_MAX }); // Jamais d'agrandissement
  const image = await contexte.renderAsync();
  const resultat = await image.saveAsync({ format: SaveFormat.JPEG, compress: QUALITE });
  return { uri: resultat.uri, largeur: resultat.width, hauteur: resultat.height };
}

// Envoie l'image dans le dossier de l'utilisateur (<identifiant>/<nom>-<date>.jpg) et renvoie le chemin à enregistrer
// dans la base. Un nouveau nom à chaque envoi : pas de photo périmée dans le cache d'expo-image.
export async function envoyerPhoto(
  dossier: DossierPhoto,
  utilisateurId: string,
  image: ImageChoisie,
  nom = "photo",
): Promise<{ chemin: string; tailleOctets: number }> {
  if (!onlineManager.isOnline()) throw new Error("hors_ligne"); // Un envoi de fichier ne se met pas en file d'attente
  const chemin = `${utilisateurId}/${nom}-${Date.now()}.jpg`;
  const octets = await (await fetch(image.uri)).arrayBuffer(); // Lecture du fichier local
  const { error } = await supabase.storage.from(dossier).upload(chemin, octets, { contentType: "image/jpeg" });
  if (error) throw error;
  return { chemin, tailleOctets: octets.byteLength };
}

// Supprime une ancienne photo une fois la nouvelle enregistrée ; un échec n'est pas grave (le fichier reste simplement)
export async function supprimerPhoto(dossier: DossierPhoto, chemin: string | null | undefined): Promise<void> {
  if (!chemin) return;
  await supabase.storage
    .from(dossier)
    .remove([chemin])
    .catch(() => undefined);
}
