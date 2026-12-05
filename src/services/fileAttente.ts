import { onlineManager } from "@tanstack/react-query"; // État du réseau, tenu à jour par services/reseau.ts
import * as SQLite from "expo-sqlite"; // Base de données SQLite du téléphone
import { create } from "zustand"; // Petit magasin d'état partagé
import { estErreurReseau } from "@/utils/messageErreur"; // Reconnaît une erreur due à l'absence de réseau
import { clientRequetes } from "./requetes"; // Cache de TanStack Query, à rafraîchir après l'envoi
import { useSession } from "./session"; // Utilisateur connecté
import { supabase } from "./supabase"; // Client Supabase

// La file d'attente des actions faites hors ligne : chaque action est une ligne à insérer plus tard dans une table de Supabase
// (aujourd'hui, un départ créé par une agence). Elle est gardée dans une table SQLite du téléphone : elle survit à la
// fermeture de l'application. Seul ce fichier ouvre cette base.
type Action = { id: number; table_cible: string; ligne: string; utilisateur_id: string }; // Une ligne de la table actions

let base: Promise<SQLite.SQLiteDatabase> | null = null; // La base n'est ouverte qu'une fois, au premier usage

function ouvrir(): Promise<SQLite.SQLiteDatabase> {
  // Renvoie toujours la même base
  if (!base) {
    base = (async () => {
      const db = await SQLite.openDatabaseAsync("file-attente.db"); // Fichier de base de données de l'application
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS actions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          table_cible TEXT NOT NULL,
          ligne TEXT NOT NULL,
          utilisateur_id TEXT NOT NULL,
          cree_le TEXT NOT NULL
        );
      `); // Mode WAL recommandé par Expo ; une colonne par information de l'action
      return db;
    })();
  }
  return base; // La même promesse pour tous les appels suivants
}

// Magasin Zustand : les écrans affichent le nombre d'actions en attente d'envoi
export const useFileAttente = create<{ enAttente: number }>()(() => ({ enAttente: 0 })); // Aucune au départ

// Après l'envoi d'une table, les listes qui l'affichent sont rechargées (les clés du cache ne portent pas toutes son nom)
const CLES_A_RECHARGER: Record<string, string[][]> = {
  departs: [["agence", "departs"], ["departs"]], // La liste de l'agence et l'Accueil des voyageurs
};

async function actualiserCompteur(): Promise<void> {
  // Recompte les actions de l'utilisateur connecté
  const id = useSession.getState().utilisateur?.id; // Utilisateur connecté, lu hors d'un composant
  if (!id) {
    useFileAttente.setState({ enAttente: 0 }); // Personne n'est connecté : rien à afficher
    return;
  }
  const db = await ouvrir();
  const resultat = await db.getFirstAsync<{ nombre: number }>(
    "SELECT COUNT(*) AS nombre FROM actions WHERE utilisateur_id = ?",
    id,
  ); // Paramètre lié : pas d'injection SQL
  useFileAttente.setState({ enAttente: resultat?.nombre ?? 0 }); // Les écrans abonnés se redessinent
}

// Ajoute une action à la file : la ligne sera insérée dans la table dès que le réseau reviendra
export async function mettreEnAttente(table: string, ligne: Record<string, unknown>, utilisateurId: string): Promise<void> {
  const db = await ouvrir();
  await db.runAsync(
    "INSERT INTO actions (table_cible, ligne, utilisateur_id, cree_le) VALUES (?, ?, ?, ?)",
    table, // Table de Supabase visée, par exemple departs
    JSON.stringify(ligne), // La ligne, transformée en texte JSON
    utilisateurId, // Propriétaire de l'action
    new Date().toISOString(), // Date de l'action
  );
  await actualiserCompteur(); // Le bandeau affiche aussitôt la nouvelle action
}

let enCours = false; // Empêche deux synchronisations en même temps

// Envoie les actions en attente de l'utilisateur connecté, dans l'ordre où elles ont été faites
export async function synchroniser(): Promise<void> {
  // Ne lance jamais d'erreur : une action non envoyée reste dans la file
  const id = useSession.getState().utilisateur?.id; // Seules les actions de l'utilisateur connecté sont envoyées
  if (enCours || !id || !onlineManager.isOnline()) return; // Déjà en cours, personne de connecté, ou hors ligne
  enCours = true;
  try {
    const db = await ouvrir();
    const actions = await db.getAllAsync<Action>(
      "SELECT id, table_cible, ligne, utilisateur_id FROM actions WHERE utilisateur_id = ? ORDER BY id",
      id,
    ); // Plus anciennes d'abord
    const tables = new Set<string>(); // Tables modifiées, pour rafraîchir leurs listes
    for (const action of actions) {
      const { error } = await supabase.from(action.table_cible).insert(JSON.parse(action.ligne));
      if (error && estErreurReseau(error)) break; // Le réseau est encore coupé : on s'arrête, on réessaiera plus tard
      // Autres cas : réussite, ligne déjà enregistrée (code 23505, la base refuse le doublon) ou refus définitif (RLS,
      // agence non vérifiée). Une ligne refusée ne passerait jamais : on la retire aussi.
      await db.runAsync("DELETE FROM actions WHERE id = ?", action.id); // Action traitée : on la retire de la file
      tables.add(action.table_cible);
    }
    for (const table of tables) {
      for (const cle of CLES_A_RECHARGER[table] ?? [[table]]) await clientRequetes.invalidateQueries({ queryKey: cle });
    }
  } catch {
    // Base indisponible ou erreur imprévue : les actions restent dans la file
  } finally {
    enCours = false;
    await actualiserCompteur().catch(() => undefined); // Compteur à jour, sans lancer d'erreur
  }
}

// Démarre la synchronisation automatique : au lancement, au retour du réseau et à chaque connexion
export function demarrerSynchronisation(): () => void {
  // Renvoie la fonction qui arrête tout
  const arretReseau = onlineManager.subscribe((enLigne) => {
    if (enLigne) void synchroniser(); // Retour du réseau : on envoie la file
  });
  const arretSession = useSession.subscribe((etat, avant) => {
    if (etat.utilisateur?.id !== avant.utilisateur?.id) {
      // Connexion, déconnexion ou changement d'utilisateur : compteur du nouvel utilisateur, puis envoi de ses actions
      actualiserCompteur().catch(() => undefined);
      void synchroniser();
    }
  });
  actualiserCompteur().catch(() => undefined); // Compteur au lancement
  void synchroniser(); // Envoi au lancement
  return () => {
    arretReseau();
    arretSession();
  };
}
