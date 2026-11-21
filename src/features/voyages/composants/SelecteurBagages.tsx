import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

type Props = {
  valeur: number;
  min: number;
  max: number;
  surChangement: (valeur: number) => void;
};

// Sélecteur [ - ] 1 bagage [ + ] de l'écran 6 : deux boutons de 40 dp dans un cadre de 48 dp.
export function SelecteurBagages({ valeur, min, max, surChangement }: Props) {
  const { palette, espacements, rayons } = useTheme();

  const bouton = (libelle: string, icone: "remove" | "add", cible: number, desactive: boolean, plein: boolean) => (
    <Pressable
      onPress={() => surChangement(cible)}
      disabled={desactive}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityState={{ disabled: desactive }}
      style={{
        width: 40,
        height: 40,
        borderRadius: rayons.petit,
        backgroundColor: plein ? palette.primaire : palette.fond,
        alignItems: "center",
        justifyContent: "center",
        opacity: desactive ? 0.4 : 1,
      }}
    >
      <Ionicons name={icone} size={18} color={plein ? palette.surPrimaire : palette.texte} />
    </Pressable>
  );

  const texte = valeur === 0 ? "Aucun bagage" : valeur === 1 ? "1 bagage (inclus)" : `${valeur} bagages`;

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityValue={{ min, max, now: valeur, text: texte }}
      style={{
        height: 48,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: espacements.xs,
        borderRadius: rayons.moyen,
        backgroundColor: palette.fondCarte,
      }}
    >
      {bouton("Diminuer le nombre de bagages", "remove", valeur - 1, valeur <= min, false)}
      <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
        <Ionicons name="briefcase-outline" size={16} color={palette.texte} />
        <Texte variante="libelle">{texte}</Texte>
      </View>
      {bouton("Augmenter le nombre de bagages", "add", valeur + 1, valeur >= max, true)}
    </View>
  );
}
