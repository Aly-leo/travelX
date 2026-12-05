import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router"; // Paramètres de l'adresse et navigation
import { Controller, useForm, useWatch } from "react-hook-form"; // Gestion du formulaire
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { Ecran } from "@/composants/Ecran";
import { EnTeteParcours } from "@/composants/EnTeteParcours";
import { EtatRequeteEcran } from "@/composants/EtatRequete";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { couleursFixes } from "@/theme/couleursFixes"; // Couleurs des logos, identiques dans les deux modes
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { positionPlace } from "@/utils/positionPlace";
import { useEnLigne } from "@/services/reseau"; // Le téléphone est-il connecté ? (séance 6)
import { BandeauDemonstration } from "../composants/BandeauDemonstration";
import { ChoixOperateur } from "../composants/ChoixOperateur";

import { useDepart } from "../hooks/useDepart";
import { useReserver } from "../hooks/useReserver"; // Création de la réservation sur le serveur
import { schemaPaiement } from "../schemas";
import { useVoyageurEnCours } from "../stores/voyageurEnCours"; // Informations saisies dans le Formulaire

const OPERATEURS = [
  // Les deux lignes de la maquette, dans l'ordre
  { code: "mtn", nom: "MTN MoMo", sigle: "MoMo", couleur: couleursFixes.mtn, couleurSigle: couleursFixes.mtnTexte },
  { code: "orange", nom: "Orange Money", sigle: "OM", couleur: couleursFixes.orange, couleurSigle: couleursFixes.orangeTexte },
] as const; // Valeurs figées : code vaut exactement "mtn" ou "orange"

const garanties: { icone: keyof typeof Ionicons.glyphMap; libelle: string }[] = [
  { icone: "shield-checkmark-outline", libelle: "Crypté 256-bit" },
  { icone: "speedometer-outline", libelle: "Validation 30s" },
  { icone: "receipt-outline", libelle: "Billet e-ticket" },
];

// Écran 7. Paiement : étape 3 sur 3, bandeau de démonstration, récapitulatif, opérateur, numéro, bouton Payer
export function EcranPaiement() {
  const { id, place } = useLocalSearchParams<{ id: string; place: string }>(); // /paiement/d1?place=7
  const { depart, chargement, erreur, recharger } = useDepart(id); // Le montant vient des données, jamais de l'écran précédent
  const router = useRouter();
  const reservation = useReserver(); // mutate pour envoyer, isPending pendant l'envoi, error en cas d'échec
  const enLigne = useEnLigne(); // Un paiement ne peut pas attendre le réseau : il est désactivé hors ligne
  const voyageur = useVoyageurEnCours((etat) => etat.voyageur); // Saisi dans le Formulaire, ou null
  const { palette, espacements, rayons } = useTheme();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaPaiement), // Validation par le schéma Zod
    defaultValues: { operateur: "mtn" as const, numero: "" }, // MTN MoMo choisi au départ, comme dans la maquette
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });

  const numeroPlace = Number(place);
  const operateurChoisi = useWatch({ control, name: "operateur" }); // Suit le choix de l'opérateur
  const operateur = OPERATEURS.find((o) => o.code === operateurChoisi); // L'opérateur choisi, pour l'étiquette du champ

  // Données valides : la réservation est créée sur le serveur (la base fixe le montant et réserve la place), puis on ferme
  // le parcours d'achat (Détail, Formulaire, Paiement) et on ouvre la Confirmation ; le vrai paiement arrive à la séance 8
  const payer = handleSubmit((valeurs) => {
    if (!depart || !voyageur) return; // Garde : le Formulaire n'a pas été rempli
    reservation.mutate(
      { departId: depart.id, place: numeroPlace, voyageur, operateur: valeurs.operateur }, // Seules les valeurs saisies sont envoyées
      {
        onSuccess: () => {
          useVoyageurEnCours.setState({ voyageur: null }); // Les informations ont servi : on les efface
          router.dismissAll();
          router.push({
            pathname: "/confirmation/[id]",
            params: { id: depart.id, place: String(numeroPlace), operateur: valeurs.operateur },
          });
        },
      },
    );
  });

  if (chargement || erreur) return <EtatRequeteEcran chargement={chargement} erreur={erreur} surReessayer={recharger} />;

  if (!depart || !Number.isInteger(numeroPlace)) {
    return (
      <Ecran>
        <Retour />
        <Texte couleur="texteSecondaire">{"Ce départ n'existe pas ou n'est plus disponible."}</Texte>
      </Ecran>
    );
  }

  if (!voyageur) {
    // Lien profond direct vers le Paiement : on renvoie vers le Formulaire, qui recueille d'abord les informations du voyageur
    return <Redirect href={{ pathname: "/reservation/[id]", params: { id: depart.id, place: String(numeroPlace) } }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.fondEcran }}>
      <EnTeteParcours titre="Paiement" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <Ecran fond="fondEcran" bords={["bottom"]} defilement>
          <View style={{ gap: espacements.l, paddingBottom: espacements.l }}>
            <BandeauDemonstration />

            <View>
              <Texte variante="titre" accessibilityRole="header">
                Paiement du billet
              </Texte>
              <Texte variante="legende" couleur="texteSecondaire">
                Finalisez votre réservation en toute sécurité
              </Texte>
            </View>

            <View
              style={{
                padding: espacements.m,
                gap: espacements.s,
                borderRadius: rayons.moyen,
                backgroundColor: palette.fondCarte,
                borderWidth: 1,
                borderColor: palette.bordure,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
                  <Texte variante="sousTitre">{depart.ville}</Texte>
                  <Ionicons name="arrow-forward" size={14} color={palette.primaire} />
                  <Texte variante="sousTitre">{depart.destination}</Texte>
                </View>
                <View
                  style={{
                    paddingHorizontal: espacements.s,
                    paddingVertical: 2,
                    borderRadius: rayons.pilule,
                    backgroundColor: palette.teinte,
                  }}
                >
                  <Texte variante="legendeGras" couleur="primaireFonce">
                    Direct
                  </Texte>
                </View>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
                <Ionicons name="bus-outline" size={14} color={palette.texteSecondaire} />
                <Texte variante="legende" couleur="texteSecondaire">
                  {`${depart.compagnie} • ${depart.jour} à ${depart.heure}`}
                </Texte>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
                <Ionicons name="person-outline" size={14} color={palette.texteSecondaire} />
                <Texte variante="legende" couleur="texteSecondaire">
                  {`Place ${numeroPlace} (${positionPlace(numeroPlace)})`}
                </Texte>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: espacements.s,
                  borderRadius: rayons.petit,
                  backgroundColor: palette.surface,
                }}
              >
                <Texte variante="legende" couleur="texteSecondaire">
                  Montant total
                </Texte>
                <Texte variante="sousTitreGras" couleur="primaireFonce">
                  {formaterPrix(depart.prix)}
                </Texte>
              </View>
            </View>

            <View style={{ gap: espacements.s }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Texte variante="libelle">Choisissez votre opérateur</Texte>
                <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
                  <Ionicons name="lock-closed" size={12} color={palette.primaire} />
                  <Texte variante="legende" couleur="texteSecondaire">
                    Sécurisé
                  </Texte>
                </View>
              </View>
              <Controller
                control={control}
                name="operateur"
                render={({ field }) => (
                  // Les deux lignes forment un seul champ : un choix parmi deux
                  <View style={{ gap: espacements.s }}>
                    {OPERATEURS.map((o) => (
                      <ChoixOperateur
                        key={o.code}
                        nom={o.nom}
                        sigle={o.sigle}
                        couleurLogo={o.couleur}
                        couleurSigle={o.couleurSigle}
                        choisi={field.value === o.code}
                        surChoix={() => field.onChange(o.code)}
                      />
                    ))}
                  </View>
                )}
              />
            </View>

            <ChampFormulaire
              control={control}
              nom="numero"
              etiquette="Numéro Mobile Money"
              etiquetteGrasse
              keyboardType="phone-pad"
              placeholder="6XX XX XX XX"
              aide={`Vous recevrez un prompt USSD sur ce numéro ${operateur ? `(${operateur.nom}) ` : ""}pour valider le code secret`}
            />

            <View
              style={{
                flexDirection: "row",
                padding: espacements.s,
                borderRadius: rayons.moyen,
                backgroundColor: palette.fondCarte,
              }}
            >
              {garanties.map((garantie, i) => (
                <View
                  key={garantie.libelle}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    gap: 2,
                    borderLeftWidth: i === 0 ? 0 : 1,
                    borderLeftColor: palette.bordure,
                  }}
                >
                  <Ionicons name={garantie.icone} size={16} color={palette.primaire} />
                  <Texte variante="legende" couleur="texteSecondaire">
                    {garantie.libelle}
                  </Texte>
                </View>
              ))}
            </View>

            <View style={{ gap: espacements.s }}>
              {!enLigne ? (
                <Texte variante="legende" couleur="erreur" style={{ textAlign: "center" }} accessibilityRole="alert">
                  Hors ligne : le paiement demande une connexion internet. Il sera possible au retour du réseau.
                </Texte>
              ) : null}
              {reservation.error ? (
                // Rendu conditionnel : message seulement en cas d'échec (place prise, réseau...), juste au-dessus du bouton
                <Texte variante="legende" couleur="erreur" style={{ textAlign: "center" }} accessibilityRole="alert">
                  {messageErreur(reservation.error)}
                </Texte>
              ) : null}
              {/* handleSubmit valide le numéro avant de continuer ; le bouton est désactivé pendant l'envoi (pas de double paiement) */}
              <Bouton
                titre={`Payer ${formaterPrix(depart.prix)}`}
                icone="wallet-outline"
                desactive={reservation.isPending || !enLigne}
                onPress={payer}
              />
              <Texte variante="legende" couleur="texteSecondaire" style={{ textAlign: "center" }}>
                En confirmant, vous acceptez les conditions de transport TravelX
              </Texte>
            </View>
          </View>
        </Ecran>
      </KeyboardAvoidingView>
    </View>
  );
}
