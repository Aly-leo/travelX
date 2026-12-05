import { Image, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/useTheme";
import { Texte } from "./Texte";

type Props = {
  sousTitre: string;
};

// En-tête des écrans à onglets : logo, nom de l'application, nom de l'écran et avatar.
export function EnTete({ sousTitre }: Props) {
  const { palette, espacements } = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={{ paddingTop: top, backgroundColor: palette.fondEcran, borderBottomWidth: 1, borderBottomColor: palette.bordure }}
    >
      <View
        style={{
          height: 56,
          paddingHorizontal: espacements.m,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
          <Image
            source={require("../../assets/images/maquette/logo-travelx.png")}
            accessibilityLabel="Logo TravelX"
            style={{ width: 32, height: 32, borderRadius: 8 }}
          />
          <View>
            <Texte variante="libelle" couleur="primaireFonce" style={{ lineHeight: 20 }}>
              TravelX
            </Texte>
            <Texte variante="legende" couleur="texteSecondaire">
              {sousTitre}
            </Texte>
          </View>
        </View>
        <View
          accessibilityRole="image"
          accessibilityLabel="Profil"
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: palette.primaireFonce,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="person" size={14} color={palette.surPrimaire} />
        </View>
      </View>
    </View>
  );
}
