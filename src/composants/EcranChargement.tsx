import { ActivityIndicator, Image, View } from "react-native";
import { useTheme } from "@/theme/useTheme";
import { Texte } from "./Texte";

// Écran de chargement TravelX : logo et roue. Il remplace toute page d'erreur éphémère pendant qu'une connexion,
// une inscription ou une déconnexion change les écrans de l'application.
export function EcranChargement({ libelle = "Chargement…" }: { libelle?: string }) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={libelle}
      style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: espacements.l, backgroundColor: palette.fond }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
        <Image
          source={require("../../assets/images/maquette/logo-travelx.png")}
          accessibilityLabel="Logo TravelX"
          style={{ width: 48, height: 48, borderRadius: rayons.moyen }}
        />
        <Texte variante="titre">
          Travel
          <Texte variante="titre" couleur="primaire">
            X
          </Texte>
        </Texte>
      </View>
      <ActivityIndicator size="large" color={palette.primaire} />
      <Texte variante="legende" couleur="texteSecondaire">
        {libelle}
      </Texte>
    </View>
  );
}
