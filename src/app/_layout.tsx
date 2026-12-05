import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client"; // Comme QueryClientProvider, et enregistre le cache sur le téléphone (séance 6)
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { EcranChargement } from "@/composants/EcranChargement"; // Écran de chargement TravelX
import { demarrerSynchronisation } from "@/services/fileAttente"; // Envoi des actions faites hors ligne
import { clientRequetes, persisteur, UNE_JOURNEE } from "@/services/requetes"; // Le cache des données du serveur et son persisteur
import { roleDe, suivreSession, useSession } from "@/services/session"; // Session partagée et abonnement à ses changements
import { policesRoboto } from "@/theme/polices";
import { useTheme } from "@/theme/useTheme";

// Garde l'écran de démarrage tant que les polices et la session ne sont pas prêtes.
SplashScreen.preventAutoHideAsync();

// Layout racine : la pile principale. Elle est protégée : sans session, seul le groupe (auth) existe ; avec une session,
// seuls les écrans du rôle de l'utilisateur existent (voyageur : onglets et parcours d'achat ; agence : espace agence).
export default function LayoutRacine() {
  const { palette } = useTheme();
  const [policesChargees, erreurPolices] = useFonts(policesRoboto);
  const session = useSession((etat) => etat.session); // Session ouverte, ou null
  const sessionPrete = useSession((etat) => etat.pret); // Vrai quand la session enregistrée a été relue
  const transition = useSession((etat) => etat.transition); // Vrai juste après une connexion ou une déconnexion
  const role = roleDe(useSession((etat) => etat.utilisateur)); // voyageur ou agence

  const policesPretes = policesChargees || erreurPolices !== null; // Polices chargées, ou échec : on continue avec la police du système

  useEffect(() => suivreSession(), []); // Abonnement aux changements de session au montage ; la fonction renvoyée l'arrête au démontage
  useEffect(() => demarrerSynchronisation(), []); // File d'attente : envoi au lancement, au retour du réseau et à chaque connexion (séance 6)

  useEffect(() => {
    if (policesPretes && sessionPrete) SplashScreen.hideAsync(); // Tout est prêt : on retire l'écran de démarrage
  }, [policesPretes, sessionPrete]);

  if (!policesPretes || !sessionPrete) return null; // Rien à afficher tant que le chargement n'est pas terminé

  return (
    // Le Provider entoure toute l'application : chaque écran peut utiliser useQuery et useMutation. Le cache est enregistré
    // sur le téléphone pendant 24 h : au lancement suivant, même sans réseau, les dernières données reçues sont affichées.
    <PersistQueryClientProvider
      client={clientRequetes}
      persistOptions={{ persister: persisteur, maxAge: UNE_JOURNEE, buster: "1" }}
    >
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fond } }}>
        <Stack.Protected guard={!session}>
          {/* Accessible seulement sans session : après la connexion, Retour ne ramène pas ici */}
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!session && role === "voyageur"}>
          {/* Accessible seulement avec une session de voyageur, y compris par un lien profond */}
          <Stack.Screen name="(onglets)" />
          <Stack.Screen name="confirmation/[id]" />
          <Stack.Screen name="paiement/[id]" />
          <Stack.Screen name="reservation/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={!!session && role === "agence"}>
          {/* Accessible seulement avec une session d'agence : espace agence et ses écrans empilés */}
          <Stack.Screen name="(espace)" />
          <Stack.Screen name="verification" />
          <Stack.Screen name="agence-validee" />
          <Stack.Screen name="nouveau-depart" />
          <Stack.Screen name="statistiques" />
        </Stack.Protected>
      </Stack>
      {transition ? (
        // Le changement de pile (connexion, inscription, déconnexion) peut montrer une page d'erreur un instant :
        // l'écran de chargement TravelX la recouvre, puis disparaît sur l'écran d'arrivée.
        <View style={StyleSheet.absoluteFill} pointerEvents="auto">
          <EcranChargement />
        </View>
      ) : null}
    </PersistQueryClientProvider>
  );
}
