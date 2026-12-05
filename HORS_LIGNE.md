# TP 6 — Photos et mode hors ligne de TravelX

Ce document explique ce qui a été ajouté à la séance 6, où le trouver et comment le tester.

## Ce qui change pour l'utilisateur

| Fonction                         | Où                                              | Hors ligne                                                          |
| -------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------- |
| Photo de profil                  | Profil, toucher la photo                        | Bouton désactivé, message clair                                     |
| Logo de l'agence                 | Espace agence, Mon agence (modifier)            | Bouton désactivé, message clair                                     |
| Documents de vérification        | Espace agence, écran 15 (photos de la galerie)  | Envoi désactivé, message clair                                      |
| Logo visible des voyageurs       | Cartes de l'Accueil, onglet Agences             | Logos déjà vus affichés depuis le cache du disque                   |
| Accueil en FlashList             | Onglet Accueil                                  | Les derniers départs reçus restent affichés après un redémarrage    |
| Cache des données                | Tous les écrans qui lisent Supabase             | Données des dernières 24 h affichées, sans réseau                   |
| Bandeau « Hors ligne »           | En haut de chaque écran (animé)                 | Visible, avec le nombre de départs en attente d'envoi               |
| Départ créé hors ligne           | Espace agence, Ajouter un départ                | Enregistré dans SQLite, envoyé tout seul au retour du réseau        |
| Paiement                         | Écran 7                                         | Bouton désactivé : un paiement ne peut pas attendre le réseau       |

## Fichiers

- `supabase/seance6.sql` : dossiers de photos (buckets), colonnes `avatar` et `logo`, droits et politiques de Storage.
- `src/services/photos.ts` : choix d'une image (galerie), réduction à 640 px, envoi, adresse publique, suppression.
- `src/services/stockage.ts` : seul fichier qui connaît la bibliothèque de stockage local (expo-sqlite/kv-store).
- `src/services/requetes.ts` : cache de TanStack Query, enregistré sur le téléphone pendant 24 h.
- `src/services/reseau.ts` : branche TanStack Query sur l'état du réseau, hook `useEnLigne`.
- `src/services/fileAttente.ts` : file d'attente SQLite, seul fichier qui ouvre cette base.
- `src/composants/Photo.tsx` : image avec cache sur le disque (expo-image), repli quand il n'y a pas de photo.
- `src/composants/BandeauReseau.tsx` : bandeau animé (Reanimated), monté dans `Ecran`.

## Règles de sécurité

- Un utilisateur dépose, remplace et supprime des fichiers **seulement dans son dossier** (`<identifiant>/...`).
- `avatars` et `logos` sont publics (on affiche une image par son adresse). `documents-agence` est privé : seule l'agence propriétaire lit ses pièces d'identité.
- Chaque fichier est limité à 2 Mo (5 Mo pour les documents) et à JPEG, PNG ou WebP. L'application réduit déjà les images à 640 px (moins de 200 Ko en général).
- Aucun jeton ni mot de passe n'est enregistré dans le cache ou la file : la session reste dans SecureStore.
- À la déconnexion, le cache est vidé (mémoire et téléphone). La file d'attente est filtrée par utilisateur : un autre compte ne voit pas les actions du précédent.

## Pourquoi ces choix

- **Départ créé hors ligne, paiement non** : un départ peut attendre sans risque, sa ligne porte un identifiant créé sur le téléphone (si l'envoi est répété, la base refuse le doublon). Un paiement ou une réservation dépend d'une place libre à l'instant T : il demande le réseau.
- **Photos non mises en file** : un fichier se renvoie mal et lourdement ; on prévient simplement l'utilisateur.
- **Une action refusée par la base** (par exemple agence non vérifiée au moment de l'envoi) est retirée de la file : elle ne passerait jamais.

## Tester en mode avion

1. Application ouverte : activer le mode avion (et couper le Wi-Fi). Le bandeau apparaît, les écrans déjà vus restent utilisables.
2. Redémarrage complet hors ligne : sur un émulateur ou un téléphone Android relié en USB, `npx expo start --localhost`, appuyer sur `a`, puis mode avion, fermer et rouvrir l'application.
3. Agence : créer un départ en mode avion, le bandeau affiche « 1 publication en attente d'envoi ». Réactiver le réseau : le bandeau passe à « Envoi… » puis disparaît, et le départ apparaît dans la liste.
4. Accessibilité : activer « Supprimer les animations » (Android) : le bandeau apparaît sans mouvement.

## Nouvelles bibliothèques natives

`expo-sqlite`, `expo-network`, `expo-crypto`, `expo-image-picker` et `expo-image-manipulator` sont natives : l'APK de la séance 5 ne les contient pas. Il faut refaire un build (`npx eas-cli build --platform android --profile preview`). Expo Go, lui, les contient.
