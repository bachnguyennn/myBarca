export type Point = number[];
export type Action = {
  id: string;
  i: number;
  t: number;
  half: number;
  team: number;
  player: string;
  kind: string;
  at: Point;
  end?: Point;
  goal: boolean;
  score: number[];
  z?: number[][];
  points?: [number, number, number, number][];
  poly?: Point[];
  full?: number[];
  outside?: number;
};
export type Match = {
  rows: Action[];
  report: {
    match: number;
    events: number;
    frames: number;
    actions: number;
    linked: number;
    offPitch: number;
    eventsHash: string;
    framesHash: string;
  };
};
export type Cell = {
  id: number;
  b: number;
  m: number;
  n: number;
  partial: boolean;
};
export const teamNames = ["Barcelona", "Real Madrid"];
export function name(s: string) {
  const names: Record<string, string> = {
    Francisco: "Trincão",
    Frenkie: "Frenkie de Jong",
    Vinícius: "Vinícius Júnior",
    Anssumane: "Ansu Fati",
    Lionel: "Lionel Messi",
    Pedro: "Pedri",
    Carlos: "Casemiro",
    Norberto: "Neto",
    José: "Nacho",
  };
  const words = s.split(" ");
  return names[words[0]] ?? words.slice(0, 2).join(" ");
}
export function clock(a: Action, precise = false) {
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    two(Math.floor(a.t / 60000) + (a.half === 2 ? 45 : 0)) +
    ":" +
    two(Math.floor(a.t / 1000) % 60) +
    (precise ? "." + String(a.t % 1000).padStart(3, "0") : "")
  );
}
export function density(
  rows: Action[],
  index: number,
  rolling: boolean,
  zoneCount = 96,
) {
  const target = rows[index];
  const cells: Cell[] = Array.from({ length: zoneCount }, (_, id) => ({
    id,
    b: 0,
    m: 0,
    n: 0,
    partial: false,
  }));
  if (!rolling) {
    for (const z of target.full ?? []) cells[z].n = 1;
    for (const [id, b, m] of target.z ?? [])
      Object.assign(cells[id], { b, m, partial: !cells[id].n });
    return cells;
  }
  const samples = windowFrames(rows, index);
  for (const a of samples.values()) {
    const covered = new Set(a.full);
    for (const id of covered) cells[id].n++;
    for (const [id, b, m] of a.z ?? [])
      if (covered.has(id)) {
        cells[id].b += b;
        cells[id].m += m;
      }
  }
  for (const c of cells)
    if (c.n) {
      c.b /= c.n;
      c.m /= c.n;
    }
  return cells;
}

export function windowFrames(rows: Action[], index: number) {
  const target = rows[index];
  const samples = new Map<number, Action>();
  for (let j = index; j >= 0; j--) {
    const a = rows[j];
    if (a.half !== target.half || target.t - a.t >= 300000) break;
    if (a.full && a.full.length > (samples.get(a.t)?.full?.length ?? 0))
      samples.set(a.t, a);
  }
  return samples;
}
