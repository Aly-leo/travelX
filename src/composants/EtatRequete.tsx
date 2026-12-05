import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, View } from "react-native";
import { useEnLigne } from "@/services/reseau"; // Le téléphone est-il connecté ? (séance 6)
import { messageErreur } from "@/utils/messageErreur";
import { useTheme } from "@/theme/useTheme";
import { Bouton } from "./Bouton";
import { Ecran } from "./Ecran";
import { Retour } from "./Retour";
import { Texte } from "./Texte";

// Roue de chargement : à la place d'un écran vide pendant qu'une requête est en cours.
// Hors ligne, une requête sans données en cache attend le retour du réseau : on l'explique au lieu d'afficher une roue sans fin.
export function Chargement({ libelle = "Chargement…" }: { libelle?: string }) {
  const { palette, espacements } = useTheme();
  const enLigne = useEnLigne();

  if (!enLigne) {
    return (
      <View accessibilityRole="alert" style={{ alignItems: "center", gap: espacements.s, paddingVertical: espacements.xl }}>
        <Ionicons name="cloud-offline-outline" size={32} color={palette.texteSecondaire} />
        <Texte couleur="texteSecondaire" style={{ textAlign: "center" }}>
          Vous êtes hors ligne et cette page n&apos;a pas encore été consultée. Elle s&apos;affichera au retour du réseau.
        </Texte>
      </View>
    );
  }

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={libelle}
      style={{ alignItems: "center", gap: espacements.s, paddingVertical: espacements.xl }}
    >
      <ActivityIndicator size="large" color={palette.primaire} />
      <Texte variante="legende" couleur="texteSecondaire">
        {libelle}
      </Texte>
    </View>
  );
}

// Message d'erreur compréhensible, avec le bouton « Réessayer » (première heuristique de Nielsen : rendre visible l'état du système)
export function ErreurRequete({ erreur, surReessayer }: { erreur: unknown; surReessayer: () => void }) {
  const { espacements } = useTheme();

  return (
    <View accessibilityRole="alert" style={{ alignItems: "center", gap: espacements.m, paddingVertical: espacements.xl }}>
      <Texte couleur="erreur" style={{ textAlign: "center" }}>
        {messageErreur(erreur)}
      </Texte>
      <Bouton titre="Réessayer" type="secondaire" icone="refresh" onPress={surReessayer} />
    </View>
  );
}

// Écran entier pour les écrans qui lisent un seul élément (Détail, Formulaire, Paiement, Confirmation) :
// chargement ou erreur, avec un lien Retour.
export function EtatRequeteEcran({
  chargement,
  erreur,
  surReessayer,
  repli = "/accueil",
}: {
  chargement: boolean;
  erreur: unknown;
  surReessayer: () => void;
  repli?: "/accueil" | "/billets";
}) {
  return (
    <Ecran>
      <Retour repli={repli} />
      {chargement ? <Chargement /> : <ErreurRequete erreur={erreur} surReessayer={surReessayer} />}
    </Ecran>
  );
}
