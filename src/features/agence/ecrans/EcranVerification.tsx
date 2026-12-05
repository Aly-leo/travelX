import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Chargement } from "@/composants/EtatRequete";
import { Ecran } from "@/composants/Ecran";
import { IndicateurEtapes } from "@/composants/IndicateurEtapes";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { messageErreur } from "@/utils/messageErreur";
import { useAgence, useDocuments, useEnvoiDocument, useSoumettreVerification } from "../hooks/useAgence";
import { useParcours } from "../stores/parcours";
import type { DocumentAgence, TypeDocument } from "../types";

const TITRES: Record<TypeDocument, string> = {
  rccm: "Registre de commerce (RCCM)",
  piece_identite: "Pièce d'identité du gérant",
};

const mo = (octets: number) => `${(octets / 1_000_000).toFixed(1).replace(".", ",")} Mo`; // 1200000 → « 1,2 Mo »

function CarteDocument({
  agenceId,
  type,
  existant,
}: {
  agenceId: string | undefined;
  type: TypeDocument;
  existant: DocumentAgence | undefined;
}) {
  const { palette, espacements, rayons } = useTheme();
  const envoi = useEnvoiDocument(agenceId, type, existant);
  const enCours = envoi.progression > 0 && !envoi.envoye;
  const libelle = envoi.envoye ? "Envoyé" : enCours ? "Envoi…" : "Joindre";

  return (
    <Pressable
      onPress={envoi.demarrer}
      accessibilityRole="button"
      accessibilityLabel={`${TITRES[type]} : ${envoi.envoye ? "envoyé" : "touchez pour joindre le document"}`}
      accessibilityState={{ disabled: envoi.envoye || enCours }}
      style={{
        padding: espacements.m,
        gap: espacements.s,
        borderRadius: rayons.moyen,
        borderWidth: 1,
        borderColor: palette.bordure,
        backgroundColor: palette.fondCarte,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.m }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: rayons.pilule,
            backgroundColor: palette.teinte,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="document-text" size={20} color={palette.primaire} />
        </View>
        <View style={{ flex: 1 }}>
          <Texte variante="libelle">{TITRES[type]}</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            {envoi.envoye || enCours
              ? `${envoi.fichier.nomFichier} · ${mo(envoi.fichier.tailleOctets)}`
              : "PDF ou image · 5 Mo maximum"}
          </Texte>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espacements.xs,
            paddingHorizontal: espacements.s,
            paddingVertical: espacements.xs,
            borderRadius: rayons.pilule,
            backgroundColor: palette.teinte,
          }}
        >
          <Ionicons
            name={envoi.envoye ? "checkmark-circle-outline" : "cloud-upload-outline"}
            size={14}
            color={palette.primaireFonce}
          />
          <Texte variante="legendeGras" couleur="primaireFonce">
            {libelle}
          </Texte>
        </View>
      </View>
      {envoi.envoye || enCours ? (
        <View style={{ height: 6, borderRadius: rayons.pilule, backgroundColor: palette.bordure, overflow: "hidden" }}>
          <View
            style={{ width: `${envoi.progression}%`, height: 6, borderRadius: rayons.pilule, backgroundColor: palette.primaire }}
          />
        </View>
      ) : null}
      {envoi.erreur ? (
        <Texte variante="legende" couleur="erreur" accessibilityRole="alert">
          {messageErreur(envoi.erreur)}
        </Texte>
      ) : null}
    </Pressable>
  );
}

// Écran 15. Vérification des documents (étape 2 sur 3) : les 2 documents, envoi simulé en mode test
export function EcranVerification() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const agence = useAgence();
  const documents = useDocuments(agence.data?.id);
  const verification = useSoumettreVerification();
  const complets = (documents.data ?? []).length >= 2; // Les 2 types sont enregistrés (la base interdit les doublons)

  if (agence.isPending || documents.isPending) {
    return (
      <Ecran>
        <Chargement />
      </Ecran>
    );
  }

  const envoyer = () => verification.mutate(undefined, { onSuccess: () => router.replace("/agence-validee") });
  const plusTard = () => {
    useParcours.setState({ verificationReportee: true }); // L'espace ne renvoie plus l'agence ici pendant cette session
    router.replace("/tableau-de-bord");
  };

  return (
    <Ecran>
      <View style={{ flex: 1, gap: espacements.m }}>
        <Retour repli="/tableau-de-bord" />
        <IndicateurEtapes etape={2} libelle="Documents" />
        <View style={{ gap: espacements.xs }}>
          <Texte variante="titre" accessibilityRole="header">
            Vérifiez votre agence
          </Texte>
          <Texte couleur="texteSecondaire">Envoyez ces 2 documents pour valider votre agence et publier vos départs.</Texte>
        </View>

        {(["rccm", "piece_identite"] as const).map((type) => (
          <CarteDocument
            key={type}
            agenceId={agence.data?.id}
            type={type}
            existant={documents.data?.find((doc) => doc.type === type)}
          />
        ))}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espacements.s,
            padding: espacements.m,
            borderRadius: rayons.moyen,
            backgroundColor: palette.teinte,
          }}
        >
          <Ionicons name="information-circle-outline" size={20} color={palette.primaire} />
          <Texte variante="legende" couleur="primaireFonce" style={{ flex: 1, lineHeight: 18 }}>
            Mode test : l&apos;envoi est simulé et la validation est automatique.
          </Texte>
        </View>

        <View style={{ flex: 1 }} />

        {verification.error ? (
          <Texte variante="legende" couleur="erreur" accessibilityRole="alert">
            {messageErreur(verification.error)}
          </Texte>
        ) : null}
        <Bouton titre="Envoyer pour validation" desactive={!complets || verification.isPending} onPress={envoyer} />
        <Bouton titre="Continuer plus tard" type="tertiaire" onPress={plusTard} />
      </View>
    </Ecran>
  );
}
