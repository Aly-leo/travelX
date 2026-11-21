import { useRouter } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Bouton } from "@/composants/Bouton";
import { Ecran } from "@/composants/Ecran";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

// Écran affiché pour une adresse qui ne correspond à aucune route (lien profond mal écrit, ancien lien...)
export function EcranIntrouvable() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();

  return (
    <Ecran>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: espacements.m }}>
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: rayons.pilule,
            backgroundColor: palette.teinte,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="map-outline" size={44} color={palette.primaire} />
        </View>
        <Texte variante="titre" accessibilityRole="header">
          Page introuvable
        </Texte>
        <Texte couleur="texteSecondaire" style={{ textAlign: "center" }}>
          {"Cette adresse ne correspond à aucun écran de TravelX. Elle est peut-être mal écrite ou n'existe plus."}
        </Texte>
      </View>
      {/* replace : l'écran d'erreur ne reste pas dans la pile, Retour ne ramènera pas ici */}
      <Bouton titre="Retour à l'accueil" icone="home-outline" onPress={() => router.replace("/accueil")} />
    </Ecran>
  );
}
