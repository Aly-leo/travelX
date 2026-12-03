import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Ecran } from "@/composants/Ecran";
import { EnTeteParcours } from "@/composants/EnTeteParcours";
import { EtatRequeteEcran } from "@/composants/EtatRequete";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { heureMoinsMinutes } from "@/utils/formaterHeure";
import { formaterPrix } from "@/utils/formaterPrix";
import { positionPlace } from "../composants/GrilleSieges";
import { useDepart } from "../hooks/useDepart";

const NOMS_OPERATEURS: Record<string, string> = { mtn: "MTN MoMo", orange: "Orange Money" };

// Écran 11. Confirmation du billet : le parcours d'achat est terminé, le voyageur retrouve son récapitulatif
export function EcranConfirmation() {
  const { id, place, operateur } = useLocalSearchParams<{ id: string; place: string; operateur: string }>();
  const { depart, chargement, erreur, recharger } = useDepart(id); // Le montant et le trajet viennent des données, jamais de l'adresse
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();

  const numeroPlace = Number(place);

  if (chargement || erreur) return <EtatRequeteEcran chargement={chargement} erreur={erreur} surReessayer={recharger} />;

  if (!depart || !Number.isInteger(numeroPlace)) {
    return (
      <Ecran>
        <Retour repli="/accueil" />
        <Texte couleur="texteSecondaire">{"Cette réservation n'existe pas ou n'est plus disponible."}</Texte>
      </Ecran>
    );
  }

  // Référence fictive, stable pour un même départ et une même place (à la séance 5, elle viendra du serveur)
  const reference =
    `TX-${9000 + Number(depart.id.slice(1)) * 100 + numeroPlace}-${depart.ville[0]}${depart.destination[0]}`.toUpperCase();
  const nomOperateur = NOMS_OPERATEURS[operateur ?? ""] ?? "Mobile Money";
  const ligneMeta = { flexDirection: "row", alignItems: "center", gap: espacements.s } as const;

  return (
    <View style={{ flex: 1, backgroundColor: palette.fond }}>
      <EnTeteParcours titre="Confirmation" />
      <Ecran bords={["bottom"]} defilement>
        <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
          <View style={{ alignItems: "center", gap: espacements.s, paddingVertical: espacements.m }}>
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
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: rayons.pilule,
                  backgroundColor: palette.fond,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="checkmark-circle" size={36} color={palette.primaire} />
              </View>
            </View>
            <Texte variante="titre" accessibilityRole="header">
              Billet réservé !
            </Texte>
            <Texte couleur="texteSecondaire" style={{ textAlign: "center" }}>
              Votre réservation est confirmée. Un SMS contenant le code d&apos;accès et le reçu vous a été envoyé au numéro
              renseigné.
            </Texte>
          </View>

          <View
            style={{
              padding: espacements.m,
              gap: espacements.m,
              borderRadius: rayons.moyen,
              backgroundColor: palette.fondEcran,
              borderWidth: 1,
              borderColor: palette.bordure,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View
                style={[
                  ligneMeta,
                  {
                    gap: espacements.xs,
                    paddingHorizontal: espacements.m - 4,
                    paddingVertical: espacements.xs,
                    borderRadius: rayons.pilule,
                    backgroundColor: palette.teinte,
                  },
                ]}
              >
                <Ionicons name="shield-checkmark" size={13} color={palette.primaire} />
                <Texte variante="legende" couleur="primaire">
                  Confirmé & Payé
                </Texte>
              </View>
              <Texte variante="legende" couleur="texteSecondaire">
                {"Réf. "}
                <Texte variante="legende">{reference}</Texte>
              </Texte>
            </View>

            <View style={{ height: 1, backgroundColor: palette.bordure }} />

            <View style={{ gap: 2 }}>
              <View style={[ligneMeta, { gap: espacements.xs }]}>
                <Texte variante="sousTitre">{depart.ville}</Texte>
                <Ionicons name="arrow-forward" size={14} color={palette.primaire} />
                <Texte variante="sousTitre">{depart.destination}</Texte>
              </View>
              <View style={[ligneMeta, { gap: espacements.xs }]}>
                <Ionicons name="bus-outline" size={12} color={palette.texteSecondaire} />
                <Texte variante="legende" couleur="texteSecondaire">
                  {`${depart.compagnie} • ${depart.classe}`}
                </Texte>
              </View>
            </View>

            <View
              style={{ padding: espacements.s, gap: espacements.s, borderRadius: rayons.petit, backgroundColor: palette.fond }}
            >
              <View style={[ligneMeta, { alignItems: "flex-start", gap: espacements.xs }]}>
                <Ionicons name="time-outline" size={16} color={palette.texteSecondaire} />
                <View>
                  <Texte variante="legende">{`${depart.jour} 2024 • ${depart.heure}`}</Texte>
                  <Texte variante="legende" couleur="texteSecondaire">
                    {`Embarquement ${heureMoinsMinutes(depart.heure, 30)}`}
                  </Texte>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: espacements.s }}>
                <View style={[ligneMeta, { flex: 1, gap: espacements.xs }]}>
                  <Ionicons name="person-outline" size={16} color={palette.primaire} />
                  <View>
                    <Texte variante="legende" couleur="texteSecondaire">
                      Place
                    </Texte>
                    <Texte>
                      {`N° ${numeroPlace} `}
                      <Texte variante="legende" couleur="texteSecondaire">{`(${positionPlace(numeroPlace)})`}</Texte>
                    </Texte>
                  </View>
                </View>
                <View style={[ligneMeta, { flex: 1, gap: espacements.xs }]}>
                  <Ionicons name="cash-outline" size={16} color={palette.primaire} />
                  <View>
                    <Texte variante="legende" couleur="texteSecondaire">
                      Montant réglé
                    </Texte>
                    <Texte>{formaterPrix(depart.prix)}</Texte>
                  </View>
                </View>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: espacements.xs,
              }}
            >
              <View style={[ligneMeta, { gap: espacements.xs }]}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette.primaire }} />
                <Texte variante="legende" couleur="texteSecondaire">{`Règlement via ${nomOperateur}`}</Texte>
              </View>
              <Texte variante="legende" couleur="texteSecondaire">
                Frais inclus : 0 FCFA
              </Texte>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              gap: espacements.s,
              padding: espacements.s,
              borderRadius: rayons.petit,
              backgroundColor: palette.fondCarte,
            }}
          >
            <Ionicons name="information-circle-outline" size={18} color={palette.primaire} />
            <Texte variante="legende" couleur="texteSecondaire" style={{ flex: 1 }}>
              {"Présentez-vous "}
              <Texte variante="legende">30 min avant le départ</Texte>
              {` à la gare de ${depart.ville} pour l'enregistrement et l'embarquement.`}
            </Texte>
          </View>

          <View style={{ gap: espacements.s }}>
            {/* replace : le parcours d'achat est terminé, Retour ne ramène pas au Paiement */}
            <Bouton titre="Voir mon billet" icone="ticket-outline" onPress={() => router.replace("/billets")} />
            <Bouton titre="Retour à l'accueil" type="tertiaire" icone="home-outline" onPress={() => router.replace("/accueil")} />
          </View>
        </View>
      </Ecran>
    </View>
  );
}
