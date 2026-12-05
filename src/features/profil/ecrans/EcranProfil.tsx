import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Appearance, Pressable, Switch, View } from "react-native";
import { EcranOnglet } from "@/composants/EcranOnglet";
import { Photo } from "@/composants/Photo"; // Photo avec cache sur le disque (séance 6)
import { Texte } from "@/composants/Texte";
import { useEnLigne } from "@/services/reseau"; // Un envoi de fichier demande une connexion
import { useTheme } from "@/theme/useTheme";
import { ChoixTheme, type ModeTheme } from "@/composants/ChoixTheme";
import { LigneProfil } from "../composants/LigneProfil";
import { formaterTelephone } from "@/utils/formaterTelephone"; // "677123456" devient "+237 677 12 34 56"
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { useChangerAvatar, useDeconnexion, useProfil } from "../hooks/useProfil"; // Profil lu sur le serveur, photo et déconnexion

// Écran 8. Profil : carte de l'utilisateur, réglages, déconnexion
export function EcranProfil() {
  const router = useRouter();
  const { profil, erreur } = useProfil(); // Profil de l'utilisateur connecté, ou null pendant le chargement
  const deconnexion = useDeconnexion(); // mutate pour se déconnecter
  const avatar = useChangerAvatar(); // mutate ouvre la galerie puis envoie la photo choisie
  const enLigne = useEnLigne();
  const utilisateur = {
    // Valeurs affichées : vides tant que le profil n'est pas chargé
    initiales: profil?.initiales ?? "",
    nom: profil?.nom ?? "",
    telephone: profil ? formaterTelephone(profil.telephone) : "",
    statut: profil?.statut ?? "",
    trajets: profil?.trajets ?? 0,
    agences: profil?.agences ?? 0,
    avis: 0,
    reservationsActives: profil?.trajets ?? 0,
    version: profil?.version ?? "",
  };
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
            <Pressable
              onPress={() => avatar.mutate()}
              disabled={avatar.isPending || !enLigne} // Hors ligne : l'import d'une photo demande une connexion
              accessibilityRole="button"
              accessibilityLabel="Changer la photo de profil"
              accessibilityState={{ disabled: avatar.isPending || !enLigne }}
            >
              <Photo
                source={profil?.avatar ? { uri: profil.avatar } : undefined}
                description="Photo de profil"
                style={{ width: 64, height: 64, borderRadius: rayons.pilule, backgroundColor: palette.primaire }}
                repli={
                  <Texte variante="sousTitreGras" couleur="surPrimaire">
                    {utilisateur.initiales}
                  </Texte>
                }
              />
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
                <Ionicons name={avatar.isPending ? "hourglass-outline" : "camera"} size={10} color={palette.surPrimaire} />
              </View>
            </Pressable>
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

        {erreur || deconnexion.error || avatar.error ? (
          <Texte variante="legende" couleur="erreur" style={{ textAlign: "center" }} accessibilityRole="alert">
            {messageErreur(erreur ?? deconnexion.error ?? avatar.error)}
          </Texte>
        ) : null}

        <Pressable
          onPress={() => deconnexion.mutate()} // Session fermée : le layout racine affiche l'écran Bienvenue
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
