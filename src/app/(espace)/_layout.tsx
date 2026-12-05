import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EcranChargement } from "@/composants/EcranChargement";
import { useAgence } from "@/features/agence/hooks/useAgence";
import { useParcours } from "@/features/agence/stores/parcours";
import { policeSelonGraisse } from "@/theme/polices";
import { tailleTactileMin, typographie } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

type NomIcone = keyof typeof Ionicons.glyphMap;

// Les quatre onglets de l'espace agence, dans l'ordre de la maquette : le nom est celui du fichier de ce groupe.
const onglets: { nom: string; titre: string; icone: NomIcone; iconeActive: NomIcone }[] = [
  { nom: "tableau-de-bord", titre: "Tableau de bord", icone: "grid-outline", iconeActive: "grid" },
  { nom: "departs", titre: "Départs", icone: "bus-outline", iconeActive: "bus" },
  { nom: "reservations-recues", titre: "Réservations", icone: "ticket-outline", iconeActive: "ticket" },
  { nom: "mon-agence", titre: "Mon agence", icone: "business-outline", iconeActive: "business" },
];

// Layout du groupe (espace) : la barre d'onglets de l'agence. Une agence qui n'a pas encore envoyé ses documents est
// d'abord conduite à l'écran 15. Vérification des documents.
export default function EspaceLayout() {
  const { palette } = useTheme();
  const marges = useSafeAreaInsets();
  const agence = useAgence();
  const verificationReportee = useParcours((etat) => etat.verificationReportee);

  if (agence.isPending) return <EcranChargement />; // Le statut de l'agence n'est pas encore connu
  if (agence.data?.statut === "en_attente" && !verificationReportee) return <Redirect href="/verification" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Chaque écran dessine son titre
        tabBarActiveTintColor: palette.primaire,
        tabBarInactiveTintColor: palette.texteSecondaire,
        tabBarStyle: {
          backgroundColor: palette.fondEcran,
          borderTopColor: palette.bordure,
          borderTopWidth: 1,
          height: tailleTactileMin + 16 + marges.bottom,
          paddingBottom: marges.bottom,
        },
        tabBarLabelStyle: { fontFamily: policeSelonGraisse["400"], fontSize: typographie.legende.taille },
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
