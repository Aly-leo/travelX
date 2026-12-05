import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { depuisDateIso, jourCourt } from "@/utils/dates";
import { formaterPrix } from "@/utils/formaterPrix";
import type { DepartAgence } from "../types";
import { PastilleStatut } from "./PastilleStatut";

type Props = {
  depart: DepartAgence;
  surPublier?: () => void; // Présent pour un brouillon : propose de le publier
  publicationEnCours?: boolean;
};

// Carte d'un départ de l'agence (écran 17) : trajet, état, date, places et prix
export function CarteDepartAgence({ depart, surPublier, publicationEnCours = false }: Props) {
  const { palette, espacements, rayons } = useTheme();
  const brouillon = depart.statut === "brouillon";
  const complet = !brouillon && depart.placesLibres === 0;
  const jour = depart.dateDepart ? jourCourt(depuisDateIso(depart.dateDepart)) : depart.jour;
  const places = brouillon
    ? `${depart.capacite} places`
    : `${depart.placesLibres} ${depart.placesLibres > 1 ? "places restantes" : "place restante"}`;

  return (
    <View
      accessible
      accessibilityLabel={`${depart.ville} vers ${depart.destination}, ${jour}, ${depart.heure}, ${places}, ${formaterPrix(depart.prix)}`}
      style={{
        padding: espacements.m,
        gap: espacements.m,
        borderRadius: rayons.moyen,
        borderWidth: 1,
        borderColor: palette.bordure,
        backgroundColor: palette.fondCarte,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espacements.s }}>
        <Texte variante="libelle" style={{ flexShrink: 1 }}>{`${depart.ville} > ${depart.destination}`}</Texte>
        {brouillon ? (
          <PastilleStatut libelle="Brouillon" ton="neutre" />
        ) : complet ? (
          <PastilleStatut libelle="Complet" ton="erreur" />
        ) : (
          <PastilleStatut libelle="Publié" ton="primaire" icone="checkmark-circle-outline" />
        )}
      </View>
      <Texte variante="legende" couleur="texteSecondaire">{`${jour} · ${depart.heure} · ${depart.classe}`}</Texte>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espacements.s }}>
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
          <Ionicons name="people-outline" size={13} color={complet ? palette.erreur : palette.primaireFonce} />
          <Texte variante="legende" couleur={complet ? "erreur" : "primaireFonce"}>
            {places}
          </Texte>
        </View>
        <Texte variante="sousTitreGras" couleur="primaireFonce">
          {formaterPrix(depart.prix)}
        </Texte>
      </View>
      {brouillon && surPublier ? (
        <Bouton titre="Publier ce départ" taille="petite" type="secondaire" desactive={publicationEnCours} onPress={surPublier} />
      ) : null}
    </View>
  );
}
