import type { ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { tailleTactileMin } from "@/theme/tokens";

type Props = {
  icone: keyof typeof Ionicons.glyphMap;
  libelle: string;
  detail?: string;
  // Élément de droite : une valeur, une pastille, un interrupteur ou un chevron.
  droite?: ReactNode;
  accent?: boolean;
  onPress?: () => void;
  separateur?: boolean;
};

// Ligne de réglage de l'écran Profil : tuile d'icône, libellé (et détail), puis élément de droite.
export function LigneProfil({ icone, libelle, detail, droite, accent = false, onPress, separateur = true }: Props) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={libelle}
      style={({ pressed }) => ({
        minHeight: tailleTactileMin + espacements.xs,
        flexDirection: "row",
        alignItems: "center",
        gap: espacements.m,
        paddingHorizontal: espacements.m,
        paddingVertical: espacements.s,
        borderBottomWidth: separateur ? 1 : 0,
        borderBottomColor: palette.bordure,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: rayons.petit,
          backgroundColor: accent ? palette.teinte : palette.surface,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={icone} size={20} color={accent ? palette.primaire : palette.texteSecondaire} />
      </View>
      <View style={{ flex: 1 }}>
        <Texte variante="corps">{libelle}</Texte>
        {detail ? (
          <Texte variante="legende" couleur="texteSecondaire">
            {detail}
          </Texte>
        ) : null}
      </View>
      {droite}
    </Pressable>
  );
}
