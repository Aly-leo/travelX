import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import { Bouton } from "./Bouton";
import { Photo, type SourcePhoto } from "./Photo"; // Photo avec cache sur le disque (séance 6)
import { Texte } from "./Texte";

type NomIcone = keyof typeof Ionicons.glyphMap;

export type InfoCarte = {
  icone: NomIcone;
  texte: string;
  // Information d'alerte (ex. « Complet »), affichée avec la couleur d'erreur.
  alerte?: boolean;
};

type Props = {
  image: SourcePhoto; // Image de l'agence : fichier de l'application ou logo envoyé par l'agence
  surtitre: string;
  badge?: NomIcone;
  titre: string;
  prix: number;
  mention: string;
  infos: InfoCarte[];
  actionTitre: string;
  onAction: () => void;
  actionDesactivee?: boolean;
  // Facultatif : rend toute la carte touchable (la carte ouvre le Détail).
  onPress?: () => void;
};

// Carte horizontale de la maquette : photo, surtitre (+ badge), titre, prix et mention,
// pastilles d'information et bouton d'action.
export function Carte({
  image,
  surtitre,
  badge,
  titre,
  prix,
  mention,
  infos,
  actionTitre,
  onAction,
  actionDesactivee = false,
  onPress,
}: Props) {
  const { palette, espacements, rayons } = useTheme();

  const carte = (
    <View
      style={{
        padding: 12,
        gap: 10,
        borderRadius: rayons.moyen,
        borderWidth: 1,
        borderColor: palette.bordure,
        backgroundColor: palette.fondCarte,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espacements.s }}>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Photo
            source={image}
            description={surtitre}
            style={{ width: 40, height: 40, borderRadius: rayons.petit, backgroundColor: palette.surface }}
          />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
              <Texte variante="legendeGras" couleur="texteSecondaire" numberOfLines={1} style={{ flexShrink: 1 }}>
                {surtitre}
              </Texte>
              {badge ? <Ionicons name={badge} size={12} color={palette.primaire} /> : null}
            </View>
            <Texte variante="libelle" numberOfLines={1}>
              {titre}
            </Texte>
          </View>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Texte variante="sousTitreGras" couleur="primaireFonce">
            {formaterPrix(prix)}
          </Texte>
          <Texte variante="micro" couleur="texteSecondaire">
            {mention}
          </Texte>
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: espacements.xs }}>
        <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 6, paddingRight: espacements.s }}>
          {infos.map((info) => (
            <View
              key={info.texte}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espacements.xs,
                paddingHorizontal: espacements.s,
                paddingVertical: espacements.xs,
                borderRadius: rayons.pilule,
                backgroundColor: palette.teinte,
              }}
            >
              <Ionicons name={info.icone} size={12} color={info.alerte ? palette.erreur : palette.primaireFonce} />
              <Texte variante="legende" couleur={info.alerte ? "erreur" : "primaireFonce"}>
                {info.texte}
              </Texte>
            </View>
          ))}
        </View>
        <Bouton titre={actionTitre} onPress={onAction} desactive={actionDesactivee} taille="petite" />
      </View>
    </View>
  );

  if (!onPress) return carte;

  return (
    // Pas de rôle « bouton » ici : la carte contient déjà un bouton, et deux boutons imbriqués posent problème sur le web
    <Pressable
      onPress={onPress}
      accessible={false}
      accessibilityLabel={`${surtitre}, ${titre}, ${formaterPrix(prix)}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
    >
      {carte}
    </Pressable>
  );
}
