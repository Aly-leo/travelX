import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Texte } from "@/composants/Texte";
import { couleursFixes } from "@/theme/couleursFixes";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import type { Billet } from "../types";

type Props = {
  billet: Billet;
  onPress?: () => void;
  onReserver?: () => void;
};

// Voyage déjà effectué : agence, trajet, prix, et bouton pour réserver à nouveau.
export function BilletPasse({ billet, onPress, onReserver }: Props) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${billet.depart} vers ${billet.arrivee}, ${billet.date}`}
      style={({ pressed }) => ({
        padding: espacements.m,
        gap: espacements.s,
        borderRadius: rayons.moyen,
        borderWidth: 1,
        borderColor: palette.bordure,
        backgroundColor: palette.fond,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: rayons.petit,
              backgroundColor: palette.surface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="bus-outline" size={16} color={palette.texteSecondaire} />
          </View>
          <View>
            <Texte variante="libelle">{billet.agence}</Texte>
            <Texte variante="legende" couleur="texteSecondaire">
              {billet.classe}
            </Texte>
          </View>
        </View>
        <View
          style={{
            paddingHorizontal: espacements.s,
            paddingVertical: 2,
            borderRadius: rayons.pilule,
            backgroundColor: palette.surface,
          }}
        >
          <Texte variante="legende" couleur="texteSecondaire">
            Terminé
          </Texte>
        </View>
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingTop: espacements.xs }}>
        <View>
          <Texte variante="sousTitreGras">{`${billet.depart} → ${billet.arrivee}`}</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            {`${billet.date} • ${billet.heure}`}
          </Texte>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Texte variante="libelle">{formaterPrix(billet.prix)}</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            {billet.place}
          </Texte>
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: espacements.xs }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
          <Ionicons name="checkmark-circle-outline" size={16} color={couleursFixes.succes} />
          <Texte variante="legende" style={{ color: couleursFixes.succes }}>
            Voyage effectué
          </Texte>
        </View>
        <Bouton
          titre="Réserver à nouveau"
          type="tertiaire"
          icone="refresh"
          taille="petite"
          onPress={onReserver ?? (() => undefined)}
        />
      </View>
    </Pressable>
  );
}
