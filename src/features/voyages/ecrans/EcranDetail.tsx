import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { EtatRequeteEcran } from "@/composants/EtatRequete";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import { positionPlace } from "@/utils/positionPlace";
import { GrilleSieges } from "../composants/GrilleSieges";
import { useDepart } from "../hooks/useDepart";

// Écran 5. Détail : choix de la place dans le bus du départ dont l'identifiant est dans l'adresse
export function EcranDetail() {
  const { id } = useLocalSearchParams<{ id: string }>(); // Pour l'adresse /accueil/d1, id vaut "d1"
  const { depart, chargement, erreur, recharger } = useDepart(id);
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const [place, setPlace] = useState<number | null>(null); // Tous les hooks sont appelés avant le premier return

  if (chargement || erreur) return <EtatRequeteEcran chargement={chargement} erreur={erreur} surReessayer={recharger} />;

  if (!depart) {
    // Identifiant inconnu, par exemple dans un lien profond mal écrit : on explique et on propose de revenir
    return (
      <EcranOnglet sousTitre="Accueil">
        <Retour />
        <Texte couleur="texteSecondaire">{"Ce départ n'existe pas ou n'est plus disponible."}</Texte>
      </EcranOnglet>
    );
  }

  const legende = [
    { libelle: "Libre", fond: palette.fond, contour: palette.contourChamp },
    { libelle: "Occupée", fond: palette.bordure, contour: palette.bordure },
    { libelle: "Votre choix", fond: palette.primaire, contour: palette.primaire },
  ];

  return (
    <EcranOnglet sousTitre="Accueil" defilement>
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <Retour couleur="primaire" repli="/accueil" />
        <View>
          <Texte variante="titre" accessibilityRole="header">{`${depart.ville} > ${depart.destination}`}</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            {`${depart.jour}, départ ${depart.heure}, agence ${depart.compagnie}`}
          </Texte>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: espacements.s,
          }}
        >
          {legende.map((element) => (
            <View key={element.libelle} style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 4,
                  borderWidth: 1.5,
                  borderColor: element.contour,
                  backgroundColor: element.fond,
                }}
              />
              <Texte variante="legende">{element.libelle}</Texte>
            </View>
          ))}
        </View>

        <View
          style={{
            padding: espacements.m,
            borderRadius: rayons.moyen,
            backgroundColor: palette.fondCarte,
            borderWidth: 1,
            borderColor: palette.bordure,
          }}
        >
          <GrilleSieges capacite={depart.capacite} occupees={depart.placesOccupees} choisie={place} surChoix={setPlace} />
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: espacements.xs,
          }}
        >
          <Texte variante="libelle">{place === null ? "Choisissez une place" : `Place ${place}, ${positionPlace(place)}`}</Texte>
          <Texte variante="sousTitreGras">{formaterPrix(depart.prix)}</Texte>
        </View>

        {/* Seuls l'identifiant du départ et la place choisie voyagent dans l'adresse : le prix est retrouvé dans les données */}
        <Bouton
          titre="Continuer vers le paiement"
          desactive={place === null}
          onPress={() => router.push({ pathname: "/reservation/[id]", params: { id: depart.id, place: String(place) } })}
        />
      </View>
    </EcranOnglet>
  );
}
