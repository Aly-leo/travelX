import { useRouter } from "expo-router";
import { View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Ecran } from "@/composants/Ecran";
import { Chargement, ErreurRequete } from "@/composants/EtatRequete";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { messageErreur } from "@/utils/messageErreur";
import { CarteDepartAgence } from "../composants/CarteDepartAgence";
import { useAgence } from "../hooks/useAgence";
import { useDepartsAgence, usePublierDepart } from "../hooks/useEspace";

// Onglet Départs : tous les départs de l'agence, publiés, complets ou en brouillon
export function EcranDepartsAgence() {
  const router = useRouter();
  const { espacements } = useTheme();
  const agence = useAgence();
  const departs = useDepartsAgence(agence.data?.id);
  const publication = usePublierDepart();
  const verifiee = agence.data?.statut === "verifiee";

  return (
    <Ecran bords={["top"]} defilement fond="fondEcran">
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <View style={{ gap: espacements.xs }}>
          <Texte variante="titre" accessibilityRole="header">
            Mes départs
          </Texte>
          <Texte couleur="texteSecondaire">Les départs que voient les voyageurs et vos brouillons.</Texte>
        </View>
        <Bouton titre="Ajouter un départ" icone="add" onPress={() => router.push("/nouveau-depart")} />

        {agence.isPending || departs.isPending ? <Chargement /> : null}
        {agence.error || departs.error ? (
          <ErreurRequete
            erreur={agence.error ?? departs.error}
            surReessayer={() => void Promise.all([agence.refetch(), departs.refetch()])}
          />
        ) : null}
        {departs.data?.length === 0 ? (
          <Texte couleur="texteSecondaire" style={{ textAlign: "center", paddingVertical: espacements.l }}>
            Aucun départ pour le moment.
          </Texte>
        ) : null}
        {publication.error ? (
          <Texte variante="legende" couleur="erreur" accessibilityRole="alert">
            {messageErreur(publication.error)}
          </Texte>
        ) : null}
        {(departs.data ?? []).map((depart) => (
          <CarteDepartAgence
            key={depart.id}
            depart={depart}
            surPublier={verifiee ? () => publication.mutate(depart.id) : undefined}
            publicationEnCours={publication.isPending}
          />
        ))}
      </View>
    </Ecran>
  );
}
