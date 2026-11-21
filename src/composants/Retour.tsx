import { Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/useTheme";
import { tailleTactileMin, type VarianteTexte } from "@/theme/tokens";
import { Texte } from "./Texte";

type Props = {
  libelle?: string;
  variante?: VarianteTexte;
  couleur?: "primaire" | "primaireFonce" | "texteSecondaire";
};

// Lien « Retour » des écrans empilés : revient à l'écran précédent de la pile, ou à Bienvenue s'il n'y en a pas
// (par exemple après un lien profond).
export function Retour({ libelle = "Retour", variante = "libelle", couleur = "primaireFonce" }: Props) {
  const router = useRouter();
  const { palette, espacements } = useTheme();

  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      accessibilityRole="button"
      accessibilityLabel={libelle}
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
        {libelle}
      </Texte>
    </Pressable>
  );
}
