import type { Action, Point } from "./data";

export type Grid = {
  hex: boolean;
  polygons: Point[][];
  locate: (x: number, y: number) => number;
  label: (id: number) => string;
};

export const squares: Grid = {
  hex: false,
  polygons: Array.from({ length: 96 }, (_, id) => {
    const x = (id % 12) * 10,
      y = Math.floor(id / 12) * 10;
    return [
      [x, y],
      [x + 10, y],
      [x + 10, y + 10],
      [x, y + 10],
    ];
  }),
  locate: (x, y) =>
    Math.min(11, Math.floor(x / 10)) + 12 * Math.min(7, Math.floor(y / 10)),
  label: (id) => "C" + ((id % 12) + 1) + " R" + (Math.floor(id / 12) + 1),
};

// Intersect the regular tiling with the touchlines and goal lines. Use the
// same clipped polygons when checking the camera footprint at the edges.
function clipPitch(poly: Point[]) {
  for (const [axis, bound, sign] of [
    [0, 0, 1],
    [0, 120, -1],
    [1, 0, 1],
    [1, 80, -1],
  ]) {
    const next: Point[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      const da = (a[axis] - bound) * sign,
        db = (b[axis] - bound) * sign;
      if (da >= 0) next.push(a);
      if (da * db < 0)
        next.push(a.map((v, j) => v + ((b[j] - v) * da) / (da - db)));
    }
    poly = next;
  }
  return poly;
}

function hexGrid(): Grid {
  const radius = 10 / Math.sqrt(3);
  const centers: Point[] = [];
  for (let c = -7; c <= 7; c++) {
    for (let y = c % 2 ? 5 : 0; y <= 80; y += 10)
      centers.push([60 + 1.5 * radius * c, y]);
  }
  const corners = [
    [radius, 0],
    [radius / 2, 5],
    [-radius / 2, 5],
    [-radius, 0],
    [-radius / 2, -5],
    [radius / 2, -5],
  ];
  const polygons = centers.map(([x, y]) =>
    clipPitch(corners.map(([dx, dy]) => [x + dx, y + dy])),
  );
  return {
    hex: true,
    polygons,
    label: (id) => "Hex " + String(id + 1).padStart(3, "0"),
    locate(x, y) {
      // The Voronoi regions of these centers are exactly the drawn hexagons.
      let best = Infinity,
        id = 0;
      for (let i = 0; i < centers.length; i++) {
        const [u, v] = centers[i];
        const d = (x - u) ** 2 + (y - v) ** 2;
        if (d < best) {
          id = i;
          best = d;
        }
      }
      return id;
    },
  };
}
export const hexagons = hexGrid();

function visible([x, y]: Point, poly: Point[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[j],
      [c, d] = poly[i];
    if (b > y !== d > y && x < a + ((y - b) * (c - a)) / (d - b))
      inside = !inside;
  }
  return inside;
}

// Test just inside each cell to include a shared camera/pitch boundary.
const probes = hexagons.polygons.map((poly) => {
  const center = [0, 1].map(
    (axis) => poly.reduce((n, p) => n + p[axis], 0) / poly.length,
  );
  return poly.map((p) => p.map((v, k) => v + (center[k] - v) * 1e-5));
});

const cache = new WeakMap<Action, Action>();
export function hexFrame(a: Action): Action {
  if (!a.points || !a.poly) return a;
  const existing = cache.get(a);
  if (existing) return existing;
  const counts = new Map<number, number[]>();
  const points: NonNullable<Action["points"]> = a.points.map(
    ([, x, y, side]) => {
      const id = hexagons.locate(x, y);
      const z = counts.get(id) ?? [id, 0, 0];
      z[side + 1]++;
      counts.set(id, z);
      return [id, x, y, side];
    },
  );
  const full: number[] = [];
  probes.forEach((poly, id) => {
    if (poly.every((v) => visible(v, a.poly!))) full.push(id);
  });
  const frame = { ...a, points, full, z: Array.from(counts.values()) };
  cache.set(a, frame);
  return frame;
}
