import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Ecran } from "@/composants/Ecran";
import { Chargement, ErreurRequete } from "@/composants/EtatRequete";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import { calculerTableauDeBord } from "../calculs";
import { CarteDepartAgence } from "../composants/CarteDepartAgence";
import { PastilleStatut } from "../composants/PastilleStatut";
import { useAgence } from "../hooks/useAgence";
import { useDepartsAgence, usePublierDepart, useReservationsRecues } from "../hooks/useEspace";

// Écran 17. Espace agence : tableau de bord (revenus du mois, chiffres clés, derniers départs)
export function EcranTableauDeBord() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const agence = useAgence();
  const departs = useDepartsAgence(agence.data?.id);
  const reservations = useReservationsRecues();
  const publication = usePublierDepart();

  if (agence.isPending || departs.isPending || reservations.isPending) {
    return (
      <Ecran bords={["top"]}>
        <Chargement />
      </Ecran>
    );
  }
  const erreur = agence.error ?? departs.error ?? reservations.error;
  if (erreur || !agence.data) {
    return (
      <Ecran bords={["top"]}>
        <ErreurRequete
          erreur={erreur}
          surReessayer={() => void Promise.all([agence.refetch(), departs.refetch(), reservations.refetch()])}
        />
      </Ecran>
    );
  }

  const tableau = calculerTableauDeBord(departs.data ?? [], reservations.data ?? []);
  const verifiee = agence.data.statut === "verifiee";
  const apercu = (departs.data ?? []).slice(0, 3);

  return (
    <Ecran bords={["top"]} defilement fond="fondEcran">
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.m }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: rayons.moyen,
              backgroundColor: palette.teinte,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="business-outline" size={24} color={palette.primaire} />
          </View>
          <View style={{ flex: 1, alignItems: "flex-start", gap: espacements.xs }}>
            <Texte variante="sousTitreGras" numberOfLines={1} accessibilityRole="header">
              {agence.data.nom}
            </Texte>
            {verifiee ? (
              <PastilleStatut libelle="Agence vérifiée" ton="primaire" icone="shield-checkmark-outline" />
            ) : (
              <PastilleStatut libelle="Vérification en attente" ton="neutre" icone="time-outline" />
            )}
          </View>
        </View>

        {!verifiee ? (
          <View
            style={{ gap: espacements.s, padding: espacements.m, borderRadius: rayons.moyen, backgroundColor: palette.teinte }}
          >
            <Texte variante="legende" couleur="primaireFonce" style={{ lineHeight: 18 }}>
              Votre agence n&apos;est pas encore vérifiée : vos départs restent en brouillon et les voyageurs ne les voient pas.
            </Texte>
            <Bouton titre="Envoyer mes documents" taille="petite" onPress={() => router.push("/verification")} />
          </View>
        ) : null}

        <View
          style={{ padding: espacements.m, gap: espacements.xs, borderRadius: rayons.moyen, backgroundColor: palette.primaire }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Texte variante="legende" couleur="surPrimaire">
              Revenus du mois
            </Texte>
            <Pressable
              onPress={() => router.push("/statistiques")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Voir les statistiques"
              style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}
            >
              <Texte variante="legendeGras" couleur="surPrimaire">
                Statistiques
              </Texte>
              <Ionicons name="chevron-forward" size={14} color={palette.surPrimaire} />
            </Pressable>
          </View>
          <Texte variante="titre" couleur="surPrimaire">
            {formaterPrix(tableau.revenusMois)}
          </Texte>
          <Texte variante="legende" couleur="surPrimaire">
            {tableau.variation === null
              ? "Pas encore de mois précédent à comparer"
              : `${tableau.variation > 0 ? "+" : ""}${tableau.variation} % par rapport au mois dernier`}
          </Texte>
        </View>

        <View style={{ flexDirection: "row", gap: espacements.s }}>
          {[
            { valeur: tableau.departsActifs, libelle: "Départs actifs" },
            { valeur: tableau.placesLibres, libelle: "Places libres" },
            { valeur: tableau.reservations, libelle: "Réservations" },
          ].map((stat) => (
            <View
              key={stat.libelle}
              style={{
                flex: 1,
                padding: espacements.s,
                gap: espacements.xs,
                borderRadius: rayons.moyen,
                borderWidth: 1,
                borderColor: palette.bordure,
                backgroundColor: palette.fondCarte,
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

        <Bouton titre="Ajouter un départ" icone="add" onPress={() => router.push("/nouveau-depart")} />

        <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
          <Texte variante="sousTitreGras">Mes départs</Texte>
          <View style={{ paddingHorizontal: espacements.s, borderRadius: rayons.pilule, backgroundColor: palette.teinte }}>
            <Texte variante="legendeGras" couleur="primaireFonce">
              {(departs.data ?? []).length}
            </Texte>
          </View>
        </View>

        {apercu.length === 0 ? (
          <Texte couleur="texteSecondaire" style={{ textAlign: "center", paddingVertical: espacements.l }}>
            Aucun départ pour le moment. Ajoutez votre premier départ.
          </Texte>
        ) : null}
        {apercu.map((depart) => (
          <CarteDepartAgence
            key={depart.id}
            depart={depart}
            surPublier={verifiee ? () => publication.mutate(depart.id) : undefined}
            publicationEnCours={publication.isPending}
          />
        ))}
        {(departs.data ?? []).length > apercu.length ? (
          <Bouton titre="Voir tous mes départs" type="secondaire" onPress={() => router.navigate("/departs")} />
        ) : null}
      </View>
    </Ecran>
  );
}
