import { Stack } from "expo-router";
import { useTheme } from "@/theme/useTheme";

// Layout du groupe (auth) : une pile qui contient Bienvenue, Connexion, Inscription et Mot de passe oublié.
export default function AuthLayout() {
  const { palette } = useTheme();

  // Pas d'en-tête : chaque écran a son propre titre. Les écrans de ce groupe s'empilent ici.
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fond } }} />;
}
