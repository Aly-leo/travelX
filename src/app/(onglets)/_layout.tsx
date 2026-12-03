import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FenetreConfirmation } from "@/composants/FenetreConfirmation";
import { useSession } from "@/services/session";
import { policeSelonGraisse } from "@/theme/polices";
import { tailleTactileMin, typographie } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

type NomIcone = keyof typeof Ionicons.glyphMap;

// Les onglets de la maquette, dans l'ordre : le nom est celui du fichier (ou du dossier) de ce groupe.
const onglets: { nom: string; titre: string; icone: NomIcone; iconeActive: NomIcone }[] = [
  { nom: "accueil", titre: "Accueil", icone: "home-outline", iconeActive: "home" },
  { nom: "billets", titre: "Billets", icone: "ticket-outline", iconeActive: "ticket" },
  { nom: "agences", titre: "Agences", icone: "bus-outline", iconeActive: "bus" },
  { nom: "profil", titre: "Profil", icone: "person-circle-outline", iconeActive: "person-circle" },
];

// Layout du groupe (onglets) : la barre d'onglets de la maquette.
export default function OngletsLayout() {
  const { palette } = useTheme();
  const bienvenue = useSession((etat) => etat.bienvenue); // Prénom à saluer juste après une inscription, sinon null
  const marges = useSafeAreaInsets(); // marges.bottom : hauteur de la barre de gestes du téléphone

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false, // L'en-tête TravelX est dessiné par chaque écran (EcranOnglet)
          tabBarActiveTintColor: palette.primaire,
          tabBarInactiveTintColor: palette.texteSecondaire,
          tabBarStyle: {
            backgroundColor: palette.fondEcran,
            borderTopColor: palette.bordure,
            borderTopWidth: 1,
            height: tailleTactileMin + 16 + marges.bottom, // 64 dans la maquette + zone de sécurité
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
      {/* Pop-up « Compte créé ! » : affiché sur l'écran connecté, car le groupe (auth) disparaît dès que la session s'ouvre */}
      <FenetreConfirmation
        visible={bienvenue !== null}
        titre="Compte créé !"
        message={`Bienvenue sur TravelX, ${bienvenue ?? ""}. Votre compte est prêt : vous pouvez réserver votre premier voyage.`}
        libelleBouton="Commencer"
        onFermer={() => useSession.setState({ bienvenue: null })}
      />
    </>
  );
}
