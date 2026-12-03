import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form"; // Gestion du formulaire
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { Ecran } from "@/composants/Ecran";
import { EnTeteParcours } from "@/composants/EnTeteParcours";
import { EtatRequeteEcran } from "@/composants/EtatRequete";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { SelecteurBagages } from "../composants/SelecteurBagages";
import { useDepart } from "../hooks/useDepart";
import { useVoyageurEnCours } from "../stores/voyageurEnCours"; // Informations transmises au Paiement
import { BAGAGES_MAX, schemaVoyageur, type ValeursVoyageur } from "../schemas";

// Écran 6. Formulaire : informations du voyageur, étape 2 sur 3 du parcours (Détail, Formulaire, Paiement)
export function EcranReservation() {
  const { id, place } = useLocalSearchParams<{ id: string; place: string }>(); // /reservation/d1?place=7
  const { depart, chargement, erreur, recharger } = useDepart(id);
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const { control, handleSubmit } = useForm({
    // Le formulaire et ses outils
    resolver: zodResolver(schemaVoyageur), // Validation par le schéma Zod
    defaultValues: { nom: "", telephone: "", bagages: 1 }, // 1 bagage en soute inclus, comme dans la maquette
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });

  const numeroPlace = Number(place);
  const placeValide = Number.isInteger(numeroPlace) && depart !== undefined && !depart.placesOccupees.includes(numeroPlace);

  if (chargement || erreur) return <EtatRequeteEcran chargement={chargement} erreur={erreur} surReessayer={recharger} />;

  if (!depart || !placeValide) {
    // Adresse incomplète ou place déjà prise : on explique et on propose de revenir
    return (
      <Ecran>
        <Retour />
        <Texte couleur="texteSecondaire">{"Ce départ ou cette place n'est plus disponible."}</Texte>
      </Ecran>
    );
  }

  // Appelée seulement si les trois champs respectent le schéma : on garde les informations pour le Paiement
  // (dans un magasin, pas dans l'adresse), puis on ouvre le Paiement du même départ
  const continuer = (valeurs: ValeursVoyageur) => {
    useVoyageurEnCours.setState({ voyageur: { nom: valeurs.nom, telephone: valeurs.telephone, bagages: valeurs.bagages } });
    router.push({ pathname: "/paiement/[id]", params: { id: depart.id, place: String(numeroPlace) } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.fondEcran }}>
      <EnTeteParcours titre="Formulaire Voyageur" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <Ecran fond="fondEcran" bords={["bottom"]} defilement>
          <View style={{ gap: espacements.l, paddingBottom: espacements.l }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Retour couleur="texteSecondaire" variante="corps" />
              <View
                style={{
                  paddingHorizontal: espacements.s,
                  paddingVertical: espacements.xs,
                  borderRadius: rayons.pilule,
                  backgroundColor: palette.teinte,
                }}
              >
                <Texte variante="legendeGras" couleur="primaireFonce">
                  Étape 2/3
                </Texte>
              </View>
            </View>

            <View style={{ gap: espacements.xs }}>
              <Texte variante="titre" accessibilityRole="header">
                Informations du voyageur
              </Texte>
              <Texte variante="corps" couleur="texteSecondaire">
                {"Veuillez renseigner l'identité du passager pour le billet."}
              </Texte>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espacements.m,
                padding: espacements.m,
                borderRadius: rayons.moyen,
                backgroundColor: palette.fondCarte,
                borderWidth: 1,
                borderColor: palette.bordure,
              }}
            >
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
                <Ionicons name="bus" size={18} color={palette.primaire} />
              </View>
              <View style={{ flex: 1 }}>
                <Texte variante="libelle">{`${depart.ville} → ${depart.destination}`}</Texte>
                <Texte variante="legende" couleur="texteSecondaire">
                  {`${depart.jour} • Place ${numeroPlace} • ${depart.compagnie}`}
                </Texte>
              </View>
              <Ionicons name="shield-checkmark-outline" size={18} color={palette.primaire} />
            </View>

            <View style={{ gap: espacements.l }}>
              <ChampFormulaire
                control={control}
                nom="nom"
                etiquette="Nom complet"
                placeholder="Ex : Jean-Paul Mbarga"
                autoCapitalize="words"
              />
              <ChampFormulaire
                control={control}
                nom="telephone"
                etiquette="Numéro de téléphone (SMS de confirmation)"
                etiquetteGrasse
                keyboardType="phone-pad"
                placeholder="6XX XX XX XX"
                aide="Vous recevrez votre e-billet et le code d'accès par SMS."
              />
              <View style={{ gap: espacements.s }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Texte variante="libelle">Nombre de bagages en soute</Texte>
                  <Texte variante="legendeGras" couleur="primaireFonce">
                    1er inclus
                  </Texte>
                </View>
                <Controller
                  control={control}
                  name="bagages"
                  render={({ field }) => (
                    <SelecteurBagages valeur={field.value} min={0} max={BAGAGES_MAX} surChangement={field.onChange} />
                  )}
                />
                <View
                  style={{
                    flexDirection: "row",
                    gap: espacements.s,
                    padding: espacements.s,
                    borderRadius: rayons.petit,
                    backgroundColor: palette.teinte,
                  }}
                >
                  <Ionicons name="information-circle-outline" size={16} color={palette.primaire} />
                  <Texte variante="legende" couleur="texteSecondaire" style={{ flex: 1 }}>
                    Valise standard jusqu&apos;à 23 kg. Bagage cabine gratuit autorisé à bord.
                  </Texte>
                </View>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
                <Ionicons name="lock-closed-outline" size={14} color={palette.texteSecondaire} />
                <Texte variante="legende" couleur="texteSecondaire" style={{ flex: 1 }}>
                  Données sécurisées conformément aux normes de transport interurbain.
                </Texte>
              </View>
            </View>

            {/* handleSubmit valide d'abord ; continuer n'est appelée que si tout est juste */}
            <Bouton titre="Continuer" icone="arrow-forward" iconeApres onPress={handleSubmit(continuer)} />
          </View>
        </Ecran>
      </KeyboardAvoidingView>
    </View>
  );
}
