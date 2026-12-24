import { Vector3, Matrix4 } from "three";
import type { Grid } from "./grid";
import Relief from "./Relief";
import { field } from "./field";
import { useEffect, useState, useMemo } from "react";
import { RotateCcw, RotateCw, Minus, Plus, Scan } from "lucide-react";
import { Action, Cell, Point, name } from "./data";

export default function Pitch({
  a,
  overhead,
  cells,
  grid,
  frames,
  mode,
  rolling,
  previous,
  select,
  zone,
}: {
  a: Action;
  overhead: boolean;
  cells: Cell[];
  grid: Grid;
  frames: Action[];
  mode: string;
  rolling: boolean;
  previous?: Action;
  select: (id: number) => void;
  zone: number;
}) {
  const [angle, turn] = useState(-0.38),
    [zoom, scale] = useState(1);
  const [mobile, compact] = useState(false);
  useEffect(() => {
    const screen = window.matchMedia("(max-width: 730px)");
    const update = () => compact(screen.matches);
    update();
    screen.addEventListener("change", update);
    return () => screen.removeEventListener("change", update);
  }, []);
  const track = overhead ? 0 : Math.min(1, Math.max(0, (zoom - 1) * 1.4));
  const focusX = 60 + (a.at[0] - 60) * track;
  const focusY = 40 + (a.at[1] - 40) * track;
  const size = overhead ? 6.85 : (mobile ? 9.25 : 9.15) * zoom;
  const needles = useMemo(
    () => (overhead ? [] : field(frames, cells, rolling, mode, grid)),
    [frames, cells, rolling, mode, grid, overhead],
  );
  const matrix = new Matrix4()
    .makeRotationX(overhead ? 0 : mobile ? 0.95 : 1.14)
    .multiply(new Matrix4().makeRotationZ(overhead ? 0 : angle));
  function p([x, y, h = 0]: Point) {
    const v = new Vector3(x - focusX, y - focusY, h).applyMatrix4(matrix);
    return [
      (mobile || overhead ? 700 : 739) + v.x * size,
      (overhead ? 300 : 340) + v.y * size,
      v.z,
    ];
  }
  const xy = (v: Point) => p(v).slice(0, 2).join(",");
  const path = (pts: Point[]) => "M" + pts.map(xy).join(" L");
  const rect = (x: number, y: number, w: number, h: number) =>
    path([
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ]) + "Z";
  const arc = (x: number, y: number, r: number, start = 0, end = Math.PI * 2) =>
    path(
      Array.from({ length: 55 }, (_, i) => [
        x + r * Math.cos(start + ((end - start) * i) / 54),
        y + r * Math.sin(start + ((end - start) * i) / 54),
      ]),
    );
  const shapes = grid.polygons.map((poly) => path(poly) + "Z");
  const occupancy = cells.map((c) => (mode === "Barça" ? c.b : c.b + c.m));
  const highest = Math.max(1e-6, ...occupancy);
  const [ax, ay] = p(a.at);
  const goal = (x: number) => {
    const d = x ? 3 : -3;
    return (
      <g key={x} stroke="#7a748e" fill="none">
        {Array.from({ length: 17 }, (_, j) => (
          <path
            key={j}
            strokeWidth=".7"
            d={path([
              [x, 36 + j / 2, 4],
              [x + d, 36 + j / 2, 4],
              [x + d, 36 + j / 2],
            ])}
          />
        ))}
        {Array.from({ length: 9 }, (_, j) => (
          <path
            key={j}
            strokeWidth=".8"
            d={path([
              [x, 36, j / 2],
              [x + d, 36, j / 2],
              [x + d, 44, j / 2],
              [x, 44, j / 2],
            ])}
          />
        ))}
        <path
          strokeWidth="3"
          stroke="#48425d"
          d={path([
            [x, 36],
            [x, 36, 4],
            [x, 44, 4],
            [x, 44],
          ])}
        />
      </g>
    );
  };
  const labelLeft = ax > (mobile ? 1070 : 1230);
  const lx = Math.min(1225, Math.max(235, ax + (labelLeft ? -122 : 60)));
  const ly = Math.min(530, Math.max(68, ay - (mobile ? 174 : 140)));
  const line = (event: Action, pass = false) =>
    event.end && (
      <path
        d={path([event.at, event.end])}
        fill="none"
        stroke={pass ? "#433854" : "#a31251"}
        strokeWidth={pass ? 3 : 4}
        strokeDasharray={event.kind === "Pass" ? "9 7" : undefined}
        markerEnd={pass ? "url(#whiteArrow)" : "url(#arrow)"}
      />
    );
  return (
    <div className={overhead ? "pitch overhead" : "pitch"}>
      <svg
        viewBox={overhead && mobile ? "245 0 910 600" : "0 0 1400 600"}
        preserveAspectRatio="xMidYMid meet"
        aria-label={
          overhead
            ? "Player density from above. Select a zone to inspect the count."
            : "3D player density by pitch zone. Select a spike to inspect the count."
        }
      >
        <defs>
          <linearGradient id="turf" x2=".3" y2="1">
            <stop stopColor="#fff9f5" />
            <stop offset="1" stopColor="#f5ecec" />
          </linearGradient>
          <pattern
            id="shade"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
          >
            <path stroke="#859ad0" strokeOpacity=".1" d="M0 9L9 0" />
          </pattern>
          {["arrow", "whiteArrow"].map((id, i) => (
            <marker
              key={id}
              id={id}
              markerWidth="5"
              markerHeight="5"
              orient="auto"
              refX="4"
              refY="2.5"
            >
              <path
                fill={i ? "white" : "#a31251"}
                d="M0 0L5 2.5 0 5 1.5 2.5Z"
              />
            </marker>
          ))}
        </defs>
        <path
          d={rect(0, 0, 120, 80)}
          fill="url(#turf)"
          stroke="#d6cbd5"
          strokeWidth="3"
          transform="translate(0 3)"
        />
        <path d={rect(0, 0, 120, 80)} fill="url(#turf)" />
        <path d={rect(0, 0, 120, 80)} fill="url(#shade)" />
        {!rolling && a.poly && (
          <path
            d={path(a.poly) + "Z"}
            fill="#fff9f4"
            stroke="#7695ca"
            strokeDasharray="4 6"
          />
        )}
        {cells.map((c) => (
          <path
            key={c.id}
            className="cell"
            d={shapes[c.id]}
            fill={
              c.id === zone
                ? "#ffc73035"
                : rolling && c.n
                  ? "#fff9f4"
                  : "transparent"
            }
            onClick={() => select(c.id)}
          >
            <title>
              {grid.label(c.id) +
                " · " +
                (c.n || c.partial
                  ? c.b.toFixed(rolling ? 2 : 0) +
                    " Barça · " +
                    c.m.toFixed(rolling ? 2 : 0) +
                    " Madrid" +
                    (c.partial ? " · partial" : "")
                  : "Outside coverage")}
            </title>
          </path>
        ))}
        <g fill="none" stroke="#67627e" strokeWidth="1.35" pointerEvents="none">
          {(grid.hex || overhead) &&
            cells.map((c) => {
              const ratio = occupancy[c.id] / highest;
              return (
                <path
                  key={c.id}
                  d={shapes[c.id]}
                  fill={
                    mode === "Both" && c.b === c.m
                      ? "#795589"
                      : mode === "Total" || (mode === "Both" && c.m > c.b)
                        ? "#d13279"
                        : "#5246a5"
                  }
                  opacity={ratio * (overhead ? 0.95 : 0.36)}
                  stroke="none"
                />
              );
            })}
          <path
            d={shapes.join(" ")}
            stroke={grid.hex ? "#8f7e9f" : "#a89ab4"}
            strokeWidth={grid.hex ? 1.05 : 0.65}
            opacity={grid.hex ? 0.72 : 0.55}
          />
          <path
            d={
              rect(0, 0, 120, 80) +
              path([
                [60, 0],
                [60, 80],
              ]) +
              arc(60, 40, 10) +
              rect(0, 18, 18, 44) +
              rect(0, 30, 6, 20) +
              rect(102, 18, 18, 44) +
              rect(114, 30, 6, 20) +
              arc(12, 40, 10, -0.927, 0.927) +
              arc(108, 40, 10, Math.PI - 0.927, Math.PI + 0.927)
            }
          />
          {[12, 60, 108].map((x) => (
            <path key={x} d={arc(x, 40, 0.2)} fill="white" />
          ))}
          {goal(120)}
          {goal(0)}
        </g>
        {!overhead && (
          <Relief
            locate={grid.locate}
            project={p}
            needles={needles}
            select={select}
            mode={mode}
            zoom={zoom}
          />
        )}
        {zone >= 0 && (
          <path
            d={shapes[zone]}
            fill="#ffdb482a"
            stroke="#7d1649"
            strokeWidth="3"
            pointerEvents="none"
          />
        )}
        <g pointerEvents="none">
          {previous && line(previous, true)}
          {["Carry", "Pass", "Shot"].includes(a.kind) && line(a)}
          <ellipse
            cx={ax}
            cy={ay}
            rx={overhead ? 10 : 19}
            ry={overhead ? 10 : 9}
            fill="#a3125144"
            stroke="#a31251"
            strokeWidth="3"
          />
          {!overhead && (
            <>
              <path
                d={`M${ax} ${ay} L${lx} ${ly} h${labelLeft ? -26 : 26}`}
                stroke="#a31251"
                strokeWidth="2"
                fill="none"
              />
              <text x={lx} y={ly - 10} textAnchor={labelLeft ? "end" : "start"}>
                {name(a.player)}
              </text>
              {previous && (
                <text
                  x={p(previous.at)[0] - (mobile ? 158 : 82)}
                  y={p(previous.at)[1] - (mobile ? 150 : 128)}
                  textAnchor="end"
                  style={{ fill: "#353054" }}
                >
                  {name(previous.player)}
                </text>
              )}
            </>
          )}
        </g>
      </svg>
      {!overhead && (
        <div className="camera">
          <button
            title="Zoom out"
            onClick={() => scale(Math.max(0.6, zoom - 0.2))}
          >
            <Minus />
          </button>
          <button
            title="Zoom in"
            onClick={() => scale(Math.min(2, zoom + 0.2))}
          >
            <Plus />
          </button>
          <button title="Rotate left" onClick={() => turn(angle - 0.25)}>
            <RotateCcw />
          </button>
          <button title="Rotate right" onClick={() => turn(angle + 0.25)}>
            <RotateCw />
          </button>
          <button
            title="Reset camera"
            onClick={() => {
              scale(1);
              turn(-0.38);
            }}
          >
            <Scan />
          </button>
        </div>
      )}
    </div>
  );
}
