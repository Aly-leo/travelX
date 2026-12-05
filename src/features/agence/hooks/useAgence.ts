import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes et mutations
import { deconnecter, useSession } from "@/services/session"; // Utilisateur connecté et déconnexion
import {
  enregistrerDocument,
  lireAgence,
  listerDocuments,
  modifierAgence,
  soumettreVerification,
  type ModificationAgence,
} from "../depot";
import type { DocumentAgence, TypeDocument } from "../types";

// L'agence du compte connecté (null tant qu'elle n'est pas chargée)
export function useAgence() {
  const id = useSession((etat) => etat.utilisateur?.id);
  return useQuery({
    queryKey: ["agence", id],
    queryFn: () => lireAgence(id ?? ""),
    enabled: Boolean(id),
  });
}

// Écran 18. Mon agence : enregistrer les informations
export function useModifierAgence(agenceId: string) {
  const clientRequetes = useQueryClient();
  return useMutation({
    mutationFn: (valeurs: ModificationAgence) => modifierAgence(agenceId, valeurs),
    onSuccess: () => clientRequetes.invalidateQueries({ queryKey: ["agence"] }),
  });
}

// Les documents de vérification déjà envoyés
export function useDocuments(agenceId: string | undefined) {
  return useQuery({
    queryKey: ["agence", "documents", agenceId],
    queryFn: () => listerDocuments(agenceId ?? ""),
    enabled: Boolean(agenceId),
  });
}

// Fichiers proposés en mode test : la maquette simule l'envoi, aucun fichier n'est choisi ni transféré
const FICHIERS_TEST: Record<TypeDocument, { nomFichier: string; tailleOctets: number }> = {
  rccm: { nomFichier: "RCCM_agence.pdf", tailleOctets: 1_200_000 },
  piece_identite: { nomFichier: "CNI_gerant.jpg", tailleOctets: 2_400_000 },
};

export type EtatEnvoi = { progression: number; envoye: boolean; document: DocumentAgence | null };

// Simule l'envoi d'un document : une barre de progression de 0 à 100 %, puis l'enregistrement de la ligne du document
export function useEnvoiDocument(agenceId: string | undefined, type: TypeDocument, existant: DocumentAgence | undefined) {
  const clientRequetes = useQueryClient();
  const [progression, setProgression] = useState(0); // 0 à 100
  const minuteur = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const valeur = useRef(0); // Progression courante, lue par le minuteur sans attendre le prochain rendu
  useEffect(() => () => clearInterval(minuteur.current), []); // Arrête la simulation si l'écran se ferme

  const enregistrement = useMutation({
    mutationFn: (document: Omit<DocumentAgence, "statut">) => enregistrerDocument(agenceId ?? "", document),
    onSuccess: () => clientRequetes.invalidateQueries({ queryKey: ["agence", "documents"] }),
  });

  const demarrer = () => {
    if (!agenceId || existant || progression > 0) return;
    valeur.current = 5;
    setProgression(5);
    minuteur.current = setInterval(() => {
      valeur.current = Math.min(100, valeur.current + 12); // La barre avance de 12 % toutes les 250 ms
      setProgression(valeur.current);
      if (valeur.current === 100) {
        clearInterval(minuteur.current);
        enregistrement.mutate({ type, ...FICHIERS_TEST[type] }); // Fin de l'envoi simulé : la ligne du document est enregistrée
      }
    }, 250);
  };

  const envoye = Boolean(existant) || (progression === 100 && enregistrement.isSuccess);
  return {
    progression: existant ? 100 : progression,
    envoye,
    erreur: enregistrement.error,
    fichier: existant ?? { type, ...FICHIERS_TEST[type], statut: "envoye" as const },
    demarrer,
  };
}

// Demande de validation : la base valide l'agence quand les 2 documents sont là
export function useSoumettreVerification() {
  const clientRequetes = useQueryClient();
  return useMutation({
    mutationFn: soumettreVerification,
    onSuccess: () =>
      Promise.all([
        clientRequetes.invalidateQueries({ queryKey: ["agence"] }), // Le statut devient « verifiee »
        clientRequetes.invalidateQueries({ queryKey: ["agences"] }), // L'agence apparaît dans l'onglet Agences des voyageurs
      ]),
  });
}

// Déconnexion de l'agence : aucune navigation ici, quand la session disparaît le layout racine affiche Bienvenue
export function useDeconnexionAgence() {
  return useMutation({ mutationFn: deconnecter });
}
