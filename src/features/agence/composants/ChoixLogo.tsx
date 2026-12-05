import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Photo } from "@/composants/Photo"; // Photo avec cache sur le disque
import { Texte } from "@/composants/Texte";
import { useEnLigne } from "@/services/reseau"; // Un envoi de fichier demande une connexion
import { useTheme } from "@/theme/useTheme";
import { messageErreur } from "@/utils/messageErreur";
import { useChangerLogo } from "../hooks/useAgence";
import type { Agence } from "../types";

// Logo de l'agence : affiché en rond, avec le bouton qui ouvre la galerie du téléphone (séance 6)
export function ChoixLogo({ agence }: { agence: Agence }) {
  const { palette, espacements, rayons } = useTheme();
  const enLigne = useEnLigne();
  const logo = useChangerLogo(agence.id);

  return (
    <View style={{ alignItems: "center", gap: espacements.s }}>
      <Photo
        source={agence.logo ? { uri: agence.logo } : undefined}
        description={`Logo de ${agence.nom}`}
        style={{ width: 96, height: 96, borderRadius: rayons.pilule, backgroundColor: palette.teinte }}
        repli={<Ionicons name="business-outline" size={44} color={palette.primaire} />}
      />
      <Bouton
        titre={agence.logo ? "Changer le logo" : "Importer un logo"}
        type="secondaire"
        icone="image-outline"
        taille="petite"
        desactive={logo.isPending || !enLigne}
        onPress={() => logo.mutate()}
      />
      <Texte variante="legende" couleur={enLigne ? "texteSecondaire" : "erreur"} style={{ textAlign: "center" }}>
        {enLigne
          ? "Image carrée (JPEG, PNG ou WebP), choisie dans votre galerie."
          : "Hors ligne : l'import d'un logo demande une connexion."}
      </Texte>
      {logo.error ? (
        <Texte variante="legende" couleur="erreur" style={{ textAlign: "center" }} accessibilityRole="alert">
          {messageErreur(logo.error)}
        </Texte>
      ) : null}
    </View>
  );
}
