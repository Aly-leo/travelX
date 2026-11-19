import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Ecran } from "@/composants/Ecran";
import { Texte } from "@/composants/Texte";
import { Bouton } from "@/composants/Bouton";
import { ChampSaisie } from "@/composants/ChampSaisie";
import { Lien } from "@/composants/Lien";
import { useTheme } from "@/theme/useTheme";
import { BandeauInscription } from "../composants/BandeauInscription";
import { LienRetour } from "../composants/LienRetour";

const LONGUEUR_MIN_MOT_DE_PASSE = 8;

// Écran 3. Inscription
export function EcranInscription() {
  const router = useRouter();
  const { espacements } = useTheme();
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  // Valeurs dérivées : calculées à chaque rendu, sans useEffect.
  const motDePasseTropCourt = motDePasse.length >= 1 && motDePasse.length < LONGUEUR_MIN_MOT_DE_PASSE;
  const formulaireValide = nom.trim() !== "" && telephone.trim() !== "" && motDePasse.length >= LONGUEUR_MIN_MOT_DE_PASSE;

  return (
    <Ecran defilement>
      <View style={{ gap: espacements.l }}>
        <LienRetour />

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
          <ChampSaisie
            etiquette="Nom complet"
            valeur={nom}
            onChangeText={setNom}
            placeholder="Ex : Alyssa Bella"
            autoCapitalize="words"
          />
          <ChampSaisie
            etiquette="Numéro de téléphone"
            valeur={telephone}
            onChangeText={setTelephone}
            placeholder="6XX XX XX XX"
            keyboardType="phone-pad"
          />
          <ChampSaisie
            etiquette="Mot de passe"
            valeur={motDePasse}
            onChangeText={setMotDePasse}
            placeholder="8 caractères minimum"
            secureTextEntry
            erreur={motDePasseTropCourt ? "Le mot de passe doit contenir au moins 8 caractères" : undefined}
          />
        </View>

        <View style={{ gap: espacements.s }}>
          <Bouton titre="Créer mon compte" desactive={!formulaireValide} onPress={() => router.replace("/accueil")} />
          <Lien introduction="Déjà un compte ?" titre="Se connecter" souligne onPress={() => router.replace("/connexion")} />
        </View>
      </View>
    </Ecran>
  );
}
