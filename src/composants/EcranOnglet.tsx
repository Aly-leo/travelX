import type { ReactNode } from "react";
import { View } from "react-native";
import { useTheme } from "@/theme/useTheme";
import { Ecran } from "./Ecran";
import { EnTete } from "./EnTete";

type Props = {
  sousTitre: string;
  children: ReactNode;
  defilement?: boolean;
};

// Cadre commun des écrans de la barre d'onglets : en-tête TravelX en haut, contenu en dessous.
// La barre d'onglets gère la zone de sécurité du bas, l'en-tête celle du haut.
export function EcranOnglet({ sousTitre, children, defilement = false }: Props) {
  const { palette } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: palette.fondEcran }}>
      <EnTete sousTitre={sousTitre} />
      <Ecran fond="fondEcran" bords={[]} defilement={defilement}>
        {children}
      </Ecran>
    </View>
  );
}
