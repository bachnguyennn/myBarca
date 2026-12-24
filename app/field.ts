import type { Action, Cell } from "./data";

import type { Grid } from "./grid";

// Build once per grid. A pixel belongs to one zone, even on staggered edges.
const width = 240;
const rasters = new WeakMap<Grid, number[]>();
function raster(grid: Grid) {
  const existing = rasters.get(grid);
  if (existing) return existing;
  const result = Array.from({ length: width * 160 }, (_, i) =>
    grid.locate(((i % width) + 0.5) / 2, (Math.floor(i / width) + 0.5) / 2),
  );
  rasters.set(grid, result);
  return result;
}
const offsets: [number, number, number][] = [];
for (let dy = -6; dy <= 6; dy++)
  for (let dx = -6; dx <= 6; dx++) {
    const d = dx * dx + dy * dy;
    if (d <= 36)
      offsets.push([dx, dy, Math.exp(-d / 1.6) + 0.125 * Math.exp(-d / 13)]);
  }

export function field(
  frames: Action[],
  cells: Cell[],
  rolling: boolean,
  mode: string,
  grid: Grid,
) {
  const owners = raster(grid);
  const layers = [new Float32Array(width * 160), new Float32Array(width * 160)];
  for (const frame of frames) {
    const covered = new Set(frame.full);
    for (const [id, x, y, team] of frame.points ?? []) {
      if ((team && mode === "Barça") || (rolling && !covered.has(id))) continue;
      const layer = layers[mode === "Total" ? 0 : team];
      const cx = Math.min(239, Math.floor(x * 2)),
        cy = Math.min(159, Math.floor(y * 2));
      for (const [dx, dy, k] of offsets) {
        const u = cx + dx,
          v = cy + dy;
        if (u >= 0 && u < width && owners[v * width + u] === id)
          layer[v * width + u] += k;
      }
    }
  }
  // Scale each cluster by the measured occupancy. A fixed peak per zone
  // makes a crowded cell taller even if its samples are widely distributed.
  const needles: {
    x: number;
    y: number;
    id: number;
    team: number;
    value: number;
  }[] = [];
  for (const [team, layer] of layers.entries()) {
    const peaks = new Float32Array(cells.length);
    for (let idx = 0; idx < layer.length; idx++) {
      const id = owners[idx];
      if (layer[idx] > peaks[id]) peaks[id] = layer[idx];
    }
    for (let idx = 0; idx < layer.length; idx++) {
      if (!layer[idx]) continue;
      const id = owners[idx],
        { b, m } = cells[id];
      const count = team ? m : mode === "Total" ? b + m : b;
      const ratio = layer[idx] / peaks[id];
      if (count && ratio > 0.002)
        needles.push({
          x: ((idx % width) + 0.5) / 2,
          y: (Math.floor(idx / width) + 0.5) / 2,
          id,
          team,
          value: count * ratio ** 1.55,
        });
    }
  }
  return needles;
}
