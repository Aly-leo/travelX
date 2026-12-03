// L'application identifie les utilisateurs par leur numéro de téléphone, mais Supabase exige un e-mail ou un SMS.
// Les SMS sont payants : on construit donc un e-mail technique à partir du numéro. L'utilisateur ne le voit jamais.
// Aucun message n'est envoyé à cette adresse, car l'option « Confirm email » est désactivée dans le projet Supabase.
const DOMAINE_TECHNIQUE = "travelx.app"; // Domaine propre à l'application ; jamais example.com ni test.com, que Supabase refuse

export function emailTechnique(telephone: string): string {
  // "677123456" devient "677123456@travelx.app"
  const chiffres = telephone.replace(/\D/g, ""); // On retire espaces et autres caractères : le même numéro donne toujours le même e-mail
  return `${chiffres}@${DOMAINE_TECHNIQUE}`; // Adresse unique par numéro
}

export function chiffresTelephone(telephone: string): string {
  // "677 12 34 56" devient "677123456"
  return telephone.replace(/\D/g, ""); // Forme enregistrée dans la table profils
}
