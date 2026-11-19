import { Pressable } from "react-native";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

type Props = {
  actif: boolean;
  onBasculer: () => void;
};

// Pastille de filtre (ouverte par le bouton « Filtrer ») : ne garder que les départs avec des places.
export function Filtres({ actif, onBasculer }: Props) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <Pressable
      onPress={onBasculer}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel="Afficher uniquement les départs avec des places"
      accessibilityState={{ selected: actif }}
      style={{
        alignSelf: "flex-start",
        height: 40,
        paddingHorizontal: espacements.m,
        borderRadius: rayons.pilule,
        borderWidth: 1,
        borderColor: actif ? palette.primaire : palette.bordure,
        backgroundColor: actif ? palette.primaire : palette.fondCarte,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Texte variante="libelle" couleur={actif ? "surPrimaire" : "texte"}>
        Places disponibles uniquement
      </Texte>
    </Pressable>
  );
}
