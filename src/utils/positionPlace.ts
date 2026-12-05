// Position d'une place dans le bus : les places de bordure (1, 4, 5, 8...) sont côté fenêtre.
export function positionPlace(place: number): "fenêtre" | "couloir" {
  return place % 4 === 1 || place % 4 === 0 ? "fenêtre" : "couloir";
}
