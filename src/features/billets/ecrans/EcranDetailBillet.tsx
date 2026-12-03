import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { EtatRequeteEcran } from "@/composants/EtatRequete";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { couleursFixes } from "@/theme/couleursFixes";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import { useBillet } from "../hooks/useBillet";

// Détail d'un billet : trajet, agence, montant, date et statut. Ouvert depuis l'onglet Billets (/billets/[id]).
export function EcranDetailBillet() {
  const { id } = useLocalSearchParams<{ id: string }>(); // Pour l'adresse /billets/b1, id vaut "b1"
  const { billet, chargement, erreur, recharger } = useBillet(id); // Le billet correspondant, ou undefined
  const { palette, espacements, rayons } = useTheme();

  if (chargement || erreur) {
    return <EtatRequeteEcran chargement={chargement} erreur={erreur} surReessayer={recharger} repli="/billets" />;
  }

  if (!billet) {
    // Identifiant inconnu, par exemple dans un lien profond mal écrit
    return (
      <EcranOnglet sousTitre="Billets">
        <Retour repli="/billets" />
        <Texte couleur="texteSecondaire">{"Ce billet n'existe pas ou n'est plus disponible."}</Texte>
      </EcranOnglet>
    );
  }

  const avenir = billet.statut === "avenir";
  const lignes = [
    { libelle: "Agence", valeur: `${billet.agence} • ${billet.classe}` },
    { libelle: "Date", valeur: `${billet.date} à ${billet.heure}` },
    { libelle: "Embarquement", valeur: billet.embarquement.replace("Emb. ", "") },
    { libelle: "Place", valeur: billet.place },
    { libelle: "Montant", valeur: `${formaterPrix(billet.prix)} (${billet.operateur})` },
    { libelle: "E-ticket N°", valeur: billet.numero },
  ];

  return (
    <EcranOnglet sousTitre="Billets" defilement>
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <Retour repli="/billets" libelle="Mes billets" couleur="primaire" />
        <View style={{ gap: espacements.s }}>
          <Texte variante="titre" accessibilityRole="header">{`${billet.depart} > ${billet.arrivee}`}</Texte>
          <View
            style={{
              alignSelf: "flex-start",
              flexDirection: "row",
              alignItems: "center",
              gap: espacements.xs,
              paddingHorizontal: espacements.s,
              paddingVertical: 2,
              borderRadius: rayons.pilule,
              backgroundColor: avenir ? palette.teinte : palette.surface,
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: avenir ? couleursFixes.succes : palette.texteSecondaire,
              }}
            />
            <Texte variante="legendeGras" couleur={avenir ? "primaireFonce" : "texteSecondaire"}>
              {avenir ? `À venir • ${billet.delai}` : "Terminé"}
            </Texte>
          </View>
        </View>

        <View
          style={{
            borderRadius: rayons.moyen,
            borderWidth: 1,
            borderColor: palette.bordure,
            backgroundColor: palette.fondCarte,
            overflow: "hidden",
          }}
        >
          {lignes.map((ligne, i) => (
            <View
              key={ligne.libelle}
              style={{
                padding: espacements.m,
                gap: 2,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: palette.bordure,
              }}
            >
              <Texte variante="legende" couleur="texteSecondaire">
                {ligne.libelle}
              </Texte>
              <Texte variante="libelle">{ligne.valeur}</Texte>
            </View>
          ))}
        </View>
      </View>
    </EcranOnglet>
  );
}
