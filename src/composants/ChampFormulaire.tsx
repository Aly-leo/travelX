import type { ComponentProps } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form"; // Liaison entre un champ et le formulaire
import { ChampSaisie } from "./ChampSaisie"; // Le composant de la maquette, inchangé

type PropsChamp = ComponentProps<typeof ChampSaisie>; // Toutes les props de ChampSaisie

type Props<T extends FieldValues> = Omit<PropsChamp, "valeur" | "erreur" | "onChangeText" | "onBlur"> & {
  // Le formulaire fournit ces quatre props
  control: Control<T>; // L'objet control renvoyé par useForm
  nom: Path<T>; // Nom du champ dans le schéma, par exemple "telephone"
};

// Un ChampSaisie relié à React Hook Form : valeur, saisie, sortie du champ et message d'erreur sont gérés par le formulaire.
export function ChampFormulaire<T extends FieldValues>({ control, nom, ...autres }: Props<T>) {
  return (
    // Controller fait le lien entre le formulaire et un composant qui n'est pas un champ HTML
    <Controller
      control={control}
      name={nom}
      render={({ field, fieldState }) => (
        <ChampSaisie
          {...autres} // etiquette, placeholder, keyboardType, secureTextEntry...
          valeur={typeof field.value === "string" ? field.value : ""} // Le texte gardé par le formulaire
          onChangeText={field.onChange} // Chaque frappe met à jour la valeur du formulaire
          onBlur={field.onBlur} // En quittant le champ, le formulaire le marque comme touché et le valide
          erreur={fieldState.error?.message} // Le message écrit dans le schéma Zod (état Erreur de la maquette)
        />
      )}
    />
  );
}
