import { Image, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Ecran } from "@/composants/Ecran";
import { Texte } from "@/composants/Texte";
import { Bouton } from "@/composants/Bouton";
import { useTheme } from "@/theme/useTheme";

type NomIcone = keyof typeof Ionicons.glyphMap;

const atouts: { icone: NomIcone; texte: string }[] = [
  { icone: "checkmark-circle-outline", texte: "Sièges garantis" },
  { icone: "cash-outline", texte: "Mobile Money" },
  { icone: "qr-code-outline", texte: "E-billet instantané" },
];

// Écran 1. Bienvenue
export function EcranBienvenue() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();

  return (
    <Ecran defilement>
      <View style={{ gap: espacements.m }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: espacements.xs }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
            <Image
              source={require("../../../../assets/images/maquette/logo-travelx.png")}
              accessibilityLabel="Logo TravelX"
              style={{ width: 32, height: 32, borderRadius: rayons.petit }}
            />
            <Texte variante="titre" accessibilityRole="header">
              Travel
              <Texte variante="titre" couleur="primaire">
                X
              </Texte>
            </Texte>
          </View>
          <View
            style={{
              paddingHorizontal: espacements.s,
              paddingVertical: espacements.xs,
              borderRadius: rayons.pilule,
              backgroundColor: palette.teinte,
            }}
          >
            <Texte variante="legendeGras" couleur="primaire">
              v2.4
            </Texte>
          </View>
        </View>

        <View style={{ height: 246, borderRadius: rayons.moyen, overflow: "hidden", backgroundColor: palette.fondEcran }}>
          <Image
            source={require("../../../../assets/images/maquette/photo-bienvenue.jpg")}
            resizeMode="stretch"
            accessibilityLabel="Un bus de TravelX dans une gare routière"
            // Cadrage de la maquette : l'image dépasse du cadre (137,63 % de large, décalée de −18,82 %).
            style={{ position: "absolute", top: 0, height: "100%", left: "-18.82%", width: "137.63%" }}
          />
          <View
            style={{
              position: "absolute",
              left: espacements.s,
              bottom: espacements.s,
              flexDirection: "row",
              alignItems: "center",
              gap: espacements.xs,
              paddingHorizontal: espacements.s,
              paddingVertical: 6,
              borderRadius: rayons.petit,
              backgroundColor: palette.fond,
            }}
          >
            <Ionicons name="checkmark-circle" size={16} color={palette.primaire} />
            <Texte variante="legende">40+ compagnies partenaires</Texte>
          </View>
        </View>

        <View style={{ gap: espacements.s }}>
          <Texte variante="titre" style={{ lineHeight: 30 }}>
            Réservez votre place dans le bus, sans faire la queue
          </Texte>
          <Texte variante="corps" couleur="texteSecondaire">
            Comparez les agences, choisissez votre siège et payez par Mobile Money en toute simplicité.
          </Texte>
          <View style={{ flexDirection: "row", gap: espacements.m, paddingTop: espacements.xs }}>
            {atouts.map((atout) => (
              <View key={atout.texte} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Ionicons name={atout.icone} size={16} color={palette.primaire} />
                <Texte variante="legende" couleur="texteSecondaire" style={{ flex: 1 }}>
                  {atout.texte}
                </Texte>
              </View>
            ))}
          </View>
        </View>

        <View style={{ gap: espacements.s, paddingTop: espacements.m }}>
          <Bouton titre="Se connecter" icone="arrow-forward" iconeApres onPress={() => router.push("/connexion")} />
          <Bouton titre="Créer un compte" type="secondaire" onPress={() => router.push("/choix-profil")} />
          <Texte variante="legende" couleur="texteSecondaire" style={{ textAlign: "center", paddingTop: espacements.xs }}>
            {"En continuant, vous acceptez nos "}
            <Texte variante="legende" couleur="primaire" style={{ textDecorationLine: "underline" }}>
              Conditions Générales
            </Texte>
            .
          </Texte>
        </View>
      </View>
    </Ecran>
  );
}
