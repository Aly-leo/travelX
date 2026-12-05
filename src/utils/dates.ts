// Dates saisies et affichées en français. Les écrans de l'agence saisissent « 12/12/2026 » ; la base garde une vraie date.
const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

// « 12/12/2026 » devient une date ; null si le texte n'est pas une date qui existe (« 31/02/2026 » est refusée)
export function analyserDate(texte: string): Date | null {
  const morceaux = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texte.trim());
  if (!morceaux) return null;
  const jour = Number(morceaux[1]);
  const mois = Number(morceaux[2]);
  const annee = Number(morceaux[3]);
  const date = new Date(annee, mois - 1, jour);
  const existe = date.getFullYear() === annee && date.getMonth() === mois - 1 && date.getDate() === jour;
  return existe ? date : null;
}

// Date vers la forme enregistrée dans la colonne date_depart : « 2026-12-12 »
export function dateIso(date: Date): string {
  const deux = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
}

// « Samedi 12 décembre » : forme de la colonne jour, celle que les voyageurs voient dans les cartes de l'Accueil
export function jourComplet(date: Date): string {
  return `${JOURS[date.getDay()]} ${date.getDate()} ${MOIS[date.getMonth()]}`;
}

// « Sam 12 déc » : forme courte des cartes de l'espace agence
export function jourCourt(date: Date): string {
  return `${JOURS[date.getDay()]?.slice(0, 3)} ${date.getDate()} ${MOIS[date.getMonth()]?.slice(0, 3)}`;
}

// « 2026-12-12 » (colonne date_depart) vers une date locale, sans décalage de fuseau
export function depuisDateIso(texte: string): Date {
  const [annee, mois, jour] = texte.split("-").map(Number);
  return new Date(annee ?? 1970, (mois ?? 1) - 1, jour ?? 1);
}

// Minuit du jour donné : sert à comparer des dates sans tenir compte de l'heure
export function debutDeJour(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
