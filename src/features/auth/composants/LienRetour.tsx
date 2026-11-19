import { Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { tailleTactileMin, type VarianteTexte } from "@/theme/tokens";

// Lien « Retour » : revient à l'écran précédent, ou à Bienvenue s'il n'y en a pas.
type Props = {
  variante?: VarianteTexte;
  couleur?: "primaire" | "primaireFonce";
};

export function LienRetour({ variante = "libelle", couleur = "primaireFonce" }: Props) {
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
      <Ionicons name="chevron-back" size={20} color={palette[couleur]} />
      <Texte variante={variante} couleur={couleur}>
        Retour
      </Texte>
    </Pressable>
  );
}
