import { useMemo, useState } from "react";
import { listerDeparts } from "../depot";

// Minuscules et sans accents, pour une recherche tolérante (« yaounde » trouve « Yaoundé »).
function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// Saisie du formulaire + recherche validée (bouton « Rechercher ») + filtre.
// La liste affichée est calculée à chaque rendu (useMemo), sans useEffect ni état dupliqué.
export function useDeparts() {
  const [villeDepart, setVilleDepart] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [recherche, setRecherche] = useState({ depart: "", arrivee: "" });
  const [seulementDisponibles, setSeulementDisponibles] = useState(false);

  const departsAffiches = useMemo(() => {
    const depart = normaliser(recherche.depart);
    const arrivee = normaliser(recherche.arrivee);
    return listerDeparts().filter(
      (d) =>
        (!seulementDisponibles || d.disponible) &&
        normaliser(d.ville).includes(depart) &&
        normaliser(d.destination).includes(arrivee),
    );
  }, [recherche, seulementDisponibles]);

  const lancerRecherche = () => setRecherche({ depart: villeDepart, arrivee: destination });

  const permuter = () => {
    setVilleDepart(destination);
    setDestination(villeDepart);
  };

  const basculerDisponibles = () => setSeulementDisponibles((actuel) => !actuel);

  return {
    departsAffiches,
    villeDepart,
    setVilleDepart,
    destination,
    setDestination,
    date,
    setDate,
    lancerRecherche,
    permuter,
    seulementDisponibles,
    basculerDisponibles,
  };
}
