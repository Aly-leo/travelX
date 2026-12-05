import { ActivityIndicator, View } from "react-native";
import { messageErreur } from "@/utils/messageErreur";
import { useTheme } from "@/theme/useTheme";
import { Bouton } from "./Bouton";
import { Ecran } from "./Ecran";
import { Retour } from "./Retour";
import { Texte } from "./Texte";

// Roue de chargement : à la place d'un écran vide pendant qu'une requête est en cours
export function Chargement({ libelle = "Chargement…" }: { libelle?: string }) {
  const { palette, espacements } = useTheme();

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
