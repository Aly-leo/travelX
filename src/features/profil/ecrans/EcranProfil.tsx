import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Appearance, Pressable, Switch, View } from "react-native";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { Texte } from "@/composants/Texte";
import { useTheme } from "@/theme/useTheme";
import { ChoixTheme, type ModeTheme } from "../composants/ChoixTheme";
import { LigneProfil } from "../composants/LigneProfil";
import { useUtilisateur } from "../hooks/useUtilisateur";

// Écran 8. Profil : carte de l'utilisateur, réglages, déconnexion
export function EcranProfil() {
  const router = useRouter();
  const utilisateur = useUtilisateur();
  const { palette, espacements, rayons } = useTheme();
  const [modeTheme, setModeTheme] = useState<ModeTheme>("systeme");
  const [notifications, setNotifications] = useState(true);

  // « Système » rend la main au réglage du téléphone ; les deux autres choix forcent le thème.
  const choisirTheme = (mode: ModeTheme) => {
    setModeTheme(mode);
    Appearance.setColorScheme(mode === "systeme" ? "unspecified" : mode === "clair" ? "light" : "dark");
  };

  const chevron = <Ionicons name="chevron-forward" size={18} color={palette.texteSecondaire} />;
  const carte = { borderRadius: rayons.moyen, borderWidth: 1, borderColor: palette.bordure, backgroundColor: palette.fond };
  const pastille = { paddingHorizontal: espacements.s, paddingVertical: 2, borderRadius: rayons.pilule };

  return (
    <EcranOnglet sousTitre="Profil" defilement>
      <View style={{ gap: espacements.m, paddingBottom: espacements.l }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Texte variante="titre" accessibilityRole="header">
            Profil
          </Texte>
          <View
            accessibilityRole="button"
            accessibilityLabel="Modifier le profil"
            style={{
              width: 40,
              height: 40,
              borderRadius: rayons.pilule,
              backgroundColor: palette.surface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="pencil" size={16} color={palette.texteSecondaire} />
          </View>
        </View>

        <View style={[carte, { padding: espacements.m, gap: espacements.m }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.m }}>
            <View>
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: rayons.pilule,
                  backgroundColor: palette.primaire,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Texte variante="sousTitreGras" couleur="surPrimaire">
                  {utilisateur.initiales}
                </Texte>
              </View>
              <View
                style={{
                  position: "absolute",
                  right: -2,
                  bottom: -2,
                  width: 20,
                  height: 20,
                  borderRadius: rayons.pilule,
                  backgroundColor: palette.primaireFonce,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: palette.fond,
                }}
              >
                <Ionicons name="checkmark" size={10} color={palette.surPrimaire} />
              </View>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Texte variante="sousTitre">{utilisateur.nom}</Texte>
              <Texte variante="legende" couleur="texteSecondaire">
                {utilisateur.telephone}
              </Texte>
              <View
                style={[
                  pastille,
                  {
                    alignSelf: "flex-start",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: espacements.xs,
                    marginTop: espacements.xs,
                    backgroundColor: palette.teinte,
                  },
                ]}
              >
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette.primaire }} />
                <Texte variante="legendeGras" couleur="primaireFonce">
                  {utilisateur.statut}
                </Texte>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: espacements.s }}>
            {[
              { valeur: utilisateur.trajets, libelle: "Trajets" },
              { valeur: utilisateur.agences, libelle: "Agences" },
              { valeur: utilisateur.avis, libelle: "Avis" },
            ].map((stat) => (
              <View
                key={stat.libelle}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: espacements.s,
                  borderRadius: rayons.petit,
                  backgroundColor: palette.surface,
                }}
              >
                <Texte variante="sousTitreGras" couleur="primaireFonce">
                  {stat.valeur}
                </Texte>
                <Texte variante="legende" couleur="texteSecondaire">
                  {stat.libelle}
                </Texte>
              </View>
            ))}
          </View>
        </View>

        <View style={[carte, { overflow: "hidden" }]}>
          <LigneProfil
            icone="ticket-outline"
            libelle="Mes réservations"
            accent
            onPress={() => router.navigate("/billets")}
            droite={
              <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
                <View style={[pastille, { backgroundColor: palette.surface }]}>
                  <Texte variante="legende" couleur="texteSecondaire">{`${utilisateur.reservationsActives} actives`}</Texte>
                </View>
                {chevron}
              </View>
            }
          />
          <LigneProfil
            icone="language-outline"
            libelle="Langue"
            droite={
              <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
                <Texte variante="legendeGras" couleur="primaireFonce">
                  Français
                </Texte>
                {chevron}
              </View>
            }
            onPress={() => undefined}
          />
          <View style={{ padding: espacements.m, gap: espacements.s, borderBottomWidth: 1, borderBottomColor: palette.bordure }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.m }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: rayons.petit,
                  backgroundColor: palette.surface,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="color-palette-outline" size={20} color={palette.texteSecondaire} />
              </View>
              <Texte variante="corps">{"Thème d'affichage"}</Texte>
            </View>
            <ChoixTheme choisi={modeTheme} surChoix={choisirTheme} />
          </View>
          <LigneProfil
            icone="notifications-outline"
            libelle="Notifications"
            detail="Alertes retards & départs"
            droite={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ true: palette.primaireFonce, false: palette.bordure }}
                accessibilityLabel="Notifications"
              />
            }
          />
          <LigneProfil
            icone="headset-outline"
            libelle="Aide & Assistance agences"
            droite={chevron}
            onPress={() => undefined}
            separateur={false}
          />
        </View>

        <Pressable
          onPress={() => router.replace("/")}
          accessibilityRole="button"
          accessibilityLabel="Déconnexion"
          style={({ pressed }) => ({
            minHeight: 48,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: espacements.s,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons name="log-out-outline" size={20} color={palette.primaireFonce} />
          <Texte variante="libelle" couleur="primaireFonce">
            Déconnexion
          </Texte>
        </Pressable>

        <Texte variante="legende" couleur="texteSecondaire" style={{ textAlign: "center" }}>
          {utilisateur.version}
        </Texte>
      </View>
    </EcranOnglet>
  );
}
