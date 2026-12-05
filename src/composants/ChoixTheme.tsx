import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

export type ModeTheme = "clair" | "sombre" | "systeme";

const modes: { code: ModeTheme; libelle: string; icone: keyof typeof Ionicons.glyphMap }[] = [
  { code: "clair", libelle: "Clair", icone: "sunny-outline" },
  { code: "sombre", libelle: "Sombre", icone: "moon-outline" },
  { code: "systeme", libelle: "Système", icone: "phone-portrait-outline" },
];

type Props = {
  choisi: ModeTheme;
  surChoix: (mode: ModeTheme) => void;
};

// Sélecteur à trois choix de la ligne « Thème d'affichage » : Clair, Sombre ou Système.
export function ChoixTheme({ choisi, surChoix }: Props) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <View style={{ flexDirection: "row", padding: espacements.xs, borderRadius: rayons.moyen, backgroundColor: palette.surface }}>
      {modes.map((mode) => {
        const actif = mode.code === choisi;
        return (
          <Pressable
            key={mode.code}
            onPress={() => surChoix(mode.code)}
            accessibilityRole="radio"
            accessibilityState={{ checked: actif }}
            accessibilityLabel={`Thème ${mode.libelle}`}
            style={{
              flex: 1,
              minHeight: 40,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: espacements.xs,
              borderRadius: rayons.petit,
              backgroundColor: actif ? palette.fond : "transparent",
            }}
          >
            <Ionicons name={mode.icone} size={14} color={actif ? palette.primaire : palette.texteSecondaire} />
            <Texte variante="legendeGras" couleur={actif ? "primaire" : "texteSecondaire"}>
              {mode.libelle}
            </Texte>
          </Pressable>
        );
      })}
    </View>
  );
}
