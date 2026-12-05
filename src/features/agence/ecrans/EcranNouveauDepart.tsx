import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form"; // Gestion du formulaire
import { KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { Ecran } from "@/composants/Ecran";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { messageErreur } from "@/utils/messageErreur";
import { useAgence } from "../hooks/useAgence";
import { useCreerDepart } from "../hooks/useEspace";
import { schemaDepart, type ValeursDepart } from "../schemas";
import type { StatutDepart } from "../types";

const CLASSES = ["Standard", "VIP climatisé"] as const;
const PLACES_MIN = 1;
const PLACES_MAX = 100;

// Écran 19. Ajouter un départ : trajet, date, heure, classe, places et prix ; publié ou enregistré en brouillon
export function EcranNouveauDepart() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const agence = useAgence();
  const creation = useCreerDepart();
  const verifiee = agence.data?.statut === "verifiee";
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaDepart),
    defaultValues: {
      villeDepart: agence.data?.villeSiege ?? "", // Le plus souvent, le départ part de la ville du siège
      villeArrivee: "",
      date: "",
      heure: "",
      classe: "Standard",
      places: 70,
      prix: "",
    } satisfies ValeursDepart,
    mode: "onTouched",
  });

  const enregistrer = (statut: StatutDepart) =>
    handleSubmit((valeurs) =>
      creation.mutate(
        { valeurs, statut },
        { onSuccess: () => (router.canGoBack() ? router.back() : router.replace("/departs")) },
      ),
    )();

  return (
    <Ecran defilement>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
          <Retour repli="/tableau-de-bord" />
          <View style={{ gap: espacements.xs }}>
            <Texte variante="titre" accessibilityRole="header">
              Ajouter un départ
            </Texte>
            <Texte couleur="texteSecondaire">Renseignez le trajet, les places et le prix.</Texte>
          </View>

          <ChampFormulaire
            control={control}
            nom="villeDepart"
            etiquette="Ville de départ"
            placeholder="Ex : Douala"
            autoCapitalize="words"
          />
          <ChampFormulaire
            control={control}
            nom="villeArrivee"
            etiquette="Ville d'arrivée"
            placeholder="Ex : Yaoundé"
            autoCapitalize="words"
          />
          <View style={{ flexDirection: "row", gap: espacements.m }}>
            <View style={{ flex: 1 }}>
              <ChampFormulaire
                control={control}
                nom="date"
                etiquette="Date"
                placeholder="JJ/MM/AAAA"
                keyboardType="numbers-and-punctuation"
              />
            </View>
            <View style={{ flex: 1 }}>
              <ChampFormulaire
                control={control}
                nom="heure"
                etiquette="Heure"
                placeholder="07:30"
                keyboardType="numbers-and-punctuation"
              />
            </View>
          </View>

          <Controller
            control={control}
            name="classe"
            render={({ field }) => (
              <View style={{ gap: espacements.xs }}>
                <Texte variante="legende" couleur="texteSecondaire">
                  Classe
                </Texte>
                <View style={{ flexDirection: "row", gap: espacements.m }}>
                  {CLASSES.map((classe) => {
                    const actif = field.value === classe;
                    return (
                      <Pressable
                        key={classe}
                        onPress={() => field.onChange(classe)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: actif }}
                        style={{
                          flex: 1,
                          minHeight: 48,
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: rayons.moyen,
                          borderWidth: 1.5,
                          borderColor: palette.primaire,
                          backgroundColor: actif ? palette.primaire : palette.fond,
                        }}
                      >
                        <Texte variante="libelle" couleur={actif ? "surPrimaire" : "texte"}>
                          {classe}
                        </Texte>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          />

          <Controller
            control={control}
            name="places"
            render={({ field, fieldState }) => (
              <View style={{ gap: espacements.xs }}>
                <Texte variante="legende" couleur="texteSecondaire">
                  Places disponibles
                </Texte>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: espacements.s,
                    borderRadius: rayons.moyen,
                    backgroundColor: palette.fondCarte,
                  }}
                >
                  <Pressable
                    onPress={() => field.onChange(Math.max(PLACES_MIN, field.value - 1))}
                    accessibilityRole="button"
                    accessibilityLabel="Retirer une place"
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: rayons.pilule,
                      borderWidth: 1.5,
                      borderColor: palette.primaire,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="remove" size={22} color={palette.primaire} />
                  </Pressable>
                  <Texte variante="sousTitreGras" accessibilityLiveRegion="polite">
                    {field.value}
                  </Texte>
                  <Pressable
                    onPress={() => field.onChange(Math.min(PLACES_MAX, field.value + 1))}
                    accessibilityRole="button"
                    accessibilityLabel="Ajouter une place"
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: rayons.pilule,
                      backgroundColor: palette.primaire,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="add" size={22} color={palette.surPrimaire} />
                  </Pressable>
                </View>
                {fieldState.error ? (
                  <Texte variante="legende" couleur="erreur">
                    {fieldState.error.message}
                  </Texte>
                ) : null}
              </View>
            )}
          />

          <ChampFormulaire
            control={control}
            nom="prix"
            etiquette="Prix par personne (FCFA)"
            placeholder="5000"
            keyboardType="number-pad"
          />

          {!verifiee ? (
            <Texte variante="legende" couleur="texteSecondaire" style={{ lineHeight: 18 }}>
              Votre agence n&apos;est pas encore vérifiée : vous pouvez enregistrer ce départ en brouillon, la publication viendra
              après la validation.
            </Texte>
          ) : null}
          {creation.error ? (
            <Texte variante="legende" couleur="erreur" accessibilityRole="alert">
              {messageErreur(creation.error)}
            </Texte>
          ) : null}
          <Bouton
            titre="Publier le départ"
            desactive={!verifiee || creation.isPending}
            onPress={() => void enregistrer("publie")}
          />
          <Bouton
            titre="Enregistrer en brouillon"
            type="secondaire"
            desactive={creation.isPending}
            onPress={() => void enregistrer("brouillon")}
          />
        </View>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
