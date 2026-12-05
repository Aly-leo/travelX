import { Redirect, usePathname, useRouter } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Bouton } from "@/composants/Bouton";
import { Ecran } from "@/composants/Ecran";
import { EcranChargement } from "@/composants/EcranChargement"; // Écran de chargement TravelX
import { Texte } from "@/composants/Texte";
import { roleDe, useSession } from "@/services/session"; // Session partagée et rôle de l'utilisateur
import { useTheme } from "@/theme/useTheme";

// Adresses du groupe (auth) (réservées aux visiteurs) et des écrans connectés (réservées aux utilisateurs connectés)
const ADRESSES_AUTH = ["/", "/connexion", "/inscription", "/choix-profil", "/inscription-agence", "/mot-de-passe-oublie"];
const ADRESSES_CONNECTEES = [
  "/accueil",
  "/billets",
  "/agences",
  "/profil",
  "/reservation",
  "/paiement",
  "/confirmation",
  "/tableau-de-bord",
  "/departs",
  "/reservations-recues",
  "/mon-agence",
  "/verification",
  "/agence-validee",
  "/nouveau-depart",
  "/statistiques",
];

// Écran affiché pour une adresse qui ne correspond à aucune route (lien profond mal écrit, ancien lien...)
export function EcranIntrouvable() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const session = useSession((etat) => etat.session);
  const utilisateur = useSession((etat) => etat.utilisateur);
  const transition = useSession((etat) => etat.transition); // Vrai juste après une connexion, une inscription ou une déconnexion
  const adresse = usePathname();
  const accueil = roleDe(utilisateur) === "agence" ? "/tableau-de-bord" : "/accueil"; // Écran d'arrivée de l'utilisateur connecté

  // Connexion, inscription ou déconnexion : le groupe qui vient de disparaître (Stack.Protected) rend l'adresse courante
  // introuvable un instant. Ce n'est pas une vraie erreur : on affiche le chargement TravelX et on rejoint tout de suite
  // l'écran d'arrivée, sans jamais montrer « Page introuvable ».
  const adresseDuGroupeDisparu = session
    ? ADRESSES_AUTH.includes(adresse)
    : ADRESSES_CONNECTEES.some((debut) => adresse === debut || adresse.startsWith(`${debut}/`));
  if (transition || adresseDuGroupeDisparu) {
    return (
      <>
        <EcranChargement />
        <Redirect href={session ? accueil : "/"} />
      </>
    );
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
      <Bouton
        titre={session ? "Retour à l'accueil" : "Retour à la connexion"}
        icone="home-outline"
        onPress={() => router.replace(session ? accueil : "/")}
      />
    </Ecran>
  );
}
