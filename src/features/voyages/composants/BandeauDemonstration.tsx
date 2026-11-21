import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Texte } from "@/composants/Texte";
import { couleursFixes } from "@/theme/couleursFixes"; // Couleurs identiques dans les deux modes
import { espacements, rayons } from "@/theme/tokens";

// Bandeau « Mode démonstration » de l'écran 7. Paiement : il doit rester bien visible tant que le paiement est simulé
// (cahier des charges). Couleurs fixes : il garde le même aspect en mode sombre.
export function BandeauDemonstration() {
  return (
    <View
      accessibilityRole="alert"
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: espacements.s,
        padding: espacements.s,
        borderRadius: rayons.moyen,
        backgroundColor: couleursFixes.bandeauFond,
      }}
    >
      <Ionicons name="warning" size={20} color={couleursFixes.bandeauTexte} />
      <View style={{ flex: 1 }}>
        <Texte variante="legendeGras" style={{ color: couleursFixes.bandeauTexte }}>
          Mode démonstration
        </Texte>
        <Texte variante="legende" style={{ color: couleursFixes.bandeauTexte }}>
          Aucun débit réel ne sera effectué
        </Texte>
      </View>
      <Ionicons name="information-circle-outline" size={18} color={couleursFixes.bandeauTexte} />
    </View>
  );
}
