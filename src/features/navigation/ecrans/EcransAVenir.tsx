import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

// Écran provisoire du Profil, remplacé à l'étape suivante.
export function EcranProfil() {
  const { palette, espacements } = useTheme();

  return (
    <EcranOnglet sousTitre="Profil">
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: espacements.s }}>
        <Ionicons name="construct-outline" size={40} color={palette.texteSecondaire} />
        <Texte variante="sousTitre">Profil</Texte>
        <Texte couleur="texteSecondaire">Cet écran arrive bientôt.</Texte>
      </View>
    </EcranOnglet>
  );
}
