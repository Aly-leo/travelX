import { Pressable, View } from "react-native";
import { tailleTactileMin } from "@/theme/tokens";
import { Texte } from "./Texte";

type Props = {
  titre: string;
  onPress: () => void;
  // Texte non cliquable affiché avant le lien (ex. « Déjà un compte ? »).
  introduction?: string;
  souligne?: boolean;
};

// Lien texte (couleur primaire), zone tactile d'au moins 48 dp.
export function Lien({ titre, onPress, introduction, souligne = false }: Props) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 }}>
      {introduction ? <Texte variante="corps">{introduction}</Texte> : null}
      <Pressable
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={titre}
        style={({ pressed }) => ({
          minHeight: tailleTactileMin,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Texte variante="libelle" couleur="primaire" style={souligne ? { textDecorationLine: "underline" } : undefined}>
          {titre}
        </Texte>
      </Pressable>
    </View>
  );
}
