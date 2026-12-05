import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { useTheme } from "@/theme/useTheme";
import type { Palette } from "@/theme/tokens";

type Props = {
  children: ReactNode;
  defilement?: boolean;
  fond?: keyof Palette;
  // Zones sûres à respecter (vide si un en-tête ou une barre d'onglets s'en charge déjà).
  bords?: Edge[];
};

// Conteneur d'écran : zones sûres, fond du thème, défilement optionnel.
export function Ecran({ children, defilement = false, fond = "fond", bords }: Props) {
  const { palette, espacements } = useTheme();
  const contenu = { padding: espacements.m, flexGrow: 1 };

  return (
    <SafeAreaView edges={bords} style={{ flex: 1, backgroundColor: palette[fond] }}>
      {defilement ? (
        <ScrollView contentContainerStyle={contenu} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[contenu, { flex: 1 }]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
