import test from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { density, clock } from "../app/data.ts";

test("rolling count includes observed zero, skips partial and missing zones", () => {
  const rows = [
    { t: 0, full: [2], z: [[2, 9, 9]] },
    { t: 1, full: [2], z: [] },
    { t: 2, full: [], z: [[2, 4, 5]] },
    { t: 300000, full: [2], z: [[2, 1, 3]] },
  ];
  const cells = density(rows, 3, true);
  assert.deepEqual(cells[2], { id: 2, b: 0.5, m: 1.5, n: 2, partial: false });
  assert.equal(cells[3].n, 0);
  assert.equal(density(rows, 2, false)[2].partial, true);
});
test("one snapshot per instant, no time leakage across periods", () => {
  const rows = [
    { half: 1, t: 0, full: [3], z: [] },
    { half: 2, t: 1, full: [3, 4], z: [[3, 2, 1]] },
    { half: 2, t: 1, full: [3], z: [[3, 8, 2]] },
  ];
  assert.deepEqual(density(rows, 2, true)[3], {
    id: 3,
    b: 2,
    m: 1,
    n: 1,
    partial: false,
  });
  assert.equal(clock(rows[2], true), "45:00.001");
});
test("Fati at the equalizer", () => {
  const { rows } = JSON.parse(readFileSync("public/replay.json"));
  const i = rows.findIndex((a) => a.i === 391);
  assert.equal(clock(rows[i], true), "07:58.172");
  const cells = density(rows, i, false);
  assert.equal(
    cells.reduce((n, c) => n + c.b + c.m, 0),
    10,
  );
  assert.deepEqual(cells[47], { id: 47, b: 1, m: 3, n: 1, partial: false });
});

import { hexagons, hexFrame, squares } from "../app/grid.ts";
import { field } from "../app/field.ts";
test("subcell spikes preserve team maxima and respect the coverage mask", () => {
  const a = {
    full: [0],
    z: [
      [0, 1, 2],
      [1, 0, 1],
    ],
    points: [
      [0, 2, 2, 0],
      [0, 7, 7, 1],
      [0, 8, 8, 1],
      [1, 14, 2, 1],
    ],
  };
  const cells = density([a], 0, true);
  const both = field([a], cells, true, "Both", squares);
  assert.ok(both.length > 100);
  assert.ok(both.every((p) => p.x < 10 && p.y < 10 && p.id === 0));
  assert.equal(Math.max(...both.filter((p) => !p.team).map((p) => p.value)), 1);
  assert.equal(Math.max(...both.filter((p) => p.team).map((p) => p.value)), 2);
  assert.equal(
    Math.max(...field([a], cells, true, "Total", squares).map((p) => p.value)),
    3,
  );
  assert.ok(field([a], cells, true, "Barça", squares).every((p) => !p.team));
  assert.equal(field([], cells, false, "Both", squares).length, 0);
});

test("hexagons tile the pitch, including clipped boundary cells", () => {
  let area = 0;
  for (const [id, poly] of hexagons.polygons.entries()) {
    const center = [0, 1].map(
      (axis) => poly.reduce((sum, p) => sum + p[axis], 0) / poly.length,
    );
    assert.equal(hexagons.locate(...center), id);
    for (const [i, [x, y]] of poly.entries()) {
      const [u, v] = poly[(i + 1) % poly.length];
      assert.ok(x >= 0 && x <= 120 && y >= 0 && y <= 80);
      area += (x * v - y * u) / 2;
    }
  }
  assert.equal(hexagons.polygons.length, 127);
  assert.ok(Math.abs(area - 120 * 80) < 1e-6);
});

test("both team totals survive rebinning for the entire replay", () => {
  const { rows, report } = JSON.parse(readFileSync("public/replay.json"));
  const totals = (frame) =>
    frame.z.reduce(([b, m], [, x, y]) => [b + x, m + y], [0, 0]);
  let seen = 0;
  for (const row of rows) {
    if (!row.z) continue;
    assert.deepEqual(totals(hexFrame(row)), totals(row));
    seen++;
  }
  assert.equal(seen, report.frames);
  const shot = hexFrame(rows.find((r) => r.i === 391));
  const id = hexagons.locate(...shot.at);
  assert.equal(hexagons.label(id), "Hex 115");
  const cells = density([shot], 0, false, hexagons.polygons.length);
  assert.deepEqual(cells[id], { id, b: 1, m: 1, n: 1, partial: false });
  const spikes = field([shot], cells, false, "Both", hexagons);
  assert.ok(spikes.length > 0);
  for (const p of spikes) assert.equal(hexagons.locate(p.x, p.y), p.id);
});

test("partial hexes are excluded from averages and remain visible in snapshots", () => {
  const a = hexFrame({
    t: 1,
    poly: [
      [0, 0],
      [60, 0],
      [60, 80],
      [0, 80],
    ],
    points: [[0, 59, 40, 0]],
  });
  const id = hexagons.locate(59, 40);
  const n = hexagons.polygons.length;
  assert.equal(density([a], 0, false, n)[id].partial, true);
  const avg = density([a], 0, true, n);
  assert.equal(avg[id].n, 0);
  assert.equal(avg[hexagons.locate(1, 5)].n, 1);
  assert.equal(avg[hexagons.locate(115, 5)].n, 0);
});
