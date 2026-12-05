import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { ChampSaisie } from "@/composants/ChampSaisie";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { CarteAgence } from "../composants/CarteAgence";
import { useAgences } from "../hooks/useAgences";

// Écran 10. Agences : recherche, filtres par ville et cartes des agences partenaires
export function EcranAgences() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const { villes, recherche, setRecherche, ville, setVille, resultats } = useAgences();

  const filtres: { cle: string; titre: string; valeur: string | null }[] = [
    { cle: "toutes", titre: "Toutes", valeur: null },
    ...villes.map((v) => ({ cle: v, titre: v, valeur: v })),
  ];

  return (
    <EcranOnglet sousTitre="Agences" defilement>
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <View style={{ gap: espacements.xs }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espacements.s }}>
            <Texte variante="titre" accessibilityRole="header" style={{ flexShrink: 1 }}>
              Agences partenaires
            </Texte>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espacements.xs,
                paddingHorizontal: espacements.s,
                paddingVertical: 2,
                borderRadius: rayons.pilule,
                backgroundColor: palette.teinte,
              }}
            >
              <Ionicons name="checkmark-circle-outline" size={12} color={palette.primaireFonce} />
              <Texte variante="legendeGras" couleur="primaireFonce">
                {`${resultats.length} Agréées`}
              </Texte>
            </View>
          </View>
          <Texte variante="corps" couleur="texteSecondaire">
            Consultez les lignes, horaires et gares routières partenaires
          </Texte>
        </View>

        <ChampSaisie
          etiquette="Rechercher une agence ou une ville"
          etiquetteMasquee
          valeur={recherche}
          onChangeText={setRecherche}
          placeholder="Rechercher une agence ou une ville..."
          autoCapitalize="words"
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espacements.s }}>
          {filtres.map((filtre) => {
            const actif = filtre.valeur === ville;
            return (
              <Pressable
                key={filtre.cle}
                onPress={() => setVille(filtre.valeur)}
                hitSlop={4}
                accessibilityRole="button"
                accessibilityState={{ selected: actif }}
                style={{
                  height: 40,
                  paddingHorizontal: espacements.m,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: espacements.xs,
                  borderRadius: rayons.pilule,
                  borderWidth: 1,
                  borderColor: actif ? palette.teinte : palette.bordure,
                  backgroundColor: actif ? palette.teinte : palette.fondCarte,
                }}
              >
                <Ionicons
                  name={filtre.valeur === null ? "grid-outline" : "location-outline"}
                  size={14}
                  color={actif ? palette.primaireFonce : palette.texteSecondaire}
                />
                <Texte variante="legendeGras" couleur={actif ? "primaireFonce" : "texteSecondaire"}>
                  {filtre.titre}
                </Texte>
              </Pressable>
            );
          })}
        </ScrollView>

        {resultats.length === 0 ? (
          <Texte couleur="texteSecondaire" style={{ textAlign: "center", paddingVertical: espacements.xl }}>
            Aucune agence ne correspond à votre recherche.
          </Texte>
        ) : null}

        {resultats.map((agence) => (
          <CarteAgence
            key={agence.id}
            agence={agence}
            // Sélectionner une agence ouvre l'Accueil avec un filtre automatique : seuls ses départs s'affichent
            onVoirDeparts={() => router.navigate({ pathname: "/accueil", params: { agence: agence.nom } })}
          />
        ))}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espacements.m,
            padding: espacements.m,
            borderRadius: rayons.moyen,
            backgroundColor: palette.teinte,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: rayons.moyen,
              backgroundColor: palette.primaire,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="shield-checkmark" size={20} color={palette.surPrimaire} />
          </View>
          <View style={{ flex: 1 }}>
            <Texte variante="libelle">Garantie Embarquement TravelX</Texte>
            <Texte variante="legende" couleur="texteSecondaire">
              Sièges réservés garantis et remboursement instantané en cas d&apos;annulation.
            </Texte>
          </View>
        </View>
      </View>
    </EcranOnglet>
  );
}
