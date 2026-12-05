import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Texte } from "@/composants/Texte";
import { couleursFixes } from "@/theme/couleursFixes";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import type { Billet } from "../types";

type Props = {
  billet: Billet;
  onDetail?: () => void;
};

// Billet à venir : bandeau bleu (agence, trajet), informations du voyage, e-ticket et QR code.
export function BilletAVenir({ billet, onDetail }: Props) {
  const { palette, espacements, rayons } = useTheme();

  return (
    <View
      style={{
        borderRadius: rayons.moyen,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: palette.bordure,
        backgroundColor: palette.fondCarte,
      }}
    >
      <View style={{ backgroundColor: palette.primaire, padding: espacements.m, gap: espacements.s }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.s }}>
            <Ionicons name="bus" size={18} color={palette.surPrimaire} />
            <Texte variante="libelle" couleur="surPrimaire">
              {billet.agence}
            </Texte>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: espacements.xs,
              paddingHorizontal: espacements.s,
              paddingVertical: 2,
              borderRadius: rayons.pilule,
              backgroundColor: palette.fond,
            }}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: couleursFixes.succes }} />
            <Texte variante="legendeGras">{billet.delai}</Texte>
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Texte variante="legende" couleur="surPrimaire">
              Départ
            </Texte>
            <Texte variante="titre" couleur="surPrimaire">
              {billet.depart}
            </Texte>
            <Texte variante="legende" couleur="surPrimaire">
              {billet.gareDepart}
            </Texte>
          </View>
          <View style={{ alignItems: "center", gap: espacements.xs }}>
            <Texte variante="legende" couleur="surPrimaire">
              {billet.classe}
            </Texte>
            <Ionicons name="arrow-forward" size={20} color={palette.surPrimaire} />
            <Texte variante="micro" couleur="surPrimaire">
              {billet.duree}
            </Texte>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Texte variante="legende" couleur="surPrimaire">
              Arrivée
            </Texte>
            <Texte variante="titre" couleur="surPrimaire">
              {billet.arrivee}
            </Texte>
            <Texte variante="legende" couleur="surPrimaire">
              {billet.gareArrivee}
            </Texte>
          </View>
        </View>
      </View>

      <View style={{ padding: espacements.m, gap: espacements.m }}>
        <View style={{ flexDirection: "row", gap: espacements.m }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Texte variante="legende" couleur="texteSecondaire">
              Date du voyage
            </Texte>
            <Texte variante="libelle">{billet.date}</Texte>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Texte variante="legende" couleur="texteSecondaire">
              Heure de départ
            </Texte>
            <Texte variante="libelle" couleur="primaire">
              {billet.heure}
              <Texte variante="legende" couleur="texteSecondaire">
                {` (${billet.embarquement})`}
              </Texte>
            </Texte>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: espacements.m }}>
          <View style={{ flex: 1, gap: espacements.xs }}>
            <Texte variante="legende" couleur="texteSecondaire">
              Place attribuée
            </Texte>
            <View style={{ padding: espacements.s, borderRadius: rayons.petit, backgroundColor: palette.teinte }}>
              <Texte variante="libelle" couleur="primaire">
                {billet.place}
              </Texte>
            </View>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Texte variante="legende" couleur="texteSecondaire">
              Prix & Règlement
            </Texte>
            <Texte variante="libelle">{formaterPrix(billet.prix)}</Texte>
            <Texte variante="legende" couleur="texteSecondaire">
              {`${billet.operateur} payé`}
            </Texte>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            padding: espacements.s,
            borderRadius: rayons.petit,
            backgroundColor: palette.surface,
          }}
        >
          <View>
            <Texte variante="legende" couleur="texteSecondaire">
              E-ticket N°
            </Texte>
            <Texte variante="libelle">{billet.numero}</Texte>
          </View>
          <View
            style={{
              paddingHorizontal: espacements.s,
              paddingVertical: espacements.xs,
              borderRadius: rayons.petit,
              backgroundColor: palette.teinte,
            }}
          >
            <Texte variante="legendeGras" couleur="primaire">
              Copier
            </Texte>
          </View>
        </View>

        <View
          style={{
            alignItems: "center",
            gap: espacements.s,
            padding: espacements.m,
            borderRadius: rayons.moyen,
            backgroundColor: palette.fond,
          }}
        >
          <Ionicons name="qr-code" size={120} color={palette.texte} accessibilityLabel="QR code du billet" />
          <Texte variante="legende" couleur="texteSecondaire" style={{ textAlign: "center" }}>
            {"Présentez ce QR code à l'embarquement à l'agence "}
            <Texte variante="legendeGras">{billet.agence}</Texte>
          </Texte>
        </View>

        <View style={{ flexDirection: "row", gap: espacements.s }}>
          <Bouton
            titre="Télécharger PDF"
            type="tertiaire"
            icone="download-outline"
            style={{ flex: 1 }}
            onPress={() => undefined}
          />
          <Bouton
            titre="Départ & Agence"
            type="tertiaire"
            icone="location-outline"
            style={{ flex: 1 }}
            onPress={onDetail ?? (() => undefined)}
          />
        </View>
      </View>
    </View>
  );
}
