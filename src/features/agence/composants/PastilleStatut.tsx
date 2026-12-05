import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

export type TonPastille = "primaire" | "erreur" | "neutre";

type Props = {
  libelle: string;
  ton: TonPastille;
  icone?: keyof typeof Ionicons.glyphMap;
};

// Pastille d'état de la maquette : Publié, Complet, Brouillon, Confirmée, En attente.
// « primaire » : fond teinté ; « erreur » et « neutre » : simple contour.
export function PastilleStatut({ libelle, ton, icone }: Props) {
  const { palette, espacements, rayons } = useTheme();
  const couleur = ton === "primaire" ? "primaireFonce" : ton === "erreur" ? "erreur" : "texteSecondaire";

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: espacements.xs,
        paddingHorizontal: espacements.s,
        paddingVertical: espacements.xs,
        borderRadius: rayons.pilule,
        borderWidth: ton === "primaire" ? 0 : 1,
        borderColor: ton === "erreur" ? palette.erreur : palette.contourChamp,
        backgroundColor: ton === "primaire" ? palette.teinte : "transparent",
      }}
    >
      {icone ? <Ionicons name={icone} size={13} color={palette[couleur]} /> : null}
      <Texte variante="legendeGras" couleur={couleur}>
        {libelle}
      </Texte>
    </View>
  );
}
