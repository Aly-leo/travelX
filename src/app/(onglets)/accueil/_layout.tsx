import { Stack } from "expo-router";
import { useTheme } from "@/theme/useTheme";

// Un lien profond vers /accueil/d1 place d'abord l'Accueil sous le Détail : le bouton Retour y ramène
export const unstable_settings = { anchor: "index" };

// Layout de l'onglet Accueil : une pile imbriquée dans l'onglet, pour que le Détail garde la barre d'onglets
export default function AccueilLayout() {
  const { palette } = useTheme();

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fondEcran } }} />;
}
