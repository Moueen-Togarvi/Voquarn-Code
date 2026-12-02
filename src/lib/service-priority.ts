import type { Service } from "@/lib/site-data";

/** Game development leads every service list; the rest keep their order. */
export function gamesFirst(services: Service[]): Service[] {
  return [...services].sort((a, b) => Number(b.id === "game-dev") - Number(a.id === "game-dev"));
}
