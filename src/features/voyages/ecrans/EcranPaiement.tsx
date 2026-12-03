import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router"; // Paramètres de l'adresse et navigation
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
import { BandeauDemonstration } from "../composants/BandeauDemonstration";
import { ChoixOperateur } from "../composants/ChoixOperateur";
import { positionPlace } from "../composants/GrilleSieges";
import { useDepart } from "../hooks/useDepart";
import { schemaPaiement } from "../schemas";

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
  const { palette, espacements, rayons } = useTheme();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaPaiement), // Validation par le schéma Zod
    defaultValues: { operateur: "mtn" as const, numero: "" }, // MTN MoMo choisi au départ, comme dans la maquette
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });

  const numeroPlace = Number(place);
  const operateurChoisi = useWatch({ control, name: "operateur" }); // Suit le choix de l'opérateur
  const operateur = OPERATEURS.find((o) => o.code === operateurChoisi); // L'opérateur choisi, pour l'étiquette du champ

  // Données valides : on ferme le parcours d'achat (Détail, Formulaire, Paiement) puis on ouvre la Confirmation ;
  // le vrai paiement arrive à la séance 8
  const payer = handleSubmit((valeurs) => {
    router.dismissAll();
    router.push({
      pathname: "/confirmation/[id]",
      params: { id: depart?.id ?? "", place: String(numeroPlace), operateur: valeurs.operateur },
    });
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
              {/* handleSubmit valide le numéro avant de continuer */}
              <Bouton titre={`Payer ${formaterPrix(depart.prix)}`} icone="wallet-outline" onPress={payer} />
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
