import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Bouton } from "@/composants/Bouton";
import { Photo } from "@/composants/Photo"; // Logo avec cache sur le disque (séance 6)
import { Texte } from "@/composants/Texte";
import { couleursFixes } from "@/theme/couleursFixes";
import { useTheme } from "@/theme/useTheme";
import { formaterPrix } from "@/utils/formaterPrix";
import type { Agence } from "../types";

type Props = {
  agence: Agence;
  onVoirDeparts: () => void;
};

// Carte d'une agence partenaire : identité, gares, lignes, équipements et accès à ses départs.
export function CarteAgence({ agence, onVoirDeparts }: Props) {
  const { palette, espacements, rayons } = useTheme();

  const carte = (
    <View
      style={{
        padding: espacements.m,
        gap: espacements.m,
        borderRadius: rayons.moyen,
        borderWidth: 1,
        borderColor: palette.bordure,
        backgroundColor: palette.fondCarte,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espacements.s }}>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: espacements.s }}>
          <Photo
            source={agence.logo ? { uri: agence.logo } : undefined}
            description={`Logo de ${agence.nom}`}
            style={{ width: 40, height: 40, borderRadius: rayons.moyen, backgroundColor: couleursFixes[agence.couleur] }}
            repli={<Ionicons name={agence.icone} size={20} color={couleursFixes.surMarque} />}
          />
          <View style={{ flex: 1 }}>
            <Texte variante="sousTitreGras">{agence.nom}</Texte>
            {agence.note !== undefined ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
                <Ionicons name="star" size={12} color={couleursFixes.agenceFinexs} />
                <Texte variante="legendeGras">{agence.note.toString().replace(".", ",")}</Texte>
                <Texte variante="legende" couleur="texteSecondaire">{`(${agence.avis ?? 0} avis)`}</Texte>
              </View>
            ) : null}
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espacements.xs,
            paddingHorizontal: espacements.s,
            paddingVertical: 2,
            borderRadius: rayons.pilule,
            backgroundColor: palette.teinte,
          }}
        >
          <Ionicons name={agence.badge.icone} size={12} color={palette.primaireFonce} />
          <Texte variante="legendeGras" couleur="primaireFonce">
            {agence.badge.libelle}
          </Texte>
        </View>
      </View>

      {agence.gares ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espacements.s,
            padding: espacements.s,
            borderRadius: rayons.petit,
            backgroundColor: palette.surface,
          }}
        >
          <Ionicons name="location-outline" size={14} color={palette.primaire} />
          <Texte variante="legende">{agence.gares}</Texte>
        </View>
      ) : null}

      {agence.lignes.map((ligne) => (
        <View
          key={ligne.id}
          style={{ padding: espacements.s, gap: 2, borderRadius: rayons.petit, backgroundColor: palette.fond }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Texte variante="libelle">{ligne.trajet}</Texte>
            {ligne.prixDes !== undefined ? (
              <Texte variante="libelle" couleur="primaire">{`dès ${formaterPrix(ligne.prixDes)}`}</Texte>
            ) : null}
          </View>
          {ligne.detail ? (
            <Texte variante="legende" couleur="texteSecondaire">
              {ligne.detail}
            </Texte>
          ) : null}
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacements.xs }}>
            <Ionicons name="time-outline" size={12} color={palette.texteSecondaire} />
            <Texte variante="legende" couleur="texteSecondaire" style={{ flex: 1 }}>
              {ligne.horaires}
            </Texte>
          </View>
        </View>
      ))}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espacements.s }}>
        {agence.equipements.map((equipement) => (
          <View
            key={equipement.libelle}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: espacements.xs,
              paddingHorizontal: espacements.s,
              paddingVertical: espacements.xs,
              borderRadius: rayons.petit,
              backgroundColor: palette.surface,
            }}
          >
            <Ionicons name={equipement.icone} size={12} color={palette.primaire} />
            <Texte variante="legende" couleur="texteSecondaire">
              {equipement.libelle}
            </Texte>
          </View>
        ))}
      </View>

      <Bouton titre="Voir les départs" icone="arrow-forward" iconeApres onPress={onVoirDeparts} />
    </View>
  );

  // Pas de rôle « bouton » sur la carte : elle contient déjà « Voir les départs », et deux boutons imbriqués posent problème sur le web
  return (
    <Pressable onPress={onVoirDeparts} accessible={false} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
      {carte}
    </Pressable>
  );
}
