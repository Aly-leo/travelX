import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister"; // Enregistre le cache dans un stockage asynchrone
import { focusManager, QueryClient } from "@tanstack/react-query"; // Le cache des données du serveur, et le suivi du premier plan
import { AppState } from "react-native"; // Indique si l'application est au premier plan
import "./reseau"; // Branche TanStack Query sur l'état du réseau (le fichier agit dès son import)
import { ecrire, lire, supprimer } from "./stockage"; // Le stockage clé-valeur isolé dans un seul fichier

export const UNE_JOURNEE = 1000 * 60 * 60 * 24; // 24 heures, en millisecondes

// Le client de TanStack Query : il garde en mémoire les réponses du serveur, les partage entre les écrans
// et sait quand les redemander.
export const clientRequetes = new QueryClient({
  // Un seul client pour toute l'application
  defaultOptions: {
    // Réglages communs à toutes les requêtes
    queries: {
      retry: 1, // En cas d'échec, une seule nouvelle tentative avant d'afficher l'erreur (3 par défaut)
      gcTime: UNE_JOURNEE, // Données gardées 24 h en mémoire : au moins aussi longtemps que le cache enregistré (maxAge)
    },
    mutations: {
      retry: 0, // Une écriture (réservation, départ) n'est jamais renvoyée en double automatiquement
      networkMode: "always", // Hors ligne, l'écriture part quand même et échoue tout de suite : l'écran l'explique ou la met en file d'attente
    },
  },
});

// Le persisteur : il enregistre tout le cache sur le téléphone, et le relit au lancement suivant
export const persisteur = createAsyncStoragePersister({
  storage: { getItem: lire, setItem: ecrire, removeItem: supprimer }, // Les trois fonctions de stockage.ts, sous les noms attendus
  key: "travelx-cache", // Clé sous laquelle le cache est enregistré
});

// Au retour au premier plan, TanStack Query recharge les données périmées affichées
AppState.addEventListener("change", (etat) => focusManager.setFocused(etat === "active")); // Premier plan : active
