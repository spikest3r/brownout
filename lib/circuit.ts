import type { Venue } from "./types.ts";

export const METERS_PER_POINT = 10;
export const FINISH = 5000;
export const PANEL_STEP = 0.84;
export const venues: Venue[] = [
  { id: "fll", short: "FLL", name: "FLL Challenge", event: "LEGO ruins", start: 0 },
  { id: "istanbul", short: "Istanbul", name: "FTC Istanbul", event: "World Championship", start: 600 },
  { id: "regional", short: "Regional", name: "FRC Regional", event: "Regional competition", start: 1250 },
  { id: "district", short: "District", name: "District Championship", event: "FRC district final", start: 2000 },
  { id: "einstein", short: "Einstein", name: "Einstein Field", event: "FRC World Championship", start: 2900 }
];

export function locateRobot(meters: number): { index: number; x: number } {
  const distance = Math.max(0, Math.min(meters, FINISH));
  const index = venues.findLastIndex(venue => distance >= venue.start);
  const next = venues[index + 1];
  const fraction = (distance - venues[index].start) / ((next?.start ?? FINISH) - venues[index].start);
  // Venue boundaries sit in the middle of the overlap between two paintings.
  const start = index === 0 ? 0.18 : index * PANEL_STEP + (1 - PANEL_STEP) / 2;
  const end = next ? (index + 1) * PANEL_STEP + (1 - PANEL_STEP) / 2 : index * PANEL_STEP + 0.84;
  return { index, x: start + fraction * (end - start) };
}
