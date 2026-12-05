import { Image, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { degradeImage, texteSurImage } from "@/theme/tokens";

// Bandeau illustré de l'écran Inscription : photo, dégradé sombre et message de confiance.
export function BandeauInscription() {
  const { espacements, rayons } = useTheme();

  return (
    <View style={{ height: 128, borderRadius: rayons.moyen, overflow: "hidden" }}>
      <Image
        source={require("../../../../assets/images/maquette/banniere-inscription.jpg")}
        resizeMode="stretch"
        accessibilityLabel="Un bus sur une route au coucher du soleil"
        // Cadrage de la maquette : l'image dépasse du bandeau (152 % de haut, décalée de −26 %).
        style={{ position: "absolute", left: 0, width: "100%", height: "152.41%", top: "-26.2%" }}
      />
      <LinearGradient
        colors={degradeImage}
        locations={[0, 0.5, 1]}
        style={{ ...absoluteFill, padding: espacements.m, justifyContent: "flex-end" }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
          <Ionicons name="shield-checkmark" size={18} color={texteSurImage} />
          <Texte variante="legendeGras" style={{ color: texteSurImage }}>
            Trajets certifiés & paiement mobile sécurisé
          </Texte>
        </View>
      </LinearGradient>
    </View>
  );
}

const absoluteFill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;
