import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useForm } from "react-hook-form"; // Gestion du formulaire
import { Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { ChampSaisie } from "@/composants/ChampSaisie";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { messageErreur } from "@/utils/messageErreur";
import { useModifierAgence } from "../hooks/useAgence";
import { schemaAgence } from "../schemas";
import type { Agence } from "../types";

type Props = {
  agence: Agence;
  surTermine: () => void; // Appelé quand les informations sont enregistrées
  surAnnuler?: () => void; // Absent à la première saisie : il n'y a rien à quitter
};

// Écran 18. Mon agence : les informations affichées aux voyageurs (première saisie ou modification)
export function FormulaireAgence({ agence, surTermine, surAnnuler }: Props) {
  const { palette, espacements, rayons } = useTheme();
  const modification = useModifierAgence(agence.id);
  const [villes, setVilles] = useState<readonly string[]>(agence.villesDesservies);
  const [ajout, setAjout] = useState<string | null>(null); // Texte de la ville en cours d'ajout, ou null si le champ est fermé
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaAgence),
    defaultValues: {
      nom: agence.nom,
      villeSiege: agence.villeSiege,
      adresse: agence.adresse,
      telephone: agence.telephone,
      description: agence.description,
    },
    mode: "onTouched",
  });

  const validerAjout = () => {
    const ville = (ajout ?? "").trim();
    if (ville.length >= 2 && !villes.some((v) => v.toLowerCase() === ville.toLowerCase())) setVilles([...villes, ville]);
    setAjout(null);
  };

  return (
    <View style={{ gap: espacements.m }}>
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
          <Ionicons name="business-outline" size={44} color={palette.primaire} />
        </View>
        <Texte variante="legende" couleur="texteSecondaire">
          Le logo de l&apos;agence sera bientôt disponible.
        </Texte>
      </View>

      <ChampFormulaire control={control} nom="nom" etiquette="Nom de l'agence" autoCapitalize="words" />
      <ChampFormulaire control={control} nom="villeSiege" etiquette="Ville du siège" autoCapitalize="words" />
      <ChampFormulaire
        control={control}
        nom="adresse"
        etiquette="Adresse de l'agence"
        placeholder="Ex : Rue Joss, Bonanjo"
        autoCapitalize="sentences"
      />
      <ChampFormulaire
        control={control}
        nom="telephone"
        etiquette="Téléphone"
        placeholder="6XX XX XX XX"
        keyboardType="phone-pad"
      />
      <ChampFormulaire
        control={control}
        nom="description"
        etiquette="Description courte"
        placeholder="Présentez votre agence en une phrase"
        autoCapitalize="sentences"
      />

      <View style={{ gap: espacements.s }}>
        <Texte variante="libelle">Villes desservies</Texte>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espacements.s }}>
          {villes.map((ville) => (
            <Pressable
              key={ville}
              onPress={() => setVilles(villes.filter((v) => v !== ville))}
              accessibilityRole="button"
              accessibilityLabel={`Retirer ${ville}`}
              hitSlop={4}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espacements.xs,
                paddingHorizontal: espacements.m,
                minHeight: 36,
                borderRadius: rayons.pilule,
                backgroundColor: palette.teinte,
              }}
            >
              <Ionicons name="close" size={14} color={palette.primaireFonce} />
              <Texte variante="legendeGras" couleur="primaireFonce">
                {ville}
              </Texte>
            </Pressable>
          ))}
          {ajout === null ? (
            <Pressable
              onPress={() => setAjout("")}
              accessibilityRole="button"
              accessibilityLabel="Ajouter une ville"
              hitSlop={4}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espacements.xs,
                paddingHorizontal: espacements.m,
                minHeight: 36,
                borderRadius: rayons.pilule,
                borderWidth: 1,
                borderColor: palette.primaire,
              }}
            >
              <Ionicons name="add" size={14} color={palette.primaire} />
              <Texte variante="legendeGras" couleur="primaire">
                Ajouter une ville
              </Texte>
            </Pressable>
          ) : null}
        </View>
        {ajout !== null ? (
          <View style={{ gap: espacements.s }}>
            <ChampSaisie
              etiquette="Nouvelle ville"
              etiquetteMasquee
              valeur={ajout}
              onChangeText={setAjout}
              placeholder="Ex : Bafoussam"
              autoCapitalize="words"
            />
            <Bouton titre="Ajouter" type="secondaire" taille="petite" onPress={validerAjout} />
          </View>
        ) : null}
      </View>

      {modification.error ? (
        <Texte variante="legende" couleur="erreur" accessibilityRole="alert">
          {messageErreur(modification.error)}
        </Texte>
      ) : null}
      <Bouton
        titre="Enregistrer l'agence"
        desactive={modification.isPending}
        onPress={handleSubmit((valeurs) =>
          modification.mutate({ ...valeurs, villesDesservies: villes }, { onSuccess: surTermine }),
        )}
      />
      {surAnnuler ? <Bouton titre="Annuler" type="tertiaire" onPress={surAnnuler} /> : null}
    </View>
  );
}
