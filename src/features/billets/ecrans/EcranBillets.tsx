import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { Chargement, ErreurRequete } from "@/composants/EtatRequete";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { BilletAVenir } from "../composants/BilletAVenir";
import { BilletPasse } from "../composants/BilletPasse";
import { useBillets } from "../hooks/useBillets";
import type { StatutBillet } from "../types";

// Écran 9. Billets : « À venir » (billet avec QR code) et « Passés » (historique)
export function EcranBillets() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const { statut, setStatut, billets, nombreAVenir, nombrePasses, chargement, erreur, recharger } = useBillets();

  // Toucher un billet ouvre son détail : on ne transmet que l'identifiant
  const ouvrirDetail = (id: string) => router.push({ pathname: "/billets/[id]", params: { id } });

  const onglets: { statut: StatutBillet; titre: string; nombre: number }[] = [
    { statut: "avenir", titre: "À venir", nombre: nombreAVenir },
    { statut: "termine", titre: "Passés", nombre: nombrePasses },
  ];

  return (
    <EcranOnglet sousTitre="Billets" defilement>
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <View>
          <Texte variante="titre" accessibilityRole="header">
            Mes Billets
          </Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            {"Retrouvez vos e-billets et l'historique de vos voyages"}
          </Texte>
        </View>

        <View
          style={{
            flexDirection: "row",
            padding: espacements.xs,
            borderRadius: rayons.moyen,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.bordure,
          }}
        >
          {onglets.map((onglet) => {
            const actif = onglet.statut === statut;
            return (
              <Pressable
                key={onglet.statut}
                onPress={() => setStatut(onglet.statut)}
                accessibilityRole="tab"
                accessibilityState={{ selected: actif }}
                style={{
                  flex: 1,
                  minHeight: 40,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: espacements.s,
                  borderRadius: rayons.petit,
                  backgroundColor: actif ? palette.primaire : "transparent",
                }}
              >
                <Texte variante="libelle" couleur={actif ? "surPrimaire" : "texteSecondaire"}>
                  {onglet.titre}
                </Texte>
                <View
                  style={{
                    paddingHorizontal: 6,
                    borderRadius: rayons.pilule,
                    backgroundColor: actif ? palette.teinte : palette.bordure,
                  }}
                >
                  <Texte variante="legendeGras" couleur={actif ? "primaireFonce" : "texteSecondaire"}>
                    {onglet.nombre}
                  </Texte>
                </View>
              </Pressable>
            );
          })}
        </View>

        {statut === "avenir" ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: espacements.s,
              padding: espacements.s,
              borderRadius: rayons.moyen,
              backgroundColor: palette.teinte,
            }}
          >
            <Ionicons name="information-circle" size={18} color={palette.primaire} />
            <Texte variante="legende" style={{ flex: 1 }}>
              Présentez-vous 30 min avant le départ pour l&apos;enregistrement des bagages.
            </Texte>
          </View>
        ) : null}

        {/* Trois états à la place d'une liste vide : chargement, erreur avec « Réessayer », absence de résultat */}
        {chargement ? <Chargement /> : null}
        {!chargement && erreur ? <ErreurRequete erreur={erreur} surReessayer={recharger} /> : null}
        {!chargement && !erreur && billets.length === 0 ? (
          <Texte couleur="texteSecondaire" style={{ textAlign: "center", paddingVertical: espacements.xl }}>
            {statut === "avenir"
              ? "Aucun billet à venir. Réservez un départ depuis l'Accueil."
              : "Aucun voyage passé pour le moment."}
          </Texte>
        ) : null}

        {billets.map((billet) =>
          statut === "avenir" ? (
            <BilletAVenir key={billet.id} billet={billet} onDetail={() => ouvrirDetail(billet.id)} />
          ) : (
            <BilletPasse key={billet.id} billet={billet} onPress={() => ouvrirDetail(billet.id)} />
          ),
        )}
      </View>
    </EcranOnglet>
  );
}
