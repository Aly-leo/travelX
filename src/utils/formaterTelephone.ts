// Met un numéro de 9 chiffres en forme : "677123456" devient "+237 677 12 34 56", comme dans la maquette
export function formaterTelephone(numero: string): string {
  // Reçoit le numéro enregistré, sans espaces
  const chiffres = numero.replace(/\D/g, ""); // On ne garde que les chiffres
  if (chiffres.length !== 9) return numero; // Format inattendu : on l'affiche tel quel
  return `+237 ${chiffres.slice(0, 3)} ${chiffres.slice(3, 5)} ${chiffres.slice(5, 7)} ${chiffres.slice(7)}`; // 3 + 2 + 2 + 2 chiffres
}
