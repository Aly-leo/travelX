import * as SecureStore from "expo-secure-store"; // Stockage chiffré du téléphone (Keychain sur iPhone, Keystore sur Android)
import { Platform } from "react-native"; // Pour reconnaître l'aperçu dans un navigateur

// SecureStore peut refuser une valeur trop longue (environ 2048 octets sur certains iPhone).
// La session de Supabase dépasse souvent cette taille : on la découpe donc en morceaux de 1800 caractères au plus.
const TAILLE_MORCEAU = 1800; // Marge de sécurité sous la limite

const cleNombre = (cle: string) => `${cle}.nombre`; // Clé qui mémorise le nombre de morceaux
const cleMorceau = (cle: string, i: number) => `${cle}.${i}`; // Clé d'un morceau : sb-xxxx-auth-token.0, .1, .2...

// Aperçu dans un navigateur (développement seulement) : SecureStore n'existe pas sur le web, on se rabat sur localStorage
// (absent aussi pendant le rendu côté serveur : il ne retient alors rien). Sur téléphone, ce repli n'est jamais utilisé.
const stockageWeb = {
  async getItem(cle: string): Promise<string | null> {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(cle);
  },
  async setItem(cle: string, valeur: string): Promise<void> {
    if (typeof localStorage !== "undefined") localStorage.setItem(cle, valeur);
  },
  async removeItem(cle: string): Promise<void> {
    if (typeof localStorage !== "undefined") localStorage.removeItem(cle);
  },
};

// Adaptateur de stockage : Supabase appelle ces trois fonctions pour lire, écrire et effacer la session
const stockageNatif = {
  // Même forme que localStorage, en version asynchrone
  async getItem(cle: string): Promise<string | null> {
    // Relit la valeur complète, ou null si rien n'est enregistré
    const nombre = await SecureStore.getItemAsync(cleNombre(cle)); // Combien de morceaux ont été écrits
    if (nombre === null) return null; // Aucune session enregistrée
    const morceaux: string[] = []; // Les morceaux, dans l'ordre
    for (let i = 0; i < Number(nombre); i++) {
      const morceau = await SecureStore.getItemAsync(cleMorceau(cle, i)); // Lecture du morceau numéro i
      if (morceau === null) return null; // Morceau manquant : la valeur est inutilisable
      morceaux.push(morceau); // Ajout à la suite
    }
    return morceaux.join(""); // Les morceaux recollés redonnent la valeur d'origine
  },

  async setItem(cle: string, valeur: string): Promise<void> {
    // Enregistre une valeur, en la découpant si besoin
    await stockageNatif.removeItem(cle); // Efface d'abord l'ancienne valeur et tous ses morceaux
    const nombre = Math.ceil(valeur.length / TAILLE_MORCEAU); // Nombre de morceaux nécessaires
    for (let i = 0; i < nombre; i++) {
      const morceau = valeur.slice(i * TAILLE_MORCEAU, (i + 1) * TAILLE_MORCEAU); // Tranche de 1800 caractères au plus
      await SecureStore.setItemAsync(cleMorceau(cle, i), morceau); // Écriture chiffrée du morceau
    }
    await SecureStore.setItemAsync(cleNombre(cle), String(nombre)); // Le nombre est écrit en dernier : la valeur n'existe qu'une fois complète
  },

  async removeItem(cle: string): Promise<void> {
    // Efface la valeur et tous ses morceaux
    const nombre = await SecureStore.getItemAsync(cleNombre(cle)); // Combien de morceaux à effacer
    if (nombre === null) return; // Rien à effacer
    await SecureStore.deleteItemAsync(cleNombre(cle)); // D'abord le nombre : la valeur cesse d'exister tout de suite
    for (let i = 0; i < Number(nombre); i++) await SecureStore.deleteItemAsync(cleMorceau(cle, i)); // Puis chaque morceau
  },
};

// Adaptateur utilisé par le client Supabase : SecureStore sur téléphone, localStorage dans un navigateur
export const stockageSecurise = Platform.OS === "web" ? stockageWeb : stockageNatif;
