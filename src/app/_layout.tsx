import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query"; // Rend le cache de TanStack Query accessible à tous les écrans
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { clientRequetes } from "@/services/requetes"; // Le cache des données du serveur
import { suivreSession, useSession } from "@/services/session"; // Session partagée et abonnement à ses changements
import { policesRoboto } from "@/theme/polices";
import { useTheme } from "@/theme/useTheme";

// Garde l'écran de démarrage tant que les polices et la session ne sont pas prêtes.
SplashScreen.preventAutoHideAsync();

// Layout racine : la pile principale. Depuis la séance 5, elle est protégée : sans session, seul le groupe (auth)
// existe ; avec une session, seuls les écrans connectés existent (onglets, parcours d'achat).
export default function LayoutRacine() {
  const { palette } = useTheme();
  const [policesChargees, erreurPolices] = useFonts(policesRoboto);
  const session = useSession((etat) => etat.session); // Session ouverte, ou null
  const sessionPrete = useSession((etat) => etat.pret); // Vrai quand la session enregistrée a été relue

  const policesPretes = policesChargees || erreurPolices !== null; // Polices chargées, ou échec : on continue avec la police du système

  useEffect(() => suivreSession(), []); // Abonnement aux changements de session au montage ; la fonction renvoyée l'arrête au démontage

  useEffect(() => {
    if (policesPretes && sessionPrete) SplashScreen.hideAsync(); // Tout est prêt : on retire l'écran de démarrage
  }, [policesPretes, sessionPrete]);

  if (!policesPretes || !sessionPrete) return null; // Rien à afficher tant que le chargement n'est pas terminé

  return (
    // Le Provider entoure toute l'application : chaque écran peut utiliser useQuery et useMutation
    <QueryClientProvider client={clientRequetes}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fond } }}>
        <Stack.Protected guard={!session}>
          {/* Accessible seulement sans session : après la connexion, Retour ne ramène pas ici */}
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!session}>
          {/* Accessible seulement avec une session, y compris par un lien profond */}
          <Stack.Screen name="(onglets)" />
          <Stack.Screen name="confirmation/[id]" />
          <Stack.Screen name="paiement/[id]" />
          <Stack.Screen name="reservation/[id]" />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  );
}
