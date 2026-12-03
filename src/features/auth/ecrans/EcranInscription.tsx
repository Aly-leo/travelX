import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useState } from "react"; // État local : le pop-up de confirmation est-il affiché ?
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form"; // Gestion du formulaire
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { Ecran } from "@/composants/Ecran";
import { FenetreConfirmation } from "@/composants/FenetreConfirmation";
import { Lien } from "@/composants/Lien";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { BandeauInscription } from "../composants/BandeauInscription";
import { schemaInscription } from "../schemas";

// Écran 3. Inscription : bandeau, trois champs validés par le schéma, bouton en bas
export function EcranInscription() {
  const router = useRouter();
  const { espacements } = useTheme();
  const [prenom, setPrenom] = useState<string | null>(null); // Rempli quand le compte est créé : affiche le pop-up
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaInscription), // Validation par le schéma Zod
    defaultValues: { nom: "", telephone: "", motDePasse: "" }, // Tous les champs vides au départ
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });

  return (
    <Ecran defilement>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={{ gap: espacements.l }}>
          <Retour />

          <View style={{ gap: espacements.xs }}>
            <Texte variante="titre" accessibilityRole="header">
              Créer un compte
            </Texte>
            <Texte variante="corps" couleur="texteSecondaire">
              Rejoignez TravelX pour réserver vos trajets en quelques clics
            </Texte>
          </View>

          <BandeauInscription />

          <View style={{ gap: espacements.m }}>
            <ChampFormulaire
              control={control}
              nom="nom"
              etiquette="Nom complet"
              placeholder="Ex : Alyssa Bella"
              autoCapitalize="words"
            />
            <ChampFormulaire
              control={control}
              nom="telephone"
              etiquette="Numéro de téléphone"
              placeholder="6XX XX XX XX"
              keyboardType="phone-pad"
            />
            <ChampFormulaire
              control={control}
              nom="motDePasse"
              etiquette="Mot de passe"
              placeholder="8 caractères minimum"
              secureTextEntry
            />
          </View>

          <View style={{ gap: espacements.s }}>
            {/* handleSubmit valide d'abord ; le pop-up apparaît seulement si tout est juste */}
            <Bouton
              titre="Créer mon compte"
              onPress={handleSubmit((valeurs) => setPrenom(valeurs.nom.split(" ")[0] ?? valeurs.nom))}
            />
            <Lien introduction="Déjà un compte ?" titre="Se connecter" souligne onPress={() => router.replace("/connexion")} />
          </View>
        </View>
      </KeyboardAvoidingView>
      {/* Les onglets remplacent le groupe (auth) : une fois le pop-up fermé, Retour ne ramène pas à l'inscription */}
      <FenetreConfirmation
        visible={prenom !== null}
        titre="Compte créé !"
        message={`Bienvenue sur TravelX, ${prenom ?? ""}. Votre compte est prêt : vous pouvez réserver votre premier voyage.`}
        libelleBouton="Commencer"
        onFermer={() => router.replace("/accueil")}
      />
    </Ecran>
  );
}
