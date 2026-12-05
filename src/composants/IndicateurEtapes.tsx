import { View } from "react-native";
import { useTheme } from "@/theme/useTheme";
import { Texte } from "./Texte";

type Props = {
  etape: 1 | 2 | 3; // Étape en cours
  libelle: string; // Nom de l'étape : « Compte », « Documents », « Validation »
};

// Indicateur du parcours d'inscription d'une agence : « Étape 2 sur 3 · Documents » et trois barres.
export function IndicateurEtapes({ etape, libelle }: Props) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <View accessible accessibilityLabel={`Étape ${etape} sur 3, ${libelle}`} style={{ gap: espacements.xs }}>
      <Texte variante="legende" couleur="texteSecondaire">{`Étape ${etape} sur 3 · ${libelle}`}</Texte>
      <View style={{ flexDirection: "row", gap: espacements.xs }}>
        {[1, 2, 3].map((numero) => (
          <View
            key={numero}
            style={{
              flex: 1,
              height: 4,
              borderRadius: rayons.pilule,
              backgroundColor: numero <= etape ? palette.primaire : palette.bordure,
            }}
          />
        ))}
      </View>
    </View>
  );
}
