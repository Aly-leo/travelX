import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { depuisDateIso, jourCourt } from "@/utils/dates";
import { formaterPrix } from "@/utils/formaterPrix";
import type { ReservationRecue } from "../types";
import { PastilleStatut } from "./PastilleStatut";

// « Alyssa Bella » devient « AB »
function initiales(nom: string): string {
  return (
    nom
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((mot) => mot[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

// Carte d'une réservation reçue (écran 20) : voyageur, trajet, nombre de places, montant et état
export function CarteReservationRecue({ reservation }: { reservation: ReservationRecue }) {
  const { palette, espacements, rayons } = useTheme();
  const jour = reservation.dateDepart ? jourCourt(depuisDateIso(reservation.dateDepart)) : reservation.jour;
  const trajet = `${reservation.ville} > ${reservation.destination} · ${jour} · ${reservation.heure}`;

  return (
    <View
      accessible
      accessibilityLabel={`${reservation.nomVoyageur}, ${trajet}, ${reservation.statut}, ${formaterPrix(reservation.montant)}`}
      style={{
        padding: espacements.m,
        gap: espacements.m,
        borderRadius: rayons.moyen,
        borderWidth: 1,
        borderColor: palette.bordure,
        backgroundColor: palette.fondCarte,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: espacements.s }}>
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
          <Texte variante="legendeGras" couleur="primaireFonce">
            {initiales(reservation.nomVoyageur)}
          </Texte>
        </View>
        <View style={{ flex: 1 }}>
          <Texte variante="libelle">{reservation.nomVoyageur}</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            {trajet}
          </Texte>
        </View>
        {reservation.statut === "Confirmée" ? (
          <PastilleStatut libelle="Confirmée" ton="primaire" icone="checkmark-circle-outline" />
        ) : reservation.statut === "En attente" ? (
          <PastilleStatut libelle="En attente" ton="neutre" icone="time-outline" />
        ) : (
          <PastilleStatut libelle="Annulée" ton="erreur" />
        )}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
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
          <Ionicons name="people-outline" size={13} color={palette.primaireFonce} />
          <Texte variante="legende" couleur="primaireFonce">
            1 place
          </Texte>
        </View>
        <Texte variante="sousTitreGras" couleur="primaireFonce">
          {formaterPrix(reservation.montant)}
        </Texte>
      </View>
    </View>
  );
}
