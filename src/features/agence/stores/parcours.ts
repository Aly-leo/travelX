import { create } from "zustand"; // Petit magasin d'état partagé

// État du parcours de l'agence qui n'a pas sa place sur le serveur
type EtatParcours = {
  verificationReportee: boolean; // Vrai quand l'agence a touché « Continuer plus tard » : l'espace ne la renvoie plus aux documents
};

export const useParcours = create<EtatParcours>()(() => ({ verificationReportee: false }));
