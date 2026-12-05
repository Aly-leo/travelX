import type { BarreRevenus, DepartAgence, Periode, ReservationRecue, Statistiques, TableauDeBord } from "./types";

// Calculs du tableau de bord et des statistiques : des fonctions pures, sans accès au serveur ni à l'écran.
// Seules les réservations confirmées comptent dans les revenus (une réservation en attente n'est pas encore payée).
const JOUR_MS = 86_400_000;
const INITIALES_MOIS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const JOURS_COURTS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

// Évolution en % entre deux périodes ; null quand la période précédente n'a rien rapporté (division impossible)
export function variationEnPourcent(courant: number, precedent: number): number | null {
  return precedent > 0 ? Math.round(((courant - precedent) / precedent) * 100) : null;
}

// Revenus des réservations confirmées créées dans l'intervalle [debut, fin[ (dates en millisecondes)
function revenusEntre(reservations: readonly ReservationRecue[], debut: number, fin: number): number {
  return reservations
    .filter((r) => r.statut === "Confirmée" && Date.parse(r.creeLe) >= debut && Date.parse(r.creeLe) < fin)
    .reduce((total, r) => total + r.montant, 0);
}

export function calculerTableauDeBord(
  departs: readonly DepartAgence[],
  reservations: readonly ReservationRecue[],
  maintenant: Date = new Date(),
): TableauDeBord {
  const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1).getTime();
  const debutMoisPrecedent = new Date(maintenant.getFullYear(), maintenant.getMonth() - 1, 1).getTime();
  const finMois = new Date(maintenant.getFullYear(), maintenant.getMonth() + 1, 1).getTime();
  const revenusMois = revenusEntre(reservations, debutMois, finMois);
  const publies = departs.filter((depart) => depart.statut === "publie");

  return {
    revenusMois,
    variation: variationEnPourcent(revenusMois, revenusEntre(reservations, debutMoisPrecedent, debutMois)),
    departsActifs: publies.length,
    placesLibres: publies.reduce((total, depart) => total + depart.placesLibres, 0),
    reservations: reservations.filter((r) => r.statut !== "Annulée").length,
  };
}

// Découpe une période en barres : 7 jours en 7 barres, 30 jours en 4 semaines, 12 mois en 12 mois du calendrier
function decouper(
  periode: Periode,
  maintenant: Date,
): { debut: number; fin: number; precedentDebut: number; bornes: number[]; libelles: string[] } {
  if (periode === "12m") {
    const debuts = Array.from({ length: 13 }, (_, i) =>
      new Date(maintenant.getFullYear(), maintenant.getMonth() - 11 + i, 1).getTime(),
    );
    const debut = debuts[0] ?? 0;
    const precedentDebut = new Date(maintenant.getFullYear(), maintenant.getMonth() - 23, 1).getTime();
    const libelles = debuts.slice(0, 12).map((t) => INITIALES_MOIS[new Date(t).getMonth()] ?? "");
    return { debut, fin: debuts[12] ?? debut, precedentDebut, bornes: debuts, libelles };
  }
  const jours = periode === "7j" ? 7 : 30;
  const nombre = periode === "7j" ? 7 : 4;
  const fin = maintenant.getTime();
  const debut = fin - jours * JOUR_MS;
  const taille = (jours * JOUR_MS) / nombre;
  const bornes = Array.from({ length: nombre + 1 }, (_, i) => debut + i * taille);
  const libelles = bornes
    .slice(0, nombre)
    .map((t, i) => (periode === "7j" ? (JOURS_COURTS[new Date(t + taille / 2).getDay()] ?? "") : `S${i + 1}`));
  return { debut, fin, precedentDebut: debut - jours * JOUR_MS, bornes, libelles };
}

export function calculerStatistiques(
  departs: readonly DepartAgence[],
  reservations: readonly ReservationRecue[],
  periode: Periode,
  maintenant: Date = new Date(),
): Statistiques {
  const { debut, fin, precedentDebut, bornes, libelles } = decouper(periode, maintenant);
  const finInclusive = fin + 1; // La réservation créée à la seconde même du calcul compte aussi
  const dansPeriode = reservations.filter(
    (r) => r.statut === "Confirmée" && Date.parse(r.creeLe) >= debut && Date.parse(r.creeLe) < finInclusive,
  );
  const revenus = dansPeriode.reduce((total, r) => total + r.montant, 0);

  const barres: BarreRevenus[] = libelles.map((libelle, i) => ({
    libelle,
    montant: revenusEntre(reservations, bornes[i] ?? 0, i === libelles.length - 1 ? finInclusive : (bornes[i + 1] ?? 0)),
  }));

  const parTrajet = new Map<string, number>();
  for (const r of dansPeriode)
    parTrajet.set(`${r.ville} > ${r.destination}`, (parTrajet.get(`${r.ville} > ${r.destination}`) ?? 0) + r.montant);
  const trajets = [...parTrajet.entries()]
    .map(([trajet, montant]) => ({ trajet, montant }))
    .sort((a, b) => b.montant - a.montant)
    .slice(0, 3);

  const publies = departs.filter((depart) => depart.statut === "publie");
  const places = publies.reduce((total, depart) => total + depart.capacite, 0);
  const occupees = publies.reduce((total, depart) => total + depart.capacite - depart.placesLibres, 0);

  return {
    revenus,
    variation: variationEnPourcent(revenus, revenusEntre(reservations, precedentDebut, debut)),
    barres,
    tauxRemplissage: places > 0 ? Math.round((occupees / places) * 100) : 0,
    billetsVendus: dansPeriode.length,
    trajets,
  };
}

// 420000 → « 420 k » : étiquette d'une barre du graphique
export function etiquetteMontant(montant: number): string {
  return montant >= 1000 ? `${Math.round(montant / 1000)} k` : String(montant);
}
