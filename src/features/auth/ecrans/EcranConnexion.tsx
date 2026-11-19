import { useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Ecran } from "@/composants/Ecran";
import { Texte } from "@/composants/Texte";
import { Bouton } from "@/composants/Bouton";
import { ChampSaisie } from "@/composants/ChampSaisie";
import { Lien } from "@/composants/Lien";
import { useTheme } from "@/theme/useTheme";
import { LienRetour } from "../composants/LienRetour";
import { useClavierVisible } from "../hooks/useClavierVisible";

// Écran 2. Connexion
export function EcranConnexion() {
  const router = useRouter();
  const { palette, espacements, rayons } = useTheme();
  const clavierVisible = useClavierVisible();
  const [telephone, setTelephone] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  const formulaireVide = telephone.trim() === "" || motDePasse === "";

  return (
    <Ecran defilement>
      <View style={{ flex: 1, justifyContent: "space-between", gap: espacements.l }}>
        <View>
          <LienRetour variante="sousTitre" couleur="primaire" />

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: espacements.s,
              paddingTop: espacements.s,
              paddingBottom: espacements.xs,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: rayons.moyen,
                backgroundColor: palette.teinte,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="bus" size={20} color={palette.primaire} />
            </View>
            <Texte variante="sousTitreGras" couleur="primaire" style={{ letterSpacing: 0.9 }}>
              TRAVELX
            </Texte>
          </View>

          <View style={{ paddingTop: espacements.xs, paddingBottom: espacements.l }}>
            <Texte variante="titre" accessibilityRole="header">
              Connexion
            </Texte>
            <Texte variante="corps" couleur="texteSecondaire" style={{ paddingTop: espacements.xs }}>
              Accédez à vos billets et réservations TravelX
            </Texte>
          </View>

          <View style={{ gap: espacements.m }}>
            <ChampSaisie
              etiquette="Numéro de téléphone"
              valeur={telephone}
              onChangeText={setTelephone}
              placeholder="6XX XX XX XX"
              keyboardType="phone-pad"
            />
            <View>
              <ChampSaisie
                etiquette="Mot de passe"
                valeur={motDePasse}
                onChangeText={setMotDePasse}
                placeholder="Votre mot de passe"
                secureTextEntry
              />
              <Pressable
                onPress={() => router.push("/mot-de-passe-oublie")}
                hitSlop={12}
                accessibilityRole="link"
                accessibilityLabel="Mot de passe oublié ?"
                style={{ alignSelf: "flex-end", paddingVertical: espacements.xs, marginTop: espacements.xs }}
              >
                <Texte variante="legende" couleur="primaire">
                  Mot de passe oublié ?
                </Texte>
              </Pressable>
            </View>
          </View>

          <View
            style={{
              marginTop: espacements.m,
              paddingVertical: espacements.s,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: espacements.xs,
              borderRadius: rayons.moyen,
              backgroundColor: palette.surface,
            }}
          >
            <Ionicons name="finger-print" size={16} color={palette.texteSecondaire} />
            <Texte variante="legende" couleur="texteSecondaire">
              Connexion rapide avec empreinte
            </Texte>
          </View>

          <View style={{ paddingTop: espacements.m }}>
            <Bouton
              titre="Se connecter"
              icone="arrow-forward"
              iconeApres
              desactive={formulaireVide}
              onPress={() => router.replace("/accueil")}
            />
          </View>
        </View>

        <View style={{ alignItems: "center", paddingVertical: espacements.s }}>
          {clavierVisible ? null : (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espacements.xs,
                opacity: 0.8,
                paddingBottom: espacements.s,
              }}
            >
              <Ionicons name="shield-checkmark" size={13} color={palette.texteSecondaire} />
              <Texte variante="legende" couleur="texteSecondaire">
                Transactions sécurisées TravelX
              </Texte>
            </View>
          )}
          <Lien introduction="Pas de compte ?" titre="Créer un compte" onPress={() => router.push("/inscription")} />
        </View>
      </View>
    </Ecran>
  );
}
