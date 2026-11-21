import { useState } from "react"; // État local : le code a-t-il été envoyé ?
import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form"; // Gestion du formulaire
import { KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { ChampFormulaire } from "@/composants/ChampFormulaire";
import { Ecran } from "@/composants/Ecran";
import { EnTeteParcours } from "@/composants/EnTeteParcours";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { schemaRecuperation } from "../schemas";

// Écran 12. Mot de passe oublié : le numéro reçoit un code de réinitialisation à 6 chiffres par SMS
export function EcranMotDePasseOublie() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const [envoye, setEnvoye] = useState(false);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaRecuperation), // Validation par le schéma Zod
    defaultValues: { telephone: "" },
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });

  // Le vrai envoi du SMS arrive avec le serveur (séance 5) : ici on confirme seulement à l'écran
  const envoyer = handleSubmit(() => setEnvoye(true));

  const retourConnexion = () => (router.canGoBack() ? router.back() : router.replace("/connexion"));

  return (
    <View style={{ flex: 1, backgroundColor: palette.fondEcran }}>
      <EnTeteParcours titre="Réinitialisation" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <Ecran fond="fondEcran" bords={["bottom"]} defilement>
          <View style={{ gap: espacements.l, paddingTop: espacements.m }}>
            <View style={{ alignItems: "center" }}>
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: rayons.pilule,
                  backgroundColor: palette.teinte,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: rayons.pilule,
                    backgroundColor: palette.primaire,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="lock-closed" size={24} color={palette.surPrimaire} />
                </View>
                <View
                  style={{
                    position: "absolute",
                    right: -4,
                    bottom: -4,
                    width: 28,
                    height: 28,
                    borderRadius: rayons.pilule,
                    backgroundColor: palette.fond,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: palette.bordure,
                  }}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={14} color={palette.primaire} />
                </View>
              </View>
            </View>

            <View style={{ alignItems: "center", gap: espacements.xs }}>
              <Texte variante="titre" accessibilityRole="header" style={{ textAlign: "center" }}>
                Mot de passe oublié
              </Texte>
              <Texte couleur="texteSecondaire" style={{ textAlign: "center" }}>
                Entrez votre numéro de téléphone pour recevoir un code de réinitialisation par SMS.
              </Texte>
            </View>

            <View style={{ gap: espacements.m }}>
              <View style={{ gap: espacements.xs }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Texte variante="libelle">Numéro de téléphone</Texte>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                    <Ionicons name="shield-checkmark-outline" size={13} color={palette.primaireFonce} />
                    <Texte variante="legende" couleur="primaireFonce">
                      Sécurisé
                    </Texte>
                  </View>
                </View>
                <ChampFormulaire
                  control={control}
                  nom="telephone"
                  etiquette="Numéro de téléphone"
                  etiquetteMasquee
                  placeholder="6XX XX XX XX"
                  keyboardType="phone-pad"
                  aide="Un code à 6 chiffres vous sera envoyé par SMS pour réinitialiser votre accès."
                />
              </View>

              {envoye ? (
                <View
                  accessibilityRole="alert"
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: espacements.s,
                    padding: espacements.s,
                    borderRadius: rayons.moyen,
                    backgroundColor: palette.teinte,
                  }}
                >
                  <Ionicons name="checkmark-circle" size={20} color={palette.primaire} />
                  <Texte variante="legende" style={{ flex: 1 }}>
                    Code envoyé ! Vous le recevrez par SMS dans quelques instants.
                  </Texte>
                </View>
              ) : null}

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: espacements.m,
                  padding: espacements.m,
                  borderRadius: rayons.moyen,
                  backgroundColor: palette.fondCarte,
                }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: rayons.petit,
                    backgroundColor: palette.fond,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="shield-outline" size={16} color={palette.primaire} />
                </View>
                <View style={{ flex: 1 }}>
                  <Texte variante="libelle">Authentification protégée</Texte>
                  <Texte variante="legende" couleur="texteSecondaire">
                    {"Aucun frais supplémentaire ne sera appliqué pour l'envoi du SMS."}
                  </Texte>
                </View>
              </View>
            </View>

            <View style={{ gap: espacements.s, paddingTop: espacements.m }}>
              {/* handleSubmit valide le numéro avant d'envoyer */}
              <Bouton
                titre={envoye ? "Renvoyer le code" : "Envoyer le code"}
                icone="arrow-forward"
                iconeApres
                onPress={envoyer}
              />
              <Pressable
                onPress={retourConnexion}
                accessibilityRole="link"
                accessibilityLabel="Retour à la connexion"
                style={{
                  minHeight: 48,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: espacements.s,
                }}
              >
                <Ionicons name="arrow-back" size={16} color={palette.primaire} />
                <Texte variante="libelle" couleur="primaire">
                  Retour à la connexion
                </Texte>
              </Pressable>
            </View>

            <View
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: espacements.s, opacity: 0.5 }}
            >
              <View style={{ width: 32, height: 4, borderRadius: 2, backgroundColor: palette.bordure }} />
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: palette.contourChamp }} />
              <View style={{ width: 32, height: 4, borderRadius: 2, backgroundColor: palette.bordure }} />
            </View>
          </View>
        </Ecran>
      </KeyboardAvoidingView>
    </View>
  );
}
