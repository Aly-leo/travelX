import { Stack } from "expo-router";
import { useTheme } from "@/theme/useTheme";

// Un lien profond vers /billets/b1 place d'abord la liste des billets sous le détail : Retour y ramène
export const unstable_settings = { anchor: "index" };

// Layout de l'onglet Billets : une pile imbriquée dans l'onglet, pour que le détail garde la barre d'onglets (Billets actif)
export default function BilletsLayout() {
  const { palette } = useTheme();

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fondEcran } }} />;
}
