import { Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { tailleTactileMin } from "@/theme/tokens";

// Lien « Retour » : revient à l'écran précédent, ou à Bienvenue s'il n'y en a pas.
export function LienRetour() {
  const router = useRouter();
  const { palette, espacements } = useTheme();

  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      style={{
        alignSelf: "flex-start",
        minHeight: tailleTactileMin,
        flexDirection: "row",
        alignItems: "center",
        gap: espacements.xs,
      }}
    >
      <Ionicons name="chevron-back" size={20} color={palette.primaireFonce} />
      <Texte variante="libelle" couleur="primaireFonce">
        Retour
      </Texte>
    </Pressable>
  );
}
