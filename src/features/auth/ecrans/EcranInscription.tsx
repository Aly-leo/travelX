import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form"; // Gestion du formulaire
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { Ecran } from "@/composants/Ecran";
import { Lien } from "@/composants/Lien";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { BandeauInscription } from "../composants/BandeauInscription";
import { useInscription } from "../hooks/useAuth"; // Envoi de l'inscription à Supabase
import { schemaInscription } from "../schemas";

// Écran 3. Inscription : bandeau, trois champs validés par le schéma, bouton en bas
export function EcranInscription() {
  const router = useRouter();
  const { espacements } = useTheme();
  const inscription = useInscription(); // mutate pour envoyer, isPending pendant l'envoi, error en cas d'échec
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
            {inscription.error ? (
              // Rendu conditionnel : message seulement en cas d'échec, juste au-dessus du bouton
              <Texte variante="legende" couleur="erreur" accessibilityRole="alert">
                {messageErreur(inscription.error)}
              </Texte>
            ) : null}
            {/* handleSubmit valide d'abord ; le compte est créé sur le serveur, puis le layout racine affiche les onglets */}
            <Bouton
              titre="Créer mon compte"
              desactive={inscription.isPending} // Désactivé pendant l'envoi : pas de compte créé deux fois
              onPress={handleSubmit((valeurs) => inscription.mutate(valeurs))}
            />
            <Lien introduction="Déjà un compte ?" titre="Se connecter" souligne onPress={() => router.replace("/connexion")} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
