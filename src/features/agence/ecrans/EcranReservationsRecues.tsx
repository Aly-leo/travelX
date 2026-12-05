import { useState } from "react";
import { View } from "react-native";
import { Ecran } from "@/composants/Ecran";
import { Chargement, ErreurRequete } from "@/composants/EtatRequete";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { CarteReservationRecue } from "../composants/CarteReservationRecue";
import { ChoixPuces } from "../composants/ChoixPuces";
import { useReservationsRecues } from "../hooks/useEspace";

type Filtre = "toutes" | "confirmees" | "attente";
const FILTRES = [
  { cle: "toutes", titre: "Toutes" },
  { cle: "confirmees", titre: "Confirmées" },
  { cle: "attente", titre: "En attente" },
] as const;

// Écran 20. Réservations reçues : les réservations des départs de l'agence, filtrées par état
export function EcranReservationsRecues() {
  const { espacements } = useTheme();
  const reservations = useReservationsRecues();
  const [filtre, setFiltre] = useState<Filtre>("toutes");

  const toutes = reservations.data ?? [];
  const affichees = toutes.filter(
    (r) => filtre === "toutes" || (filtre === "confirmees" ? r.statut === "Confirmée" : r.statut === "En attente"),
  );

  return (
    <Ecran bords={["top"]} defilement fond="fondEcran">
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <View style={{ gap: espacements.xs }}>
          <Texte variante="titre" accessibilityRole="header">
            Réservations
          </Texte>
          <Texte couleur="texteSecondaire">
            {`${toutes.length} ${toutes.length > 1 ? "réservations" : "réservation"} sur vos départs.`}
          </Texte>
        </View>
        <ChoixPuces options={FILTRES} choisi={filtre} surChoix={setFiltre} />

        {reservations.isPending ? <Chargement /> : null}
        {reservations.error ? (
          <ErreurRequete erreur={reservations.error} surReessayer={() => void reservations.refetch()} />
        ) : null}
        {reservations.data && affichees.length === 0 ? (
          <Texte couleur="texteSecondaire" style={{ textAlign: "center", paddingVertical: espacements.l }}>
            Aucune réservation pour le moment.
          </Texte>
        ) : null}
        {affichees.map((reservation) => (
          <CarteReservationRecue key={reservation.id} reservation={reservation} />
        ))}
      </View>
    </Ecran>
  );
}
