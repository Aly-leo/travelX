import { View } from "react-native";
import { Ecran } from "@/composants/Ecran";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { LienRetour } from "../composants/LienRetour";

// Écran 12. Mot de passe oublié : provisoire, la maquette de cet écran n'est pas encore codée.
export function EcranMotDePasseOublie() {
  const { espacements } = useTheme();

  return (
    <Ecran>
      <LienRetour />
      <View style={{ gap: espacements.s, paddingTop: espacements.s }}>
        <Texte variante="titre" accessibilityRole="header">
          Mot de passe oublié
        </Texte>
        <Texte variante="corps" couleur="texteSecondaire">
          Cet écran arrive bientôt.
        </Texte>
      </View>
    </Ecran>
  );
}
