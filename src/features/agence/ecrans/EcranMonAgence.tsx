import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Appearance, Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChoixTheme, type ModeTheme } from "@/composants/ChoixTheme";
import { Ecran } from "@/composants/Ecran";
import { Chargement, ErreurRequete } from "@/composants/EtatRequete";
import { Photo } from "@/composants/Photo"; // Logo de l'agence, avec cache sur le disque
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { formaterTelephone } from "@/utils/formaterTelephone";
import { messageErreur } from "@/utils/messageErreur";
import { FormulaireAgence } from "../composants/FormulaireAgence";
import { PastilleStatut } from "../composants/PastilleStatut";
import { useAgence, useDeconnexionAgence, useDocuments } from "../hooks/useAgence";
import { useDepartsAgence, useReservationsRecues } from "../hooks/useEspace";

// Écrans 18 et 22. Mon agence : formulaire à la première saisie, puis profil de l'agence (modifiable)
export function EcranMonAgence() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const agence = useAgence();
  const departs = useDepartsAgence(agence.data?.id);
  const reservations = useReservationsRecues();
  const documents = useDocuments(agence.data?.id);
  const deconnexion = useDeconnexionAgence();
  const [edition, setEdition] = useState(false); // Vrai : le formulaire remplace le profil
  const [modeTheme, setModeTheme] = useState<ModeTheme>("systeme");

  if (agence.isPending) {
    return (
      <Ecran bords={["top"]}>
        <Chargement />
      </Ecran>
    );
  }
  if (agence.error || !agence.data) {
    return (
      <Ecran bords={["top"]}>
        <ErreurRequete erreur={agence.error} surReessayer={() => void agence.refetch()} />
      </Ecran>
    );
  }

  const donnees = agence.data;
  const premiereSaisie = donnees.adresse === ""; // Aucune adresse enregistrée : l'agence n'a pas encore rempli sa fiche
  const verifiee = donnees.statut === "verifiee";
  const carte = { borderRadius: rayons.moyen, borderWidth: 1, borderColor: palette.bordure, backgroundColor: palette.fondCarte };
  const choisirTheme = (mode: ModeTheme) => {
    setModeTheme(mode);
    Appearance.setColorScheme(mode === "systeme" ? "unspecified" : mode === "clair" ? "light" : "dark"); // « Système » rend la main au téléphone
  };

  if (premiereSaisie || edition) {
    return (
      <Ecran bords={["top"]} defilement fond="fondEcran">
        <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
          <View style={{ gap: espacements.xs }}>
            <Texte variante="titre" accessibilityRole="header">
              Mon agence
            </Texte>
            <Texte couleur="texteSecondaire">Présentez votre agence aux voyageurs.</Texte>
          </View>
          <FormulaireAgence
            agence={donnees}
            surTermine={() => setEdition(false)}
            surAnnuler={premiereSaisie ? undefined : () => setEdition(false)}
          />
        </View>
      </Ecran>
    );
  }

  const lignes: { icone: keyof typeof Ionicons.glyphMap; etiquette: string; valeur: string }[] = [
    { icone: "business-outline", etiquette: "Nom de l'agence", valeur: donnees.nom },
    { icone: "location-outline", etiquette: "Adresse", valeur: donnees.adresse },
    { icone: "call-outline", etiquette: "Téléphone", valeur: donnees.telephone ? formaterTelephone(donnees.telephone) : "—" },
    { icone: "reorder-three-outline", etiquette: "Description", valeur: donnees.description || "—" },
  ];
  const valides = (documents.data ?? []).filter((doc) => doc.statut === "valide").length;

  return (
    <Ecran bords={["top"]} defilement fond="fondEcran">
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Texte variante="titre" accessibilityRole="header">
            Mon agence
          </Texte>
          <Pressable
            onPress={() => setEdition(true)}
            accessibilityRole="button"
            accessibilityLabel="Modifier les informations"
            style={{
              width: 40,
              height: 40,
              borderRadius: rayons.pilule,
              backgroundColor: palette.teinte,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="pencil" size={16} color={palette.primaire} />
          </Pressable>
        </View>

        <View style={[carte, { padding: espacements.m, gap: espacements.m }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.m }}>
            <Photo
              source={donnees.logo ? { uri: donnees.logo } : undefined}
              description={`Logo de ${donnees.nom}`}
              style={{ width: 64, height: 64, borderRadius: rayons.pilule, backgroundColor: palette.primaire }}
              repli={<Ionicons name="business-outline" size={30} color={palette.surPrimaire} />}
            />
            <View style={{ flex: 1, alignItems: "flex-start", gap: espacements.xs }}>
              <Texte variante="sousTitreGras">{donnees.nom}</Texte>
              <Texte variante="legende" couleur="texteSecondaire">{`${donnees.villeSiege}, Cameroun`}</Texte>
              {verifiee ? (
                <PastilleStatut libelle="Agence vérifiée" ton="primaire" icone="shield-checkmark-outline" />
              ) : (
                <PastilleStatut libelle="Vérification en attente" ton="neutre" icone="time-outline" />
              )}
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: espacements.s }}>
            {[
              { valeur: String((departs.data ?? []).length), libelle: "Départs" },
              { valeur: String((reservations.data ?? []).length), libelle: "Réservations" },
              { valeur: "—", libelle: "Avis" },
            ].map((stat) => (
              <View
                key={stat.libelle}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: espacements.s,
                  borderRadius: rayons.petit,
                  borderWidth: 1,
                  borderColor: palette.bordure,
                  backgroundColor: palette.fond,
                }}
              >
                <Texte variante="sousTitreGras" couleur="primaireFonce">
                  {stat.valeur}
                </Texte>
                <Texte variante="legende" couleur="texteSecondaire">
                  {stat.libelle}
                </Texte>
              </View>
            ))}
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Texte variante="sousTitreGras">Informations de l&apos;agence</Texte>
          <Texte variante="legendeGras" couleur="primaireFonce">
            Modifiable
          </Texte>
        </View>
        <View style={[carte, { padding: espacements.m, gap: espacements.m }]}>
          {lignes.map((ligne) => (
            <Pressable
              key={ligne.etiquette}
              onPress={() => setEdition(true)}
              accessibilityRole="button"
              accessibilityLabel={`${ligne.etiquette} : ${ligne.valeur}. Modifier`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espacements.m,
                paddingBottom: espacements.m,
                borderBottomWidth: 1,
                borderBottomColor: palette.bordure,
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
                <Ionicons name={ligne.icone} size={18} color={palette.primaire} />
              </View>
              <View style={{ flex: 1 }}>
                <Texte variante="legende" couleur="texteSecondaire">
                  {ligne.etiquette}
                </Texte>
                <Texte>{ligne.valeur}</Texte>
              </View>
              <Ionicons name="pencil-outline" size={18} color={palette.primaire} />
            </Pressable>
          ))}
          <View style={{ gap: espacements.s }}>
            <Texte variante="legende" couleur="texteSecondaire">
              Villes desservies
            </Texte>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espacements.s }}>
              {donnees.villesDesservies.map((ville) => (
                <View
                  key={ville}
                  style={{
                    paddingHorizontal: espacements.m,
                    paddingVertical: espacements.xs,
                    borderRadius: rayons.pilule,
                    backgroundColor: palette.teinte,
                  }}
                >
                  <Texte variante="legendeGras" couleur="primaireFonce">
                    {ville}
                  </Texte>
                </View>
              ))}
            </View>
          </View>
          <Bouton titre="Modifier les informations" type="secondaire" onPress={() => setEdition(true)} />
        </View>

        <Pressable
          onPress={() => router.push("/verification")}
          accessibilityRole="button"
          accessibilityLabel="Documents de vérification"
          style={[carte, { flexDirection: "row", alignItems: "center", gap: espacements.m, padding: espacements.m }]}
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
            <Ionicons name="shield-checkmark-outline" size={18} color={palette.primaire} />
          </View>
          <View style={{ flex: 1 }}>
            <Texte variante="libelle">Documents de vérification</Texte>
            <Texte variante="legende" couleur="texteSecondaire">{`${valides} sur 2 validés`}</Texte>
          </View>
          <Ionicons name="chevron-forward" size={18} color={palette.texteSecondaire} />
        </Pressable>

        <View style={[carte, { padding: espacements.m, gap: espacements.s }]}>
          <Texte variante="libelle">{"Thème d'affichage"}</Texte>
          <ChoixTheme choisi={modeTheme} surChoix={choisirTheme} />
          <Texte variante="legende" couleur="texteSecondaire">
            « Système » suit le réglage clair ou sombre de votre téléphone.
          </Texte>
        </View>

        {deconnexion.error ? (
          <Texte variante="legende" couleur="erreur" style={{ textAlign: "center" }} accessibilityRole="alert">
            {messageErreur(deconnexion.error)}
          </Texte>
        ) : null}
        <Pressable
          onPress={() => deconnexion.mutate()} // Session fermée : le layout racine affiche l'écran Bienvenue
          accessibilityRole="button"
          accessibilityLabel="Se déconnecter"
          style={({ pressed }) => ({
            minHeight: 48,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: espacements.s,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons name="log-out-outline" size={20} color={palette.primaireFonce} />
          <Texte variante="libelle" couleur="primaireFonce">
            Se déconnecter
          </Texte>
        </Pressable>
        <Texte variante="legende" couleur="texteSecondaire" style={{ textAlign: "center" }}>
          {`TravelX Agence · ${donnees.villeSiege}, CM`}
        </Texte>
      </View>
    </Ecran>
  );
}
