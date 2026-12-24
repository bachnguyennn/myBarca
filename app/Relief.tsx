import { useLayoutEffect, useRef } from "react";
import type { field } from "./field";

type XY = number[];
export default function Relief({
  needles,
  project,
  locate,
  zoom,
  select,
  mode,
}: {
  needles: ReturnType<typeof field>;
  project: (v: XY) => XY;
  locate: (x: number, y: number) => number;
  zoom: number;
  select: (id: number) => void;
  mode: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hits = useRef<number[][]>([]);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 1400, 600);
    const data = needles
      .map((s) => {
        const [x, y, z] = project([s.x, s.y]);
        return { ...s, x, y, z };
      })
      .filter((p) => p.x >= 0 && p.x <= 1400 && p.y >= 0 && p.y < 900)
      .sort((a, b) => a.z - b.z);
    const max = needles.reduce((v, p) => Math.max(v, p.value), 0);
    const paths = new Map<number, Path2D>();
    const hit: number[][] = [];
    for (const { x, y, id, value, team } of data) {
      const strength = value / max;
      const height = 200 * strength * Math.sqrt(zoom);
      const level = Math.min(15, Math.floor(Math.sqrt(strength) * 16));
      const key = team * 16 + level;
      let lines = paths.get(key);
      if (!lines) {
        lines = new Path2D();
        paths.set(key, lines);
      }
      lines.moveTo(x, y);
      lines.lineTo(x, y - height);
      if (height > 3) hit.push([x, y, y - height, id]);
    }
    hits.current = hit;
    // Fine stems gather into a darker base. Tall needles keep a sharp tip.
    for (const [key, lines] of [...paths].sort(
      ([a], [b]) => (a % 16) - (b % 16),
    )) {
      const level = key % 16;
      const rose = mode === "Total" || key >= 16;
      ctx.lineWidth = (0.62 + level * 0.034) * Math.sqrt(zoom);
      ctx.strokeStyle = rose
        ? level > 9
          ? "#af226d"
          : "#c45a94"
        : level > 9
          ? "#27265b"
          : "#51578e";
      ctx.globalAlpha = 0.24 + level * 0.035;
      ctx.stroke(lines);
      ctx.translate(0.65, 0);
      ctx.strokeStyle = rose ? "#f980ac" : "#9695ec";
      ctx.globalAlpha = 0.19;
      ctx.stroke(lines);
      ctx.translate(-0.65, 0);
    }
  }, [needles, project, zoom, mode]);
  return (
    <foreignObject pointerEvents="none" width="1400" height="600">
      <canvas
        ref={ref}
        width={2800}
        height={1200}
        style={{ width: "100%", height: "100%", pointerEvents: "auto" }}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - box.left) * 1400) / box.width;
          const y = ((event.clientY - box.top) * 600) / box.height;
          // Resolve a stem first, then unproject empty ground into a pitch cell.
          let best = 3,
            picked = -1;
          for (const [sx, base, tip, id] of hits.current) {
            if (y >= tip && y <= base && Math.abs(sx - x) < best) {
              best = Math.abs(sx - x);
              picked = id;
            }
          }
          if (picked >= 0) {
            select(picked);
            return;
          }
          const [ox, oy] = project([0, 0]),
            [xx, xy] = project([1, 0]),
            [yx, yy] = project([0, 1]);
          const det = (xx - ox) * (yy - oy) - (xy - oy) * (yx - ox);
          const u = ((x - ox) * (yy - oy) - (y - oy) * (yx - ox)) / det;
          const v = ((y - oy) * (xx - ox) - (x - ox) * (xy - oy)) / det;
          if (u >= 0 && u < 120 && v >= 0 && v < 80) select(locate(u, v));
        }}
      />
    </foreignObject>
  );
}
