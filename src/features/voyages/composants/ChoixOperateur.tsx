import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Texte } from "@/composants/Texte";
import { couleursFixes } from "@/theme/couleursFixes";
import { espacements, rayons } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

type Props = {
  nom: string; // Nom affiché : « MTN MoMo » ou « Orange Money »
  sigle: string; // Texte du logo provisoire : « MoMo » ou « OM »
  couleurLogo: string; // Couleur du logo provisoire, fixe dans les deux modes
  couleurSigle: string; // Couleur du texte du logo
  choisi: boolean; // Vrai si cet opérateur est sélectionné
  surChoix: () => void; // Fonction appelée au toucher
};

// Ligne « MTN MoMo » ou « Orange Money » de l'écran 7. Paiement : un bouton radio, contour primaire épais quand elle est choisie
export function ChoixOperateur({ nom, sigle, couleurLogo, couleurSigle, choisi, surChoix }: Props) {
  const { palette } = useTheme();
  const epaisseur = choisi ? 2 : 1; // Contour de 2 si la ligne est choisie, de 1 sinon

  return (
    <Pressable
      accessibilityRole="radio" // Annoncée comme un choix unique parmi plusieurs
      accessibilityState={{ checked: choisi }}
      accessibilityLabel={nom}
      onPress={surChoix}
      style={{
        minHeight: 60,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: espacements.s + 1 - epaisseur, // Marge moins le contour : la ligne garde la même hauteur
        borderRadius: rayons.moyen,
        borderWidth: epaisseur,
        borderColor: choisi ? palette.primaire : palette.bordure,
        backgroundColor: choisi ? palette.teinte : palette.fondCarte,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.m }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: rayons.petit,
            backgroundColor: couleurLogo,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Texte variante="legendeGras" style={{ color: couleurSigle }}>
            {sigle}
          </Texte>
        </View>
        <View>
          <Texte variante="libelle">{nom}</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            Paiement instantané
          </Texte>
        </View>
      </View>
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          backgroundColor: choisi ? palette.primaireFonce : palette.bordure,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {choisi ? <Ionicons name="checkmark" size={14} color={couleursFixes.surMarque} /> : null}
      </View>
    </Pressable>
  );
}
