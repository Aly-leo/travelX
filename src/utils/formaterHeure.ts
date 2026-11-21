// Retire des minutes à une heure « HH:MM » : heureMoinsMinutes("07:30", 30) donne "07:00".
export function heureMoinsMinutes(heure: string, minutes: number): string {
  const [h = 0, m = 0] = heure.split(":").map(Number);
  const total = (((h * 60 + m - minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
