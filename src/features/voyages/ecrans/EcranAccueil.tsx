import { useState } from "react";
import { FlashList } from "@shopify/flash-list"; // Liste qui recycle ses cellules au lieu de les recréer (séance 6)
import { Keyboard, Pressable, RefreshControl, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { Texte } from "@/composants/Texte";
import { Carte } from "@/composants/Carte";
import { Bouton } from "@/composants/Bouton";
import { ChampSaisie } from "@/composants/ChampSaisie";
import { Chargement, ErreurRequete } from "@/composants/EtatRequete";
import { useSalutation } from "@/hooks/useSalutation";
import { useSession } from "@/services/session"; // L'utilisateur connecté
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme";
import { Filtres } from "../composants/Filtres";
import { useDeparts } from "../hooks/useDeparts";

// Espace entre deux cartes, dessiné par FlashList
function Separateur() {
  return <View style={{ height: espacements.s }} />;
}

// Écran 4. Accueil
export function EcranAccueil() {
  const router = useRouter();
  const { agence } = useLocalSearchParams<{ agence?: string }>(); // /accueil?agence=Mvan%20Voyages, venant de l'onglet Agences
  const { palette, espacements, rayons } = useTheme();
  const salutation = useSalutation();
  const nomComplet = useSession((etat) => etat.utilisateur?.user_metadata?.nom); // Nom saisi à l'inscription
  const prenom = typeof nomComplet === "string" ? (nomComplet.split(" ")[0] ?? "") : ""; // Premier mot du nom
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const {
    resultats,
    chargement,
    erreur,
    chargerLaSuite,
    chargementSuite,
    actualiser,
    actualisation,
    villeDepart,
    setVilleDepart,
    destination,
    setDestination,
    date,
    setDate,
    permuter,
    seulementDisponibles,
    basculerDisponibles,
  } = useDeparts(agence);

  // Toucher la carte ou « Réserver » ouvre le Détail : on ne transmet que l'identifiant, le Détail retrouve le reste
  const ouvrirDetail = (id: string) => router.push({ pathname: "/accueil/[id]", params: { id } });

  const rechercher = () => {
    Keyboard.dismiss(); // La liste se met déjà à jour pendant la saisie (après 400 ms sans frappe) : le bouton ferme le clavier
  };

  return (
    <EcranOnglet sousTitre="Accueil">
      <FlashList
        data={resultats}
        keyExtractor={(depart) => depart.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onEndReached={chargerLaSuite} // Fin de liste atteinte : page suivante
        onEndReachedThreshold={0.5} // Déclenché quand il reste une demi-hauteur d'écran à faire défiler
        refreshControl={<RefreshControl refreshing={actualisation} onRefresh={actualiser} />} // Tirer vers le bas : la liste se recharge
        contentContainerStyle={{ paddingBottom: espacements.l }}
        ItemSeparatorComponent={Separateur} // Écart entre deux cartes (FlashList ne prend pas en charge « gap »)
        ListHeaderComponent={
          <View style={{ gap: espacements.m, paddingBottom: espacements.s }}>
            <View
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: espacements.s }}
            >
              <View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Texte variante="sousTitre" accessibilityRole="header">
                    {`${salutation} ${prenom}`.trim()}
                  </Texte>
                  <Ionicons name="hand-left" size={18} color={palette.primaire} />
                </View>
                <Texte variante="legende" couleur="texteSecondaire">
                  {"Où voyagez-vous aujourd'hui ?"}
                </Texte>
              </View>
              <View
                accessibilityRole="image"
                accessibilityLabel="Notifications"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: rayons.pilule,
                  backgroundColor: palette.teinte,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="notifications-outline" size={20} color={palette.primaire} />
              </View>
            </View>

            <View style={{ padding: espacements.m, gap: 12, borderRadius: rayons.moyen, backgroundColor: palette.fondCarte }}>
              <View style={{ gap: espacements.s }}>
                <ChampSaisie
                  etiquette="Ville de départ"
                  etiquetteMasquee
                  valeur={villeDepart}
                  onChangeText={setVilleDepart}
                  placeholder="Ville de départ"
                  autoCapitalize="words"
                />
                <ChampSaisie
                  etiquette="Ville d'arrivée"
                  etiquetteMasquee
                  valeur={destination}
                  onChangeText={setDestination}
                  placeholder="Ville d'arrivée"
                  autoCapitalize="words"
                />
                <Pressable
                  onPress={permuter}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Permuter les villes"
                  style={{
                    position: "absolute",
                    right: espacements.m,
                    top: 38,
                    width: 32,
                    height: 32,
                    borderRadius: rayons.pilule,
                    backgroundColor: palette.teinte,
                    alignItems: "center",
                    justifyContent: "center",
                    elevation: 3,
                  }}
                >
                  <Ionicons name="swap-vertical" size={16} color={palette.primaire} />
                </Pressable>
              </View>
              <ChampSaisie
                etiquette="Date du trajet"
                etiquetteMasquee
                valeur={date}
                onChangeText={setDate}
                placeholder="Date du trajet"
                keyboardType="numbers-and-punctuation"
              />
              <Bouton titre="Rechercher" icone="search" onPress={rechercher} />
            </View>

            {agence ? (
              <View
                style={{
                  alignSelf: "flex-start",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: espacements.s,
                  minHeight: 40,
                  paddingLeft: espacements.m,
                  paddingRight: espacements.s,
                  borderRadius: rayons.pilule,
                  backgroundColor: palette.teinte,
                }}
              >
                <Ionicons name="bus-outline" size={16} color={palette.primaireFonce} />
                <Texte variante="legendeGras" couleur="primaireFonce">{`Agence : ${agence}`}</Texte>
                {/* Retirer le paramètre de l'adresse supprime le filtre */}
                <Pressable
                  onPress={() => router.setParams({ agence: undefined })}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Retirer le filtre par agence"
                  style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}
                >
                  <Ionicons name="close-circle" size={20} color={palette.primaireFonce} />
                </Pressable>
              </View>
            ) : null}

            <View style={{ paddingTop: espacements.xs, gap: espacements.s }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
                  <Texte variante="sousTitreGras" accessibilityRole="header">
                    Départs disponibles
                  </Texte>
                  <View
                    style={{
                      paddingHorizontal: espacements.s,
                      paddingVertical: 2,
                      borderRadius: rayons.pilule,
                      backgroundColor: palette.teinte,
                    }}
                  >
                    <Texte variante="legendeGras" couleur="primaireFonce">
                      {resultats.length}
                    </Texte>
                  </View>
                </View>
                <Pressable
                  onPress={() => setFiltresOuverts((ouvert) => !ouvert)}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Filtrer"
                  accessibilityState={{ expanded: filtresOuverts }}
                  style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}
                >
                  <Texte variante="legendeGras" couleur="primaireFonce">
                    Filtrer
                  </Texte>
                  <Ionicons name="options-outline" size={14} color={palette.primaireFonce} />
                </Pressable>
              </View>
              {filtresOuverts ? <Filtres actif={seulementDisponibles} onBasculer={basculerDisponibles} /> : null}
            </View>
          </View>
        }
        ListEmptyComponent={
          // Trois états à la place d'un écran vide : chargement, erreur avec « Réessayer », absence de résultat
          chargement ? (
            <Chargement />
          ) : erreur ? (
            <ErreurRequete erreur={erreur} surReessayer={actualiser} />
          ) : (
            <View style={{ paddingVertical: espacements.xl, alignItems: "center" }}>
              <Texte variante="corps" couleur="texteSecondaire" style={{ textAlign: "center" }}>
                {agence
                  ? `Aucun départ de ${agence} ne correspond à votre recherche`
                  : "Aucun départ ne correspond à votre recherche"}
              </Texte>
            </View>
          )
        }
        ListFooterComponent={chargementSuite ? <Chargement libelle="Chargement des départs suivants…" /> : undefined}
        renderItem={({ item }) => (
          <Carte
            image={item.photo}
            surtitre={item.compagnie}
            badge={item.badge === "verifiee" ? "checkmark-circle" : item.badge === "premium" ? "star" : undefined}
            titre={`${item.ville} > ${item.destination}`}
            prix={item.prix}
            mention={item.classe}
            infos={[
              { icone: "time-outline", texte: item.heure },
              item.disponible
                ? { icone: "people-outline", texte: `${item.placesRestantes} places restantes` }
                : { icone: "people-outline", texte: "Complet", alerte: true },
            ]}
            actionTitre="Réserver"
            actionDesactivee={!item.disponible}
            onPress={() => ouvrirDetail(item.id)}
            onAction={() => ouvrirDetail(item.id)}
          />
        )}
      />
    </EcranOnglet>
  );
}
