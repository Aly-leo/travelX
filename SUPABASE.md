# TP 5 — Brancher TravelX sur Supabase (à faire une fois)

Le code de la séance 5 est prêt. Il reste trois choses qui demandent **tes** comptes, donc que je n'ai pas pu faire à ta place : le projet Supabase, le fichier `.env.local` et le development build Expo.

## État actuel (fait avec le connecteur Supabase)

- Projet `travelx` créé (région eu-west-3, plan gratuit) : `https://pjflpgwgblaisixtfusi.supabase.co`.
- `supabase/schema.sql` appliqué (tables, triggers, RLS, GRANT, 8 départs) et testé dans une transaction annulée : profil créé automatiquement, montant et statut imposés par la base, double réservation et départ complet refusés, un client ne voit pas les réservations des autres.
- `.env.local` rempli avec l'URL et la clé publique (ignoré par Git).
- **Reste à faire par toi : désactiver « Confirm email »** (Authentication → Sign In / Providers → Email → décocher « Confirm email » → Save). Le connecteur ne peut pas modifier ce réglage. Tant qu'il est actif, l'inscription ne crée pas de session et l'application reste sur l'écran d'inscription.

## 1. Créer le projet Supabase (étape 1 du TP) — déjà fait, à refaire seulement sur un autre compte

1. Sur supabase.com, connecte-toi avec GitHub, puis « New project » : nomme-le `travelx`, choisis un mot de passe de base de données solide (garde-le dans ton gestionnaire de mots de passe, il ne va ni dans le code ni dans Git) et la région la plus proche.
2. **SQL Editor → New query** : colle tout le contenu de `supabase/schema.sql` et clique **Run**. Attendu : « Success. No rows returned ».
3. **Table Editor** : les tables `profils`, `departs` (8 lignes, `d1` à `d8`) et `reservations` existent, chacune avec la mention « RLS enabled ».
4. **Authentication → Sign In / Providers → Email** : « Allow new users to sign up » activé, puis **désactive « Confirm email »** et enregistre. Sans ce réglage, l'inscription échoue (l'e-mail technique `677123456@travelx.app` ne reçoit jamais de message).
5. **Connect** (en haut du tableau de bord) ou **Project Settings → API Keys** : relève l'**URL** du projet et la **clé publique** (`sb_publishable_…`). Ne copie jamais la clé secrète.

## 2. Le fichier `.env.local`

À la racine du projet (à côté de `package.json`), copie `.env.local.example` en `.env.local` et remplace les deux valeurs :

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxxxxxx
```

Ce fichier est ignoré par Git (`.env*.local`). Après chaque modification : arrête le serveur (Ctrl+C) et relance `npx expo start --clear`. Sans ce fichier, l'application s'arrête avec le message « Variables EXPO_PUBLIC_SUPABASE_URL … manquantes ».

## 3. Vérifier dans Expo Go

1. Inscris-toi (nom, numéro, mot de passe de 8 caractères) : le pop-up « Compte créé ! » s'affiche sur l'Accueil. Retour quitte l'application au lieu de ramener à l'inscription.
2. **Authentication → Users** : ton compte apparaît avec l'adresse technique ; **Table Editor → profils** : ta ligne, numéro sans espaces.
3. L'onglet Profil affiche ton nom et ton numéro. Ferme complètement l'application puis rouvre-la : tu es toujours connecté.
4. « Déconnexion » ramène à Bienvenue. Connecte-toi avec un mauvais mot de passe : « Numéro ou mot de passe incorrect. » Réinscris-toi avec le même numéro : « Un compte existe déjà avec ce numéro. »
5. L'Accueil charge les départs six par six (la roue apparaît en bas, puis les suivants s'ajoutent). Tire la liste vers le bas pour l'actualiser. Mode avion : après une seconde tentative, « Pas de connexion au serveur » et le bouton « Réessayer ».
6. Réserve une place (Détail → Formulaire → Paiement) : la Confirmation s'affiche, **Table Editor → reservations** contient la ligne (montant calculé par la base) et la place est ajoutée à `departs.places_occupees`. L'onglet Billets affiche le billet. Réserver la même place depuis un second compte : « Cette place vient d'être prise. »

## 4. Le development build (étape 7 du TP)

Il demande ton compte Expo (gratuit) et se construit sur les serveurs d'Expo (10 à 30 minutes). `eas.json` et `expo-dev-client` sont déjà dans le projet.

```powershell
npm install --global eas-cli
eas login
eas build:configure
eas build --platform android --profile development
```

- `eas build:configure` propose de créer le projet sur expo.dev (accepte) : il ajoute `extra.eas.projectId` à `app.json` (ne le modifie pas).
- Au premier build : accepte le nom de paquet proposé (ou tape par exemple `com.tonnom.travelx`, en minuscules, définitif) et réponds oui pour la création du keystore.
- Quand la page du build affiche le QR code, scanne-le avec le téléphone Android, installe l'APK (autorise l'installation depuis le navigateur). Sur émulateur : `eas build:run --platform android`.
- `npx expo start` s'adresse alors au development build : ouvre l'application installée (elle porte le nom TravelX, pas celui d'Expo Go) et touche ton serveur.
- Lien profond (connecté, téléphone branché en USB avec le débogage activé, ou émulateur ouvert) :

```powershell
npx uri-scheme open "travelx://accueil/d1" --android
```

Connecté : le Détail du départ `d1` s'ouvre avec la barre d'onglets. Déconnecté : la même adresse ouvre Bienvenue (la garde protège aussi les liens profonds).

L'iPhone n'est pas utilisable pour le development build sans compte Apple Developer payant : utilise un téléphone Android ou l'émulateur.

## Ce qui a changé par rapport à la séance 4

| Avant                                        | Maintenant                                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Données fictives (`donnees.ts`)              | Tables Supabase `departs` et `reservations`, lues par les dépôts                               |
| Connexion factice (`router.replace`)         | `supabase.auth` ; la session est chiffrée dans SecureStore                                     |
| `router.replace("/accueil")` après connexion | `Stack.Protected` dans `src/app/_layout.tsx` : la session change, le layout change d'écrans    |
| Liste complète en mémoire                    | `useInfiniteQuery` : 6 départs par page, roue, erreur + « Réessayer », actualisation           |
| Paiement sans effet                          | `useMutation` : crée la réservation ; la base fixe client, montant, statut et réserve la place |

Adaptations à TravelX : pas de type d'utilisateur (la maquette n'a pas de choix Voyageur / Agence), donc pas de publication de produits ; les « commandes » sont les `reservations`, jointes à `departs` pour former les billets. L'identifiant est le numéro de téléphone, transformé en e-mail technique `…@travelx.app`. La recherche par ville utilise `ilike` : elle ne tient pas compte des majuscules mais bien des accents (« Yaoundé », pas « Yaounde »).

## Mise à jour : agences de voyage

`supabase/schema.sql` contient maintenant (section « MISE À JOUR : agences de voyage ») ce qu'il faut pour l'inscription d'une agence, la publication de départs et les statistiques. Elle est déjà appliquée au projet `travelx` (migrations `travelx_agences` et `travelx_droits_minimaux`) ; relance le script en entier seulement sur un nouveau projet.

| Élément                               | Rôle                                                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `profils.role`                        | `voyageur` ou `agence`, lu par le trigger depuis les données envoyées à `signUp`                                             |
| table `agences`                       | Nom, e-mail pro, téléphone, ville du siège, adresse, description, villes desservies, statut `en_attente` / `verifiee`        |
| table `documents_agence`              | RCCM et pièce d'identité du gérant (un seul de chaque type) ; l'envoi est simulé, seule la ligne est enregistrée             |
| `departs.agence_id`, `statut`, `capacite`, `date_depart` | Un départ appartient à une agence, est `publie` ou `brouillon`, a 1 à 100 places ; `places_libres` = capacité − places prises |
| trigger `avant_depart`                | Fixe l'agence et son nom ; refuse la publication d'une agence non vérifiée (`agence_non_verifiee`)                           |
| trigger `avant_reservation`           | Refuse un départ en brouillon, une place supérieure à la capacité (`place_inexistante`) et une place déjà prise              |
| fonction `soumettre_verification()`   | Valide l'agence quand les 2 documents existent (validation automatique du mode test)                                         |
| politiques RLS                        | Les voyageurs voient les départs publiés ; une agence voit ses brouillons, ses documents et les réservations de ses départs |

Droits d'accès : Supabase donne par défaut tous les droits aux rôles `anon` et `authenticated`. Le script les retire puis rend seulement ceux dont l'application a besoin, par colonne : une agence ne peut pas modifier son statut de vérification ni les places occupées d'un départ.

Compte agence de test : inscris-toi depuis l'application en choisissant « Agence de voyage ». Un avertissement « Signed-In Users Can Execute SECURITY DEFINER Function » du conseiller de sécurité reste affiché pour `soumettre_verification` : c'est voulu, l'application doit l'appeler.

Limites connues : le logo de l'agence, la sélection réelle d'un fichier et le stockage des documents (Supabase Storage) ne sont pas branchés ; les avis (note moyenne) n'existent pas encore.

## Mise à jour TP 6 : photos dans Supabase Storage

Le script `supabase/seance6.sql` (déjà appliqué au projet `travelx`, migration `travelx_seance6_photos`) s'exécute **après** `schema.sql`. Il peut être relancé sans erreur.

| Élément                      | Rôle                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------- |
| bucket `avatars` (public)    | Photos de profil, 2 Mo maximum, JPEG, PNG ou WebP                                                 |
| bucket `logos` (public)      | Logos des agences, 2 Mo maximum, réservé aux comptes qui ont une agence                           |
| bucket `documents-agence`    | RCCM et pièce d'identité, **privé**, 5 Mo maximum, lisible seulement par l'agence propriétaire    |
| `profils.avatar`, `agences.logo` | Chemin du fichier dans le bucket (l'adresse complète est calculée par l'application)          |
| politique « Modifier son profil » | Un utilisateur ne modifie que sa propre ligne, et seulement la colonne `avatar` (droit par colonne) |
| droit `insert (id)` sur `departs` | Un départ créé hors ligne garde l'identifiant créé sur le téléphone (pas de doublon à l'envoi) |
| politiques sur `storage.objects` | Dépôt, remplacement et suppression seulement dans le dossier `<identifiant de l'utilisateur>/`  |

Les cartes de départs lisent le logo par la relation `departs.agence_id`, avec `select("*, agences(logo)")` : changer de logo met à jour toutes les cartes, sans copier le fichier.
