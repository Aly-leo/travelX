import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Chargement } from "@/composants/EtatRequete";
import { Ecran } from "@/composants/Ecran";
import { IndicateurEtapes } from "@/composants/IndicateurEtapes";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import { useAgence } from "../hooks/useAgence";

// Écran 16. Agence validée (étape 3 sur 3) : confirmation et aperçu d'une carte telle que les voyageurs la voient
export function EcranAgenceValidee() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const agence = useAgence();

  if (!agence.data) {
    return (
      <Ecran>
        <Chargement />
      </Ecran>
    );
  }
  const exemple = {
    depart: agence.data.villeSiege || "Douala",
    destination: agence.data.villeSiege === "Yaoundé" ? "Douala" : "Yaoundé",
  };

  return (
    <Ecran>
      <View style={{ flex: 1, gap: espacements.m }}>
        <Retour repli="/tableau-de-bord" />
        <View style={{ alignItems: "center", gap: espacements.s }}>
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: rayons.pilule,
              backgroundColor: palette.teinte,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="shield-checkmark-outline" size={44} color={palette.primaire} />
          </View>
          <Texte variante="titre" accessibilityRole="header">
            Agence validée
          </Texte>
          <Texte couleur="texteSecondaire" style={{ textAlign: "center" }}>
            {`${agence.data.nom} est vérifiée. Vos départs sont désormais visibles par les voyageurs.`}
          </Texte>
        </View>

        <IndicateurEtapes etape={3} libelle="Validation" />

        <View style={{ gap: espacements.s }}>
          <Texte variante="sousTitre">Aperçu côté voyageur</Texte>
          <View
            style={{
              padding: espacements.m,
              gap: espacements.m,
              borderRadius: rayons.moyen,
              borderWidth: 1,
              borderColor: palette.bordure,
              backgroundColor: palette.fondCarte,
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: espacements.s }}>
              <View style={{ flex: 1, flexDirection: "row", gap: espacements.s }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: rayons.petit,
                    backgroundColor: palette.teinte,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="bus-outline" size={20} color={palette.primaire} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
                    <Texte variante="legendeGras" couleur="texteSecondaire" numberOfLines={1} style={{ flexShrink: 1 }}>
                      {agence.data.nom}
                    </Texte>
                    <Ionicons name="shield-checkmark-outline" size={13} color={palette.primaire} />
                  </View>
                  <Texte variante="libelle">{`${exemple.depart} > ${exemple.destination}`}</Texte>
                </View>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Texte variante="sousTitreGras" couleur="primaireFonce">
                  {formaterPrix(5000)}
                </Texte>
                <Texte variante="micro" couleur="texteSecondaire">
                  VIP climatisé
                </Texte>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: espacements.s }}>
              {[
                { icone: "time-outline" as const, texte: "07:30" },
                { icone: "people-outline" as const, texte: "12 places restantes" },
              ].map((info) => (
                <View
                  key={info.texte}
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
                  <Ionicons name={info.icone} size={13} color={palette.primaireFonce} />
                  <Texte variante="legende" couleur="primaireFonce">
                    {info.texte}
                  </Texte>
                </View>
              ))}
            </View>
            {/* Simple aperçu : le bouton n'est pas actif dans l'espace agence */}
            <Bouton titre="Réserver" desactive onPress={() => undefined} />
          </View>
        </View>

        <View style={{ flex: 1 }} />
        <Bouton titre="Accéder à mon espace agence" onPress={() => router.replace("/tableau-de-bord")} />
      </View>
    </Ecran>
  );
}
