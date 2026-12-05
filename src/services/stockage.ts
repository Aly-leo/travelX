import Storage from "expo-sqlite/kv-store"; // Stockage clé-valeur d'expo-sqlite, inclus dans Expo Go (séance 6)

// Le seul fichier de l'application qui sait quelle bibliothèque garde les données locales non secrètes.
// Le reste du code n'utilise que ces trois fonctions : pour passer à MMKV, seul ce fichier change.
// Les jetons de session, eux, restent dans SecureStore (services/stockageSecurise.ts) : ce stockage n'est pas chiffré.

export async function lire(cle: string): Promise<string | null> {
  // Valeur enregistrée sous cette clé, ou null
  return Storage.getItem(cle); // Lecture asynchrone dans la base SQLite du stockage
}

export async function ecrire(cle: string, valeur: string): Promise<void> {
  // Enregistre ou remplace une valeur texte
  await Storage.setItem(cle, valeur); // Écriture asynchrone
}

export async function supprimer(cle: string): Promise<void> {
  // Efface la valeur, si elle existe
  await Storage.removeItem(cle); // Suppression asynchrone
}
