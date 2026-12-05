import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/useTheme";
import { tailleTactileMin } from "@/theme/tokens";
import { Texte } from "./Texte";

export type TypeBouton = "primaire" | "secondaire" | "tertiaire" | "danger";

type Props = {
  titre: string;
  onPress: () => void;
  type?: TypeBouton;
  desactive?: boolean;
  // « petite » : bouton compact de 36 dp (zone tactile agrandie à 48 dp avec hitSlop), pour les cartes.
  taille?: "normale" | "petite";
  icone?: keyof typeof Ionicons.glyphMap;
  // Place l'icône après le titre (ex. flèche de « Se connecter »).
  iconeApres?: boolean;
  style?: StyleProp<ViewStyle>;
};

// Bouton : 4 types × états repos / appuyé (opacité) / désactivé. Hauteur minimale 48 dp.
export function Bouton({
  titre,
  onPress,
  type = "primaire",
  desactive = false,
  taille = "normale",
  icone,
  iconeApres = false,
  style,
}: Props) {
  const { palette, espacements, rayons } = useTheme();
  const petite = taille === "petite";

  const fond = type === "primaire" ? palette.primaire : type === "danger" ? palette.erreur : "transparent";
  const couleurTexte = type === "primaire" || type === "danger" ? "surPrimaire" : "primaire";
  const contour = type === "secondaire" ? palette.primaire : "transparent";

  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      hitSlop={petite ? 6 : 0}
      accessibilityRole="button"
      accessibilityLabel={titre}
      accessibilityState={{ disabled: desactive }}
      style={({ pressed }) => [
        {
          minHeight: petite ? 36 : tailleTactileMin,
          paddingHorizontal: espacements.m,
          borderRadius: rayons.moyen,
          borderWidth: 1.5,
          borderColor: contour,
          backgroundColor: fond,
          alignItems: "center",
          justifyContent: "center",
          opacity: desactive ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
        {icone && !iconeApres ? <Ionicons name={icone} size={18} color={palette[couleurTexte]} /> : null}
        <Texte variante={petite ? "legendeGras" : "libelle"} couleur={couleurTexte}>
          {titre}
        </Texte>
        {icone && iconeApres ? <Ionicons name={icone} size={16} color={palette[couleurTexte]} /> : null}
      </View>
    </Pressable>
  );
}
