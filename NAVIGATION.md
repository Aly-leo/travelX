# TP 4 — Carte de navigation de TravelX

À recopier dans la description de la pull request (« Navigation complète et formulaires validés »).

## Carte de navigation

| Écran de la maquette                     | Règle                                               | Fichier de route                         | Fonctionnalité |
| ---------------------------------------- | --------------------------------------------------- | ---------------------------------------- | -------------- |
| 1. Bienvenue                             | Pile du groupe `(auth)`                             | `src/app/(auth)/index.tsx`               | `auth`         |
| 2. Connexion                             | Pile du groupe `(auth)`                             | `src/app/(auth)/connexion.tsx`           | `auth`         |
| 3. Inscription                           | Pile du groupe `(auth)`                             | `src/app/(auth)/inscription.tsx`         | `auth`         |
| 12. Mot de passe oublié (provisoire)     | Pile du groupe `(auth)`                             | `src/app/(auth)/mot-de-passe-oublie.tsx` | `auth`         |
| 4. Accueil                               | Premier écran de l'onglet Accueil                   | `src/app/(onglets)/accueil/index.tsx`    | `voyages`      |
| 5. Détail : choix de la place            | Pile dans l'onglet Accueil, route dynamique         | `src/app/(onglets)/accueil/[id].tsx`     | `voyages`      |
| 9. Billets                               | Onglet 2, avec sa pile                              | `src/app/(onglets)/billets/index.tsx`    | `billets`      |
| Détail d'un billet (exercice 3)          | Pile dans l'onglet Billets                          | `src/app/(onglets)/billets/[id].tsx`     | `billets`      |
| 10. Agences                              | Onglet 3                                            | `src/app/(onglets)/agences.tsx`          | `agences`      |
| 8. Profil                                | Onglet 4                                            | `src/app/(onglets)/profil.tsx`           | `profil`       |
| 6. Formulaire : informations du voyageur | Écran du parcours (pas une modale), pile principale | `src/app/reservation/[id].tsx`           | `voyages`      |
| 7. Paiement                              | Pile principale, par-dessus les onglets             | `src/app/paiement/[id].tsx`              | `voyages`      |
| Page introuvable (exercice 2)            | Route spéciale                                      | `src/app/+not-found.tsx`                 | `auth`         |

Le Formulaire fait partie du parcours d'achat (Détail → Formulaire → Paiement), donc c'est un écran de la pile principale ouvert par `push` depuis le Détail, et non une modale.

## Flèches du prototype

| Départ                         | Arrivée          | Code                                                                    | Retour               |
| ------------------------------ | ---------------- | ----------------------------------------------------------------------- | -------------------- |
| Bienvenue → Se connecter       | Connexion        | `router.push("/connexion")`                                             | ramène à Bienvenue   |
| Bienvenue → Créer un compte    | Inscription      | `router.push("/inscription")`                                           | ramène à Bienvenue   |
| Connexion → Se connecter       | Accueil          | `router.replace("/accueil")`                                            | quitte l'application |
| Inscription → Créer mon compte | Accueil          | `handleSubmit(() => router.replace("/accueil"))`                        | quitte l'application |
| Accueil → carte ou Réserver    | Détail           | `router.push({ pathname: "/accueil/[id]", params: { id } })`            | ramène à l'Accueil   |
| Détail → Continuer             | Formulaire       | `router.push({ pathname: "/reservation/[id]", params: { id, place } })` | ramène au Détail     |
| Formulaire → Continuer         | Paiement         | `handleSubmit(() => router.push({ pathname: "/paiement/[id]", ... }))`  | ramène au Formulaire |
| Paiement → Payer               | Onglet Billets   | `handleSubmit(() => router.dismissTo("/billets"))`                      | —                    |
| Profil → Mes réservations      | Onglet Billets   | `router.navigate("/billets")`                                           | —                    |
| Profil → Déconnexion           | Bienvenue        | `router.replace("/")`                                                   | quitte l'application |
| Billets → carte d'un billet    | Détail du billet | `router.push({ pathname: "/billets/[id]", params: { id } })`            | ramène aux Billets   |

Seul l'identifiant (et la place choisie) voyage dans l'adresse : le prix est toujours retrouvé dans les données à partir de l'identifiant.

## Formulaires validés (React Hook Form + Zod)

- Inscription : `src/features/auth/schemas.ts` (`schemaInscription`).
- Formulaire du voyageur : `src/features/voyages/schemas.ts` (`schemaVoyageur`), champ en état Erreur de la maquette : « Saisissez le nom du voyageur ».
- Mot de passe oublié : `schemaRecuperation` (numéro de téléphone).
- Paiement : `schemaPaiement` (même règle de téléphone que l'inscription, `src/utils/validation.ts`).
- Connexion (exercice 1) : `schemaConnexion`.

## Lien profond à tester

Avec le serveur lancé (`npx expo start`), relever l'adresse sous le code QR (par exemple `exp://192.168.1.20:8081`), puis :

```powershell
npx uri-scheme open "exp://<adresse-du-serveur>:8081/--/accueil/d1" --android
```

Attendu : le Détail du départ `d1` s'ouvre avec la barre d'onglets (Accueil actif) ; `…/--/accueil/xyz` affiche « Ce départ n'existe pas ou n'est plus disponible. » ; une adresse inventée affiche « Page introuvable ».

## Ce qui a été vérifié

- `npm run typecheck`, `npm run lint`, `npm run verifier` : 0 erreur ; `npx expo export --platform android` et `npx expo-doctor` passent.
- Parcours complet dans le navigateur (largeur 390 px) : Accueil → Détail → Formulaire (messages d'erreur) → Paiement (numéro trop court refusé, Orange Money, numéro valide) → Billets ; détail d'un billet ; page introuvable.
- **À vérifier sur téléphone** (non testé ici) : Android et iPhone, le geste de retour, et le lien profond natif. Sur le web, le bouton Retour d'un lien profond vers le Détail ne ramène pas toujours à l'Accueil (le Détail s'empile deux fois) ; le bouton Retour de l'application garde un repli vers `/accueil`.
