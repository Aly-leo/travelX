// Couleurs qui restent identiques en mode clair et en mode sombre (logos, bandeaux, pastilles d'état) :
// elles ne passent donc pas par la palette. Seul endroit, avec tokens.ts, où une couleur s'écrit en hexadécimal.
export const couleursFixes = {
  // Bandeau « Mode démonstration » du Paiement
  bandeauFond: "#FFDBCF",
  bandeauTexte: "#390C00",
  // Logos provisoires des opérateurs Mobile Money
  mtn: "#FFCC00",
  mtnTexte: "#000000",
  orange: "#FF6600",
  orangeTexte: "#FFFFFF",
  // Pastilles de logo des agences
  agenceMvan: "#1D4ED8",
  agenceFinexs: "#D97706",
  agenceGeneral: "#047857",
  agenceTouristique: "#5B3FD4",
  // États : « Dans 2 jours », « Voyage effectué »
  succes: "#2E9E5B",
  // Texte blanc posé sur une couleur de marque
  surMarque: "#FFFFFF",
} as const;
