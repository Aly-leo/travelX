# Réponses — TP 3 TravelX

## Exercice 2 — pourquoi un `useEffect` dans `useSalutation` ?

Le `useEffect` est nécessaire car la salutation dépend du temps : il faut démarrer une minuterie (`setInterval`) à l'affichage du composant et l'arrêter (`clearInterval`) à son démontage, et la valeur change sans qu'aucune action de l'utilisateur ne déclenche de rendu.
À l'inverse, la liste filtrée de `useDeparts` n'en utilise pas : c'est une valeur dérivée des états (recherche, filtre), donc la calculer directement à chaque rendu (`useMemo`) évite un rendu supplémentaire et un état dupliqué qui pourrait se désynchroniser.

## Exercice 3 — heuristique de Nielsen appliquée

**« Visibilité de l'état du système »** : lorsqu'un départ n'est plus disponible, la carte affiche « Complet » dans la zone d'information, donc l'utilisateur voit tout de suite l'état du départ sans avoir à essayer de réserver.
On peut aussi citer la **« Prévention des erreurs »** : le bouton d'action est désactivé sur un départ complet, il est donc impossible de tenter une réservation impossible.

## TP 4 — Exercice 1 : Connexion avec React Hook Form et Zod

Avec la validation Zod, l'utilisateur voit tout de suite, sous le bon champ, ce qui ne va pas et comment le corriger (« Le numéro doit contenir 9 chiffres »), au lieu d'un bouton grisé silencieux qui ne dit pas pourquoi on ne peut pas continuer.
Il peut toujours toucher « Se connecter » (le bouton n'est plus désactivé), et la règle du numéro, réutilisée depuis `champTelephone`, donne les mêmes messages sur la Connexion, l'Inscription et le Paiement.

## TP 5 — Exercice 2 : recherche différée

Sans délai, chaque lettre tapée change la clé de la requête : « Douala » saisi d'un trait envoie **6 requêtes** au serveur, dont 5 sont aussitôt dépassées. Avec `useValeurDifferee(valeur, 400)`, la valeur n'est prise en compte qu'après 400 ms sans frappe : le même mot tapé d'un trait n'en envoie qu'**1** (et seulement quand l'utilisateur marque une pause).
À vérifier dans le tableau de bord Supabase : **Logs → API Edge Logs** (ou « API Gateway »), filtrer sur `departs` : la recherche d'un mot tapé d'un trait ne laisse qu'une seule requête `GET /rest/v1/departs?...ilike...` au lieu d'une par lettre.

## TP 5 — Exercices 1 et 3 : adaptation à TravelX

- **Exercice 1 (bouton « Publier » réservé aux commerçants)** : non applicable à TravelX. La maquette n'a plus de choix Voyageur / Agence, donc aucun utilisateur ne publie de départ : la table `departs` n'a aucune politique d'insertion et aucun `GRANT insert`, la publication est impossible pour tout le monde. La question de cours reste vraie pour le jour où un rôle existera : la politique RLS reste indispensable même quand le bouton est caché, car la clé publique est dans l'application et n'importe qui peut appeler l'API directement avec sa propre session ; masquer un bouton améliore l'interface, seule la base protège les données.
- **Exercice 3 (le vendeur lit les commandes de ses produits)** : non applicable, `departs` n'a pas de vendeur ni de compte agence. La question de cours : les politiques de lecture sont dites « permissives » et se combinent par **OU** : une ligne est visible si au moins une politique l'autorise. Elles s'additionnent donc au lieu de se contredire ; pour retirer un droit, il faut supprimer la politique qui l'accorde (ou utiliser une politique restrictive), et non en ajouter une autre.
