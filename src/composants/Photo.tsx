import type { ReactNode } from "react";
import { Image } from "expo-image"; // Composant d'image rapide d'Expo, avec cache sur le disque (séance 6)
import { View } from "react-native";

// Une photo : image de l'application (require) ou adresse Web (Supabase Storage)
export type SourcePhoto = number | { uri: string };

type CadrePhoto = { width?: number; height?: number; borderRadius?: number; backgroundColor?: string }; // Taille, arrondi et couleur de fond

type Props = {
  source?: SourcePhoto; // Absente tant que la photo n'existe pas (pas de logo, pas de photo de profil)
  repli?: ReactNode; // Ce qui s'affiche à la place : initiales, icône...
  style: CadrePhoto;
  description?: string; // Texte lu par les lecteurs d'écran
};

// Composant Photo : la vraie photo quand elle existe, sinon le repli (partagé par les cartes, le Profil et l'espace agence)
export function Photo({ source, repli, style, description }: Props) {
  if (!source)
    return <View style={[style, { alignItems: "center", justifyContent: "center", overflow: "hidden" }]}>{repli}</View>;

  return (
    <Image
      source={source} // Image de l'application, ou adresse de la photo dans Supabase Storage
      style={style}
      alt={description} // Description pour l'accessibilité
      contentFit="cover" // La photo remplit le cadre sans être déformée ; les bords qui dépassent sont coupés
      transition={200} // Fondu de 200 ms quand la photo arrive
      cachePolicy="memory-disk" // Gardée en mémoire et sur le disque : la photo reste visible hors ligne
      recyclingKey={typeof source === "number" ? String(source) : source.uri} // Dans une FlashList, la cellule recyclée n'affiche pas un instant l'ancienne photo
    />
  );
}
