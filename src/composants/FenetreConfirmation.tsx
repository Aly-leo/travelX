import { Ionicons } from "@expo/vector-icons";
import { Modal, View } from "react-native";
import { rayons, espacements, voileFenetre } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";
import { Bouton } from "./Bouton";
import { Texte } from "./Texte";

type Props = {
  visible: boolean;
  titre: string;
  message: string;
  libelleBouton: string;
  // Appelée par le bouton, et aussi par le retour du téléphone (Android) : la fenêtre ne se ferme pas toute seule.
  onFermer: () => void;
};

// Pop-up de confirmation : une icône de succès, un titre, un message et un seul bouton.
export function FenetreConfirmation({ visible, titre, message, libelleBouton, onFermer }: Props) {
  const { palette } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onFermer} statusBarTranslucent>
      <View
        style={{ flex: 1, backgroundColor: voileFenetre, alignItems: "center", justifyContent: "center", padding: espacements.l }}
      >
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={{
            width: "100%",
            maxWidth: 360,
            alignItems: "center",
            gap: espacements.m,
            padding: espacements.l,
            borderRadius: rayons.moyen,
            backgroundColor: palette.fond,
            borderWidth: 1,
            borderColor: palette.bordure,
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: rayons.pilule,
              backgroundColor: palette.teinte,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="checkmark-circle" size={48} color={palette.primaire} />
          </View>
          <View style={{ gap: espacements.xs, alignItems: "center" }}>
            <Texte variante="titre" style={{ textAlign: "center" }}>
              {titre}
            </Texte>
            <Texte couleur="texteSecondaire" style={{ textAlign: "center" }}>
              {message}
            </Texte>
          </View>
          <Bouton titre={libelleBouton} onPress={onFermer} style={{ alignSelf: "stretch" }} />
        </View>
      </View>
    </Modal>
  );
}
