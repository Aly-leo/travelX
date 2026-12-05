import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Ecran } from "@/composants/Ecran";
import { Lien } from "@/composants/Lien";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

type Profil = "voyageur" | "agence";

const profils: { cle: Profil; titre: string; description: string; icone: keyof typeof Ionicons.glyphMap }[] = [
  {
    cle: "voyageur",
    titre: "Voyageur",
    description: "Je recherche et je réserve des billets de bus pour mes trajets.",
    icone: "person-outline",
  },
  {
    cle: "agence",
    titre: "Agence de voyage",
    description: "Je publie mes départs, mes places disponibles et mes prix.",
    icone: "business-outline",
  },
];

// Écran 13. Choix du profil : voyageur ou agence de voyage, puis l'inscription correspondante
export function EcranChoixProfil() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const [choix, setChoix] = useState<Profil>("voyageur"); // Profil sélectionné

  return (
    <Ecran>
      <View style={{ flex: 1, gap: espacements.l }}>
        <Retour />
        <View style={{ gap: espacements.xs }}>
          <Texte variante="titre" accessibilityRole="header">
            Créer un compte
          </Texte>
          <Texte couleur="texteSecondaire">Comment souhaitez-vous utiliser TravelX ?</Texte>
        </View>

        <View style={{ gap: espacements.m }}>
          {profils.map((profil) => {
            const actif = choix === profil.cle;
            return (
              <Pressable
                key={profil.cle}
                onPress={() => setChoix(profil.cle)}
                accessibilityRole="radio"
                accessibilityLabel={`${profil.titre}. ${profil.description}`}
                accessibilityState={{ selected: actif }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: espacements.m,
                  padding: espacements.m,
                  borderRadius: rayons.moyen,
                  borderWidth: actif ? 2 : 1,
                  borderColor: actif ? palette.primaire : palette.bordure,
                  backgroundColor: actif ? palette.teinte : palette.fondCarte,
                }}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: rayons.pilule,
                    backgroundColor: actif ? palette.primaire : palette.teinte,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={profil.icone} size={22} color={actif ? palette.surPrimaire : palette.primaire} />
                </View>
                <View style={{ flex: 1, gap: espacements.xs }}>
                  <Texte variante="libelle">{profil.titre}</Texte>
                  <Texte variante="legende" couleur="texteSecondaire" style={{ lineHeight: 18 }}>
                    {profil.description}
                  </Texte>
                </View>
                <Ionicons
                  name={actif ? "checkmark-circle-outline" : "ellipse-outline"}
                  size={26}
                  color={actif ? palette.primaire : palette.texteSecondaire}
                />
              </Pressable>
            );
          })}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: espacements.s,
              padding: espacements.m,
              borderRadius: rayons.moyen,
              backgroundColor: palette.fondCarte,
            }}
          >
            <Ionicons name="information-circle-outline" size={20} color={palette.primaire} />
            <Texte variante="legende" couleur="texteSecondaire" style={{ flex: 1, lineHeight: 18 }}>
              Une agence est visible des voyageurs après l&apos;envoi de 2 documents de vérification.
            </Texte>
          </View>
        </View>

        <View style={{ flex: 1 }} />

        <View style={{ gap: espacements.s }}>
          <Bouton titre="Continuer" onPress={() => router.push(choix === "agence" ? "/inscription-agence" : "/inscription")} />
          <Lien introduction="Déjà un compte ?" titre="Se connecter" souligne onPress={() => router.replace("/connexion")} />
        </View>
      </View>
    </Ecran>
  );
}
