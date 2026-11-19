import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Ecran } from "@/composants/Ecran";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

type Props = {
  titre: string;
};

// Écran provisoire des onglets dont la maquette n'est pas encore codée.
function EcranAVenir({ titre }: Props) {
  const { palette, espacements } = useTheme();

  return (
    <Ecran fond="fondEcran" bords={[]}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: espacements.s }}>
        <Ionicons name="construct-outline" size={40} color={palette.texteSecondaire} />
        <Texte variante="sousTitre">{titre}</Texte>
        <Texte variante="corps" couleur="texteSecondaire">
          Cet écran arrive bientôt.
        </Texte>
      </View>
    </Ecran>
  );
}

export function EcranBillets() {
  return <EcranAVenir titre="Billets" />;
}

export function EcranAgences() {
  return <EcranAVenir titre="Agences" />;
}

export function EcranProfil() {
  return <EcranAVenir titre="Profil" />;
}
