# Réponses — TP 3 TravelX

## Exercice 2 — pourquoi un `useEffect` dans `useSalutation` ?

Le `useEffect` est nécessaire car la salutation dépend du temps : il faut démarrer une minuterie (`setInterval`) à l'affichage du composant et l'arrêter (`clearInterval`) à son démontage, et la valeur change sans qu'aucune action de l'utilisateur ne déclenche de rendu.
À l'inverse, la liste filtrée de `useDeparts` n'en utilise pas : c'est une valeur dérivée des états (recherche, filtre), donc la calculer directement à chaque rendu (`useMemo`) évite un rendu supplémentaire et un état dupliqué qui pourrait se désynchroniser.

## Exercice 3 — heuristique de Nielsen appliquée

**« Visibilité de l'état du système »** : lorsqu'un départ n'est plus disponible, la carte affiche « Complet » dans la zone d'information, donc l'utilisateur voit tout de suite l'état du départ sans avoir à essayer de réserver.
On peut aussi citer la **« Prévention des erreurs »** : le bouton d'action est désactivé sur un départ complet, il est donc impossible de tenter une réservation impossible.
