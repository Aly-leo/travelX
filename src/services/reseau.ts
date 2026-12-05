import { onlineManager } from "@tanstack/react-query"; // Gestionnaire de connexion de TanStack Query
import * as Network from "expo-network"; // État du réseau du téléphone
import { useSyncExternalStore } from "react"; // Abonnement d'un composant à une source extérieure à React

// Dès l'import de ce fichier, TanStack Query apprend l'état du réseau par expo-network (séance 6).
// Hors ligne, les lectures se mettent en pause au lieu d'échouer, puis repartent seules au retour du réseau.
onlineManager.setEventListener((setOnline) => {
  // TanStack Query fournit la fonction setOnline
  let initialise = false; // Vrai dès que l'écouteur a donné un premier état
  const abonnement = Network.addNetworkStateListener((etat) => {
    // Appelée à chaque changement de réseau
    initialise = true; // Un état réel est connu
    setOnline(Boolean(etat.isConnected)); // Connecté ou non
  });
  Network.getNetworkStateAsync() // État au démarrage, sans attendre un changement
    .then((etat) => {
      if (!initialise) setOnline(Boolean(etat.isConnected)); // Seulement si l'écouteur n'a encore rien dit
    })
    .catch(() => {
      // Peut échouer sur certaines plateformes : on garde l'état par défaut (en ligne), l'écouteur corrigera au premier changement
    });
  return abonnement.remove; // Fonction appelée par TanStack Query pour arrêter l'écoute
});

// Hook partagé : vrai si le téléphone est connecté. Tous les écrans lisent la même source que TanStack Query.
export function useEnLigne(): boolean {
  // Le composant se redessine à chaque changement de réseau
  return useSyncExternalStore(
    (prevenir) => onlineManager.subscribe(() => prevenir()), // S'abonner : React est prévenu à chaque changement
    () => onlineManager.isOnline(), // Lire la valeur actuelle
  );
}
