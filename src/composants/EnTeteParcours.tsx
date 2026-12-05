import { Image, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/useTheme";
import { Texte } from "./Texte";

type Props = {
  titre: string;
};

// En-tête des écrans du parcours d'achat (Formulaire, Paiement) : flèche de retour, logo, titre et avatar.
export function EnTeteParcours({ titre }: Props) {
  const router = useRouter();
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
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            style={{ width: 44, height: 44, marginLeft: -espacements.s, alignItems: "center", justifyContent: "center" }}
          >
            <Ionicons name="arrow-back" size={22} color={palette.texte} />
          </Pressable>
          <Image
            source={require("../../assets/images/maquette/logo-travelx.png")}
            accessibilityLabel="Logo TravelX"
            style={{ width: 32, height: 32, borderRadius: 8 }}
          />
          <Texte variante="sousTitre" numberOfLines={1}>
            {titre}
          </Texte>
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
