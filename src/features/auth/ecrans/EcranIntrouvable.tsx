import { Redirect, usePathname, useRouter } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Bouton } from "@/composants/Bouton";
import { Ecran } from "@/composants/Ecran";
import { Texte } from "@/composants/Texte";
import { useSession } from "@/services/session"; // Session partagée
import { useTheme } from "@/theme/useTheme";

// Adresses du groupe (auth) (réservées aux visiteurs) et des écrans connectés (réservées aux utilisateurs connectés)
const ADRESSES_AUTH = ["/", "/connexion", "/inscription", "/mot-de-passe-oublie"];
const ADRESSES_CONNECTEES = ["/accueil", "/billets", "/agences", "/profil", "/reservation", "/paiement", "/confirmation"];

// Écran affiché pour une adresse qui ne correspond à aucune route (lien profond mal écrit, ancien lien...)
export function EcranIntrouvable() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const session = useSession((etat) => etat.session);
  const adresse = usePathname();

  // Connexion ou déconnexion : le groupe qui vient de disparaître (Stack.Protected) rend l'adresse courante introuvable un
  // instant. Ce n'est pas une vraie erreur : on rejoint directement l'écran d'arrivée, sans afficher « Page introuvable ».
  if (session && ADRESSES_AUTH.includes(adresse)) return <Redirect href="/accueil" />;
  if (!session && ADRESSES_CONNECTEES.some((debut) => adresse === debut || adresse.startsWith(`${debut}/`))) {
    return <Redirect href="/" />;
  }

  return (
    <Ecran>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: espacements.m }}>
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: rayons.pilule,
            backgroundColor: palette.teinte,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="map-outline" size={44} color={palette.primaire} />
        </View>
        <Texte variante="titre" accessibilityRole="header">
          Page introuvable
        </Texte>
        <Texte couleur="texteSecondaire" style={{ textAlign: "center" }}>
          {"Cette adresse ne correspond à aucun écran de TravelX. Elle est peut-être mal écrite ou n'existe plus."}
        </Texte>
      </View>
      {/* replace : l'écran d'erreur ne reste pas dans la pile, Retour ne ramènera pas ici */}
      <Bouton titre="Retour à l'accueil" icone="home-outline" onPress={() => router.replace("/accueil")} />
    </Ecran>
  );
}
