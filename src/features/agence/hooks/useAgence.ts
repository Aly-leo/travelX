import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes et mutations
import { choisirImage } from "@/services/photos"; // Choix d'une image dans la galerie (séance 6)
import { deconnecter, useSession } from "@/services/session"; // Utilisateur connecté et déconnexion
import {
  changerLogo,
  envoyerDocument,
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

// Envoi d'un document de vérification : choix d'une photo dans la galerie, envoi dans le dossier privé, puis enregistrement
export function useEnvoiDocument(agenceId: string | undefined, type: TypeDocument, existant: DocumentAgence | undefined) {
  const clientRequetes = useQueryClient();
  const utilisateur = useSession((etat) => etat.utilisateur);
  const envoi = useMutation({
    mutationFn: async () => {
      if (!agenceId || !utilisateur) return false;
      const image = await choisirImage(false); // Document entier : pas de recadrage carré
      if (!image) return false; // Galerie fermée sans choix
      await envoyerDocument(agenceId, utilisateur.id, type, image);
      return true;
    },
    onSuccess: (envoye) => {
      if (envoye) return clientRequetes.invalidateQueries({ queryKey: ["agence", "documents"] });
    },
  });
  return {
    envoye: Boolean(existant), // La ligne du document existe : il est envoyé
    enCours: envoi.isPending, // Choix de l'image ou envoi en cours
    erreur: envoi.error,
    fichier: existant,
    demarrer: () => {
      if (!existant && !envoi.isPending) envoi.mutate();
    },
  };
}

// Écran 18. Mon agence : importer le logo de l'agence depuis la galerie
export function useChangerLogo(agenceId: string) {
  const clientRequetes = useQueryClient();
  const utilisateur = useSession((etat) => etat.utilisateur);
  return useMutation({
    mutationFn: async () => {
      if (!utilisateur) return false;
      const image = await choisirImage(true); // Logo carré
      if (!image) return false; // Galerie fermée sans choix
      await changerLogo(agenceId, utilisateur.id, image);
      return true;
    },
    onSuccess: (change) => {
      if (change)
        return Promise.all([
          clientRequetes.invalidateQueries({ queryKey: ["agence"] }), // Mon agence
          clientRequetes.invalidateQueries({ queryKey: ["agences"] }), // L'onglet Agences des voyageurs
          clientRequetes.invalidateQueries({ queryKey: ["departs"] }), // Les cartes de départs des voyageurs
        ]);
    },
  });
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
