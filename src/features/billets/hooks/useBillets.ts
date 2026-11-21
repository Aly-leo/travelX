import { useState } from "react";
import { listerBillets } from "../depot";
import type { StatutBillet } from "../types";

// Hook de l'onglet Billets : l'onglet choisi (À venir / Passés) et la liste correspondante.
export function useBillets() {
  const [statut, setStatut] = useState<StatutBillet>("avenir");

  return {
    statut,
    setStatut,
    billets: listerBillets(statut),
    nombreAVenir: listerBillets("avenir").length,
    nombrePasses: listerBillets("termine").length,
  };
}
