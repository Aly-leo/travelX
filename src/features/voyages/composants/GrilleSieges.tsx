import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Texte } from "@/composants/Texte";
import { tailleTactileMin } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

const COLONNES = 5; // Deux places, le couloir (colonne vide), puis deux places

type Props = {
  capacite: number; // Nombre de places du bus
  occupees: readonly number[];
  choisie: number | null;
  surChoix: (place: number) => void;
};

// Plan du bus de l'écran 5 : une rangée de 4 places par ligne, trois états (libre, occupée, votre choix).
export function GrilleSieges({ capacite, occupees, choisie, surChoix }: Props) {
  const { palette, espacements, rayons } = useTheme();
  const places = Array.from({ length: capacite }, (_, i) => i + 1);

  // Colonne (1 à 5) de chaque place : la colonne 3 reste vide, c'est le couloir.
  const colonne = (place: number) => {
    const rang = (place - 1) % 4; // 0, 1, 2, 3
    return rang < 2 ? rang + 1 : rang + 2;
  };

  const rangees = Array.from({ length: Math.ceil(capacite / 4) }, (_, i) => places.slice(i * 4, i * 4 + 4));

  return (
    <View style={{ gap: espacements.s }}>
      <View
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 6, paddingRight: espacements.xs }}
      >
        <Ionicons name="car-sport-outline" size={14} color={palette.texteSecondaire} />
        <Texte variante="legendeGras" couleur="texteSecondaire">
          Chauffeur
        </Texte>
      </View>
      {rangees.map((rangee) => (
        <View key={rangee[0]} style={{ flexDirection: "row", gap: espacements.s }}>
          {Array.from({ length: COLONNES }, (_, i) => i + 1).map((col) => {
            const place = rangee.find((p) => colonne(p) === col);
            if (place === undefined) return <View key={col} style={{ flex: 1 }} />;
            const occupee = occupees.includes(place);
            const active = place === choisie;
            return (
              <Pressable
                key={col}
                disabled={occupee}
                onPress={() => surChoix(place)}
                accessibilityRole="button"
                accessibilityLabel={`Place ${place}, ${occupee ? "occupée" : active ? "choisie" : "libre"}`}
                accessibilityState={{ disabled: occupee, selected: active }}
                style={{
                  flex: 1,
                  height: tailleTactileMin,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: rayons.petit,
                  borderWidth: occupee || active ? 0 : 1,
                  borderColor: palette.bordure,
                  backgroundColor: occupee ? palette.bordure : active ? palette.primaire : palette.fond,
                  opacity: occupee ? 0.6 : 1,
                }}
              >
                <Texte
                  variante={active ? "libelle" : "corps"}
                  couleur={active ? "surPrimaire" : occupee ? "texteSecondaire" : "texte"}
                >
                  {place}
                </Texte>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
