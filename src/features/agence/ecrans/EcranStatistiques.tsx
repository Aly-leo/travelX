import { useState } from "react";
import { View } from "react-native";
import { Ecran } from "@/composants/Ecran";
import { Chargement, ErreurRequete } from "@/composants/EtatRequete";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import { calculerStatistiques, etiquetteMontant } from "../calculs";
import { ChoixPuces } from "../composants/ChoixPuces";
import { useAgence } from "../hooks/useAgence";
import { useDepartsAgence, useReservationsRecues } from "../hooks/useEspace";
import type { Periode } from "../types";

const PERIODES = [
  { cle: "7j", titre: "7 jours" },
  { cle: "30j", titre: "30 jours" },
  { cle: "12m", titre: "12 mois" },
] as const;
const TITRES_REVENUS: Record<Periode, string> = {
  "7j": "Revenus sur 7 jours",
  "30j": "Revenus sur 30 jours",
  "12m": "Revenus sur 12 mois",
};
const TITRES_GRAPHIQUE: Record<Periode, string> = {
  "7j": "Revenus par jour",
  "30j": "Revenus par semaine",
  "12m": "Revenus par mois",
};
const HAUTEUR_GRAPHIQUE = 120;

// Écran 21. Revenus et statistiques : revenus, graphique, taux de remplissage, billets vendus, trajets les plus rentables
export function EcranStatistiques() {
  const { palette, espacements, rayons } = useTheme();
  const agence = useAgence();
  const departs = useDepartsAgence(agence.data?.id);
  const reservations = useReservationsRecues();
  const [periode, setPeriode] = useState<Periode>("30j");

  const stats = departs.data && reservations.data ? calculerStatistiques(departs.data, reservations.data, periode) : null;
  const maximum = Math.max(1, ...(stats?.barres.map((b) => b.montant) ?? [0]));
  const maximumTrajet = Math.max(1, ...(stats?.trajets.map((t) => t.montant) ?? [0]));
  const carte = { borderRadius: rayons.moyen, borderWidth: 1, borderColor: palette.bordure, backgroundColor: palette.fondCarte };

  return (
    <Ecran defilement fond="fondEcran">
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <Retour repli="/tableau-de-bord" />
        <View style={{ gap: espacements.xs }}>
          <Texte variante="titre" accessibilityRole="header">
            Revenus et statistiques
          </Texte>
          <Texte couleur="texteSecondaire">Suivez les ventes de vos départs.</Texte>
        </View>
        <ChoixPuces options={PERIODES} choisi={periode} surChoix={setPeriode} />

        {departs.isPending || reservations.isPending ? <Chargement /> : null}
        {departs.error || reservations.error ? (
          <ErreurRequete
            erreur={departs.error ?? reservations.error}
            surReessayer={() => void Promise.all([departs.refetch(), reservations.refetch()])}
          />
        ) : null}

        {stats ? (
          <>
            <View
              style={{
                padding: espacements.m,
                gap: espacements.xs,
                borderRadius: rayons.moyen,
                backgroundColor: palette.primaire,
              }}
            >
              <Texte variante="legende" couleur="surPrimaire">
                {TITRES_REVENUS[periode]}
              </Texte>
              <Texte variante="titre" couleur="surPrimaire">
                {formaterPrix(stats.revenus)}
              </Texte>
              <Texte variante="legende" couleur="surPrimaire">
                {stats.variation === null
                  ? "Pas de période précédente à comparer"
                  : `${stats.variation > 0 ? "+" : ""}${stats.variation} % par rapport à la période précédente`}
              </Texte>
            </View>

            <View style={[carte, { padding: espacements.m, gap: espacements.m }]}>
              <Texte variante="libelle">{TITRES_GRAPHIQUE[periode]}</Texte>
              <View
                accessible
                accessibilityLabel={stats.barres.map((b) => `${b.libelle} : ${formaterPrix(b.montant)}`).join(", ")}
                style={{ flexDirection: "row", alignItems: "flex-end", gap: espacements.s, height: HAUTEUR_GRAPHIQUE + 40 }}
              >
                {stats.barres.map((barre, i) => (
                  <View
                    key={`${barre.libelle}-${i}`}
                    style={{ flex: 1, alignItems: "center", justifyContent: "flex-end", gap: espacements.xs }}
                  >
                    <Texte variante="micro" couleur="texteSecondaire" numberOfLines={1}>
                      {barre.montant > 0 ? etiquetteMontant(barre.montant) : ""}
                    </Texte>
                    <View
                      style={{
                        width: "100%",
                        height: Math.max(6, (barre.montant / maximum) * HAUTEUR_GRAPHIQUE),
                        borderRadius: rayons.petit,
                        backgroundColor: i === stats.barres.length - 1 ? palette.primaire : palette.teinte,
                      }}
                    />
                    <Texte variante="micro" couleur="texteSecondaire">
                      {barre.libelle}
                    </Texte>
                  </View>
                ))}
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: espacements.s }}>
              {[
                { valeur: `${stats.tauxRemplissage} %`, libelle: "Taux de remplissage" },
                { valeur: String(stats.billetsVendus), libelle: "Billets vendus" },
              ].map((stat) => (
                <View key={stat.libelle} style={[carte, { flex: 1, padding: espacements.m, gap: espacements.xs }]}>
                  <Texte variante="sousTitreGras" couleur="primaireFonce">
                    {stat.valeur}
                  </Texte>
                  <Texte variante="legende" couleur="texteSecondaire">
                    {stat.libelle}
                  </Texte>
                </View>
              ))}
            </View>

            <Texte variante="sousTitreGras">Trajets les plus rentables</Texte>
            {stats.trajets.length === 0 ? (
              <Texte couleur="texteSecondaire">Aucune vente sur cette période.</Texte>
            ) : (
              stats.trajets.map((trajet) => (
                <View key={trajet.trajet} style={{ gap: espacements.xs }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: espacements.s }}>
                    <Texte variante="libelle" style={{ flexShrink: 1 }}>
                      {trajet.trajet}
                    </Texte>
                    <Texte variante="libelle" couleur="primaireFonce">
                      {formaterPrix(trajet.montant)}
                    </Texte>
                  </View>
                  <View style={{ height: 6, borderRadius: rayons.pilule, backgroundColor: palette.bordure, overflow: "hidden" }}>
                    <View
                      style={{
                        width: `${(trajet.montant / maximumTrajet) * 100}%`,
                        height: 6,
                        backgroundColor: palette.primaire,
                      }}
                    />
                  </View>
                </View>
              ))
            )}
          </>
        ) : null}
      </View>
    </Ecran>
  );
}
