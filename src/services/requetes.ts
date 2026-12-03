import { QueryClient } from "@tanstack/react-query"; // Le cache des données du serveur

// Le client de TanStack Query : il garde en mémoire les réponses du serveur, les partage entre les écrans
// et sait quand les redemander.
export const clientRequetes = new QueryClient({
  // Un seul client pour toute l'application
  defaultOptions: {
    // Réglages communs à toutes les requêtes
    queries: { retry: 1 }, // En cas d'échec, une seule nouvelle tentative avant d'afficher l'erreur (3 par défaut)
    mutations: { retry: 0 }, // Une écriture (réservation) n'est jamais renvoyée en double automatiquement
  },
});
