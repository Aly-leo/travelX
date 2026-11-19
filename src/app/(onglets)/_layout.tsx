import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { EnTete } from "@/composants/EnTete";
import { policeSelonGraisse } from "@/theme/polices";
import { useTheme } from "@/theme/useTheme";

type NomIcone = keyof typeof Ionicons.glyphMap;

// Barre d'onglets de la maquette : Accueil, Billets, Agences, Profil.
const onglets: { nom: string; titre: string; icone: NomIcone; iconeActive: NomIcone }[] = [
  { nom: "accueil", titre: "Accueil", icone: "home-outline", iconeActive: "home" },
  { nom: "billets", titre: "Billets", icone: "ticket-outline", iconeActive: "ticket" },
  { nom: "agences", titre: "Agences", icone: "bus-outline", iconeActive: "bus" },
  { nom: "profil", titre: "Profil", icone: "person-circle-outline", iconeActive: "person-circle" },
];

export default function LayoutOnglets() {
  const { palette } = useTheme();

  return (
    <Tabs
      screenOptions={{
        header: ({ options }) => <EnTete sousTitre={options.title ?? ""} />,
        tabBarActiveTintColor: palette.primaire,
        tabBarInactiveTintColor: palette.texteSecondaire,
        tabBarStyle: { backgroundColor: palette.fondEcran, borderTopColor: palette.bordure, height: 64 },
        tabBarLabelStyle: { fontFamily: policeSelonGraisse["400"], fontSize: 13 },
        sceneStyle: { backgroundColor: palette.fondEcran },
      }}
    >
      {onglets.map((onglet) => (
        <Tabs.Screen
          key={onglet.nom}
          name={onglet.nom}
          options={{
            title: onglet.titre,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons
                name={focused ? onglet.iconeActive : onglet.icone}
                size={size}
                color={focused ? palette.primaire : palette.texteSecondaire}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
