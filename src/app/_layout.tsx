import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { policesRoboto } from "@/theme/polices";
import { useTheme } from "@/theme/useTheme";

// Garde l'écran de démarrage tant que les polices ne sont pas chargées.
SplashScreen.preventAutoHideAsync();

// Layout racine : la pile principale, qui contient les groupes (auth) et (onglets).
export default function LayoutRacine() {
  const [policesChargees, erreurPolices] = useFonts(policesRoboto);
  const { palette } = useTheme();

  const pret = policesChargees || erreurPolices !== null;

  useEffect(() => {
    if (pret) SplashScreen.hideAsync();
  }, [pret]);

  if (!pret) return null;

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fond } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onglets)" />
        <Stack.Screen name="confirmation/[id]" /> {/* Confirmation, fin du parcours d'achat */}
        <Stack.Screen name="paiement/[id]" /> {/* Paiement du parcours, par-dessus les onglets */}
        <Stack.Screen name="reservation/[id]" /> {/* Formulaire du parcours, par-dessus les onglets */}
      </Stack>
    </>
  );
}
