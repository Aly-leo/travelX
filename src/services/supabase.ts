import { createClient } from "@supabase/supabase-js"; // Bibliothèque officielle de Supabase
import { AppState } from "react-native"; // Indique si l'application est au premier plan
import { stockageSecurise } from "./stockageSecurise"; // La session est gardée chiffrée dans SecureStore

const url = process.env.EXPO_PUBLIC_SUPABASE_URL; // Adresse du projet, lue dans le fichier .env.local
const clePublique = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY; // Clé publique (publishable), lue dans le fichier .env.local

if (!url || !clePublique) {
  // Fichier .env.local absent, mal nommé ou mal rempli
  throw new Error(
    "Variables EXPO_PUBLIC_SUPABASE_URL et EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY manquantes : vérifiez .env.local puis relancez npx expo start --clear.",
  ); // Message clair au lieu d'une erreur obscure plus loin
}

// Le client unique de l'application : tous les dépôts passent par lui
export const supabase = createClient(url, clePublique, {
  auth: {
    storage: stockageSecurise, // La session (jetons d'accès et de rafraîchissement) est enregistrée dans SecureStore
    autoRefreshToken: true, // Le jeton d'accès, valable une heure, est renouvelé automatiquement
    persistSession: true, // La session survit à la fermeture de l'application
    detectSessionInUrl: false, // Utile seulement dans un navigateur : désactivé sur mobile
  },
});

// Le renouvellement automatique ne tourne que lorsque l'application est au premier plan (recommandation de Supabase)
AppState.addEventListener("change", (etat) => {
  // Appelée à chaque passage au premier plan ou en arrière-plan
  if (etat === "active")
    supabase.auth.startAutoRefresh(); // Application visible : on reprend le renouvellement
  else supabase.auth.stopAutoRefresh(); // Application en arrière-plan : on l'arrête
});
