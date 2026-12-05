import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form"; // Gestion du formulaire
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { Ecran } from "@/composants/Ecran";
import { IndicateurEtapes } from "@/composants/IndicateurEtapes";
import { Lien } from "@/composants/Lien";
import { Retour } from "@/composants/Retour";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { useInscriptionAgence } from "../hooks/useAuth"; // Envoi de l'inscription à Supabase
import { schemaInscriptionAgence } from "../schemas";

// Écran 14. Inscription agence (étape 1 sur 3) : le compte est créé, puis l'espace agence propose les documents
export function EcranInscriptionAgence() {
  const router = useRouter();
  const { espacements } = useTheme();
  const inscription = useInscriptionAgence(); // mutate pour envoyer, isPending pendant l'envoi, error en cas d'échec
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaInscriptionAgence),
    defaultValues: { nom: "", emailPro: "", telephone: "", villeSiege: "", motDePasse: "" },
    mode: "onTouched",
  });

  return (
    <Ecran defilement>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={{ gap: espacements.m }}>
          <Retour />
          <IndicateurEtapes etape={1} libelle="Compte" />

          <View style={{ gap: espacements.xs }}>
            <Texte variante="titre" accessibilityRole="header">
              Inscription agence
            </Texte>
            <Texte couleur="texteSecondaire">Créez le compte de votre agence de voyage.</Texte>
          </View>

          <View style={{ gap: espacements.m }}>
            <ChampFormulaire
              control={control}
              nom="nom"
              etiquette="Nom de l'agence"
              placeholder="Ex : Mvan Voyages"
              autoCapitalize="words"
            />
            <ChampFormulaire
              control={control}
              nom="emailPro"
              etiquette="E-mail professionnel"
              placeholder="agence@exemple.cm"
              keyboardType="email-address"
            />
            <ChampFormulaire
              control={control}
              nom="telephone"
              etiquette="Téléphone"
              placeholder="6XX XX XX XX"
              keyboardType="phone-pad"
              aide="Ce numéro sert d'identifiant de connexion."
            />
            <ChampFormulaire
              control={control}
              nom="villeSiege"
              etiquette="Ville du siège"
              placeholder="Ex : Douala"
              autoCapitalize="words"
            />
            <ChampFormulaire
              control={control}
              nom="motDePasse"
              etiquette="Mot de passe"
              placeholder="8 caractères minimum"
              secureTextEntry
            />
          </View>

          <View style={{ gap: espacements.s, paddingTop: espacements.s }}>
            {inscription.error ? (
              <Texte variante="legende" couleur="erreur" accessibilityRole="alert">
                {messageErreur(inscription.error)}
              </Texte>
            ) : null}
            {/* Compte créé : la session s'ouvre et le layout racine affiche l'espace agence, qui propose l'étape 2 */}
            <Bouton
              titre="Continuer"
              desactive={inscription.isPending}
              onPress={handleSubmit((valeurs) => inscription.mutate(valeurs))}
            />
            <Lien introduction="Déjà un compte ?" titre="Se connecter" souligne onPress={() => router.replace("/connexion")} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
