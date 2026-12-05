import { Pressable, View } from "react-native";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";

type Props<T extends string> = {
  options: readonly { cle: T; titre: string }[];
  choisi: T;
  surChoix: (cle: T) => void;
};

// Rangée de puces à choix unique (Toutes / Confirmées / En attente, 7 jours / 30 jours / 12 mois) : la puce choisie est pleine
export function ChoixPuces<T extends string>({ options, choisi, surChoix }: Props<T>) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espacements.s }}>
      {options.map((option) => {
        const actif = option.cle === choisi;
        return (
          <Pressable
            key={option.cle}
            onPress={() => surChoix(option.cle)}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityState={{ selected: actif }}
            style={{
              minHeight: 40,
              paddingHorizontal: espacements.m,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: rayons.pilule,
              borderWidth: 1,
              borderColor: actif ? palette.primaire : palette.contourChamp,
              backgroundColor: actif ? palette.primaire : "transparent",
            }}
          >
            <Texte variante="legendeGras" couleur={actif ? "surPrimaire" : "texte"}>
              {option.titre}
            </Texte>
          </Pressable>
        );
      })}
    </View>
  );
}
