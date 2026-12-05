import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  FadeInUp,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated"; // Animations exécutées sur le fil de l'interface (séance 6)
import { useFileAttente } from "@/services/fileAttente"; // Nombre d'actions faites hors ligne et pas encore envoyées
import { useEnLigne } from "@/services/reseau"; // Le téléphone est-il connecté ?
import { espacements, rayons } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";
import { Texte } from "./Texte";

function texteBandeau(enLigne: boolean, enAttente: number): string {
  // Le message, selon la situation
  const publications = enAttente > 1 ? `${enAttente} publications` : "1 publication"; // Accord du pluriel
  if (!enLigne && enAttente === 0) return "Hors ligne : affichage des dernières données reçues."; // Rien en attente
  if (!enLigne) return `Hors ligne : ${publications} en attente d'envoi.`; // Des actions attendent le réseau
  return `Envoi de ${publications} en attente…`; // Le réseau est revenu : la file part
}

// Bandeau de l'état du réseau, affiché en haut de chaque écran : visible seulement hors ligne ou pendant l'envoi de la
// file d'attente. Il entre et sort en glissant, et son icône pulse quand une publication s'ajoute (séance 6).
export function BandeauReseau() {
  const { palette } = useTheme();
  const enLigne = useEnLigne(); // Vrai si connecté
  const enAttente = useFileAttente((etat) => etat.enAttente); // Actions en attente d'envoi
  const echelle = useSharedValue(1); // Valeur animée : taille de l'icône, 1 = taille normale

  useEffect(() => {
    // Chaque fois que le nombre d'actions en attente change
    if (enAttente > 0) echelle.set(withSequence(withTiming(1.3, { duration: 150 }), withTiming(1, { duration: 150 }))); // Pulsation de 300 ms ; set() plutôt que .value, compatible avec React Compiler
    return () => cancelAnimation(echelle); // Une pulsation en cours s'arrête si le nombre change encore ou si le bandeau disparaît
  }, [enAttente, echelle]);

  const styleIcone = useAnimatedStyle(() => ({ transform: [{ scale: echelle.get() }] })); // Style recalculé sur le fil de l'interface

  if (enLigne && enAttente === 0) return null; // Tout va bien : pas de bandeau (l'animation de sortie se joue)
  return (
    <Animated.View
      entering={FadeInUp.duration(250)} // Fondu en montant, 250 ms (réglage « réduire les animations » respecté par Reanimated)
      exiting={FadeOutUp.duration(250)} // Fondu vers le haut, 250 ms
      accessibilityLiveRegion="polite" // Android : le lecteur d'écran annonce le changement de message
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: espacements.s,
        marginHorizontal: espacements.m,
        marginTop: espacements.s,
        paddingHorizontal: espacements.m - 1,
        paddingVertical: espacements.s - 1,
        borderWidth: 1,
        borderRadius: rayons.moyen,
        backgroundColor: palette.surface,
        borderColor: palette.bordure,
      }}
    >
      <Animated.View style={styleIcone}>
        <Ionicons name={enLigne ? "cloud-upload-outline" : "cloud-offline-outline"} size={20} color={palette.texteSecondaire} />
      </Animated.View>
      <Texte variante="legende" couleur="texteSecondaire" style={{ flex: 1 }}>
        {texteBandeau(enLigne, enAttente)}
      </Texte>
    </Animated.View>
  );
}
