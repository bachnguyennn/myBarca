"use client";
import { useEffect, useState, useMemo, useRef } from "react";
import {
  ChevronDown,
  Hexagon,
  Grid2x2,
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ArrowUpRight,
  X,
} from "lucide-react";
import Pitch from "./Pitch";
import { hexagons, hexFrame, squares } from "./grid";
import {
  Match,
  Action,
  clock,
  density,
  windowFrames,
  name,
  teamNames,
} from "./data";

export default function Page() {
  const [match, set] = useState<Match>();
  const [error, fail] = useState(false);
  useEffect(() => {
    fetch("/replay.json")
      .then((r) => r.json())
      .then((data) => {
        if (!data.rows?.length) throw Error();
        set(data);
      })
      .catch(() => fail(true));
  }, []);
  if (!match)
    return (
      <main className="loading">
        {error ? (
          <button onClick={() => location.reload()}>
            Replay unavailable · Retry
          </button>
        ) : (
          "Loading El Clásico…"
        )}
      </main>
    );
  return <Replay {...match} />;
}
function Replay({ rows, report }: Match) {
  const start = rows.findIndex((a) => a.i === 391);
  const [index, set] = useState(start),
    [playing, play] = useState(false),
    [mode, team] = useState("Both"),
    [rolling, roll] = useState(true);
  const [player, follow] = useState(""),
    [panel, open] = useState(""),
    [zone, select] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null);
  const a = rows[index];
  const [overhead, setOverhead] = useState(false);
  const [grid, setGrid] = useState(hexagons);
  const { cells, frames } = useMemo(() => {
    let start = index;
    while (
      rolling &&
      start > 0 &&
      rows[start - 1].half === a.half &&
      a.t - rows[start - 1].t < 300000
    )
      start--;
    const window = rows.slice(start, index + 1);
    const data = grid.hex ? window.map(hexFrame) : window;
    return {
      cells: density(data, data.length - 1, rolling, grid.polygons.length),
      frames: rolling
        ? Array.from(windowFrames(data, data.length - 1).values())
        : data,
    };
  }, [rows, index, rolling, grid, a]);
  const people = useMemo(
    () =>
      teamNames.map((_, i) =>
        Array.from(
          new Set(rows.filter((r) => r.team === i).map((r) => r.player)),
        ),
      ),
    [rows],
  );
  const list = useMemo(
    () =>
      rows.map((r, j) => j).filter((j) => !player || rows[j].player === player),
    [rows, player],
  );
  const place = list.indexOf(index);
  const jump = (j: number) => {
    if (j === undefined) return;
    play(false);
    select(-1);
    set(j);
    open("");
  };
  const choose = (who: string) => {
    follow(who);
    jump(
      rows.reduce(
        (best, r, k) =>
          r.player === who &&
          (best === -1 || Math.abs(k - index) < Math.abs(best - index))
            ? k
            : best,
        -1,
      ),
    );
  };
  const show = (s: string) => {
    play(false);
    open(s);
  };
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    if (!playing) return;
    if (place === list.length - 1) {
      play(false);
      return;
    }
    const next = list[place + 1];
    const timer = setTimeout(
      () => {
        set(next);
        select(-1);
      },
      Math.min(2000, Math.max(320, rows[next].t - a.t)),
    );
    return () => clearTimeout(timer);
  }, [playing, place, list, rows, a]);
  function toggle() {
    if (!playing && place === list.length - 1) set(list[0]);
    play(!playing);
  }
  const step = (by: number) => jump(list[place + by]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        panel ||
        ["INPUT", "SELECT", "BUTTON"].includes(
          (e.target as HTMLElement).tagName,
        )
      )
        return;
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  const sequence =
    !player && [388, 390, 391].includes(a.i)
      ? rows
          .map((v, i) => ({ v, i }))
          .filter((x) => [388, 390, 391].includes(x.v.i))
          .map((x) => x.i)
      : list.slice(
          Math.max(0, Math.min(place - 1, list.length - 3)),
          Math.max(0, Math.min(place - 1, list.length - 3)) + 3,
        );
  const inspect = (id: number) => {
    select(id);
    show("Zone counts");
  };
  const src = "https://github.com/hudl/open-data/blob/master/data/";
  const value = (x: number) => (rolling ? x.toFixed(2) : String(x));
  const counts = (id: number) => {
    const c = cells[id];
    return c.n || c.partial
      ? value(c.b) +
          " Barça · " +
          value(c.m) +
          " Madrid" +
          (c.partial
            ? " · partial view"
            : rolling
              ? " · " + c.n + " samples"
              : "")
      : "Outside coverage";
  };
  return (
    <main>
      <header>
        <button
          className="brand"
          onClick={() => {
            follow("");
            jump(start);
          }}
        >
          <i />
          myBarca
        </button>
        <nav>
          {["Matches", "Players", "Archive", "Data"].map((s) => (
            <button key={s} onClick={() => show(s)}>
              {s}
            </button>
          ))}
        </nav>
        <div className="score">
          <span>Barcelona</span>
          <b>{a.score.join(" – ")}</b>
          <span>Real Madrid</span>
        </div>
        <time>24 Oct 2020</time>
        <em>Replay</em>
      </header>
      <section className="stage">
        <Pitch
          a={a}
          previous={a.i === 391 ? rows.find((r) => r.i === 388) : undefined}
          grid={grid}
          overhead={overhead}
          cells={cells}
          frames={frames}
          mode={mode}
          rolling={rolling}
          select={inspect}
          zone={zone}
        />
        <div className="mapOptions">
          <div className="grids" role="group" aria-label="Pitch grid">
            {[hexagons, squares].map((g) => (
              <button
                key={String(g.hex)}
                aria-pressed={grid === g}
                onClick={() => {
                  setGrid(g);
                  select(-1);
                }}
              >
                {g.hex ? <Hexagon /> : <Grid2x2 />}
                {g.hex ? "Hexagons" : "12 × 8"}
              </button>
            ))}
          </div>
          <div className="grids views" role="group" aria-label="View angle">
            <button aria-pressed={!overhead} onClick={() => setOverhead(false)}>
              3D spikes
            </button>
            <button aria-pressed={overhead} onClick={() => setOverhead(true)}>
              Overhead
            </button>
          </div>
        </div>
        <div className="headline">
          <strong>{clock(a)}</strong>
          <div>
            {a.goal ? "Goal" : a.kind} <small> · {a.half}H</small>
          </div>
          <button onClick={() => show("Players")}>
            {name(a.player)} <ChevronDown />
          </button>
          {player && (
            <button className="clear" onClick={() => follow("")}>
              Exit player view <X size={14} />
            </button>
          )}
        </div>
        {overhead && (
          <div className="scaleNote">
            <b>Players per zone</b>
            <span>Darker means more</span>
            {mode === "Both" && <span>Team majority · Purple for ties</span>}
          </div>
        )}
        <div className="tools">
          <button className="link" onClick={() => show("Data")}>
            StatsBomb 360 <ArrowUpRight size={18} />
          </button>
          <div className="filters">
            <button onClick={() => show("Zone counts")}>
              {rolling
                ? "5 min samples"
                : a.z
                  ? "Inspect zones"
                  : "No snapshot"}
            </button>
            <select
              aria-label="Teams"
              value={mode}
              onChange={(e) => team(e.target.value)}
            >
              <option value="Both">Both teams</option>
              <option>Barça</option>
              <option value="Total">Combined</option>
            </select>
            <select
              aria-label="Time window"
              value={rolling ? "avg" : "now"}
              onChange={(e) => roll(e.target.value === "avg")}
            >
              <option value="now">Snapshot</option>
              <option value="avg">5 min average</option>
            </select>
          </div>
        </div>
      </section>
      <footer>
        <div className="timeline">
          <button
            aria-label="Previous action"
            className="back"
            disabled={!place}
            onClick={() => step(-1)}
          >
            <ArrowLeft /> Previous action
          </button>
          {sequence.map((i) => (
            <button
              key={i}
              onClick={() => jump(i)}
              className={"event " + (i === index ? "active" : "")}
            >
              <b>{clock(rows[i], true)}</b>
              {name(rows[i].player)}
              <small>{rows[i].kind}</small>
            </button>
          ))}
          <button
            aria-label="Next action"
            className="next"
            disabled={place === list.length - 1}
            onClick={() => step(1)}
          >
            Next action <ArrowRight />
          </button>
        </div>
        <div className="transport">
          <button
            title="Previous goal"
            disabled={!list.some((i) => i < index && rows[i].goal)}
            onClick={() =>
              jump(list.filter((i) => i < index && rows[i].goal).pop()!)
            }
          >
            <SkipBack />
          </button>
          <button
            className="play"
            title={playing ? "Pause" : "Play actions"}
            onClick={toggle}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            title="Next goal"
            disabled={!list.some((i) => i > index && rows[i].goal)}
            onClick={() => jump(list.find((i) => i > index && rows[i].goal)!)}
          >
            <SkipForward />
          </button>
        </div>
        <label className="scrub">
          Action {place + 1} / {list.length}
          <input
            aria-label="Action"
            type="range"
            min="0"
            max={list.length - 1}
            value={place}
            onChange={(e) => jump(list[+e.target.value])}
          />
        </label>
        <div className="key">
          {mode === "Total" ? (
            <span className="total">Combined</span>
          ) : (
            <>
              <span>Barça</span>
              {mode === "Both" && <span>Madrid</span>}
            </>
          )}
          <small>Hatched · unseen</small>
        </div>
      </footer>
      <dialog
        ref={dialog}
        onCancel={() => open("")}
        onClick={(e) => {
          if (e.target === dialog.current) open("");
        }}
      >
        <article>
          <div className="dialoghead">
            <h2>{panel}</h2>
            <button aria-label="Close" onClick={() => open("")}>
              <X />
            </button>
          </div>
          {panel === "Players" && (
            <>
              <button
                className="row"
                onClick={() => {
                  follow("");
                  open("");
                }}
              >
                Show all actions
              </button>
              {people.map((side, i) => (
                <div key={i}>
                  <h3>{teamNames[i]}</h3>
                  {side.map((s) => (
                    <button className="row" key={s} onClick={() => choose(s)}>
                      {name(s)}
                      <span>
                        {rows.filter((r) => r.player === s).length} actions
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </>
          )}
          {panel === "Matches" && (
            <>
              <h3>La Liga · 24 October 2020</h3>
              <button
                className="row"
                onClick={() => {
                  follow("");
                  jump(0);
                }}
              >
                Barcelona 1 – 3 Real Madrid <span>From kickoff</span>
              </button>
              <p>Replay the four goals</p>
              {rows.map(
                (r, i) =>
                  r.goal && (
                    <button
                      key={i}
                      className="row"
                      onClick={() => {
                        follow("");
                        jump(i);
                      }}
                    >
                      {clock(r)} · {name(r.player)}
                      <span>{r.score.join(" – ")}</span>
                    </button>
                  ),
              )}
            </>
          )}
          {panel === "Archive" && (
            <>
              <p>2020/21 · All recorded player actions</p>
              <Archive
                rows={rows}
                go={(i) => {
                  follow("");
                  jump(i);
                }}
              />
            </>
          )}
          {panel === "Zone counts" && (
            <>
              <h3>
                {clock(a, true)} · {rolling ? "Last five minutes" : "Snapshot"}
              </h3>
              {zone >= 0 && (
                <p>
                  {grid.label(zone)}
                  <br />
                  {counts(zone)}
                </p>
              )}
              <p>
                {rolling
                  ? "Mean over distinct observed moments with full zone coverage in this half."
                  : "Hatching marks areas outside the camera. Partial zones show only the players seen."}{" "}
                {grid.hex
                  ? "Hexagons at the pitch boundary are clipped to the playing area."
                  : "The grid stays fixed at 12 × 8."}
              </p>
              <button className="row" onClick={() => open("Data")}>
                View source checks <ArrowUpRight />
              </button>
              {cells
                .filter((c) => c.n || c.partial)
                .map((c) => (
                  <button
                    className="row"
                    key={c.id}
                    onClick={() => {
                      select(c.id);
                      open("");
                    }}
                  >
                    {grid.label(c.id)} <span>{counts(c.id)}</span>
                  </button>
                ))}
            </>
          )}
          {panel === "Data" && (
            <>
              <p>
                Fine spikes show local concentrations of visible player
                positions. Heights are relative to the current view. Select a
                zone for measured player counts.
              </p>
              <h3>StatsBomb Open Data · {report.match}</h3>
              <p>
                {clock(a, true)} · {a.player} · {a.kind}
                <br />
                Event {a.i} · {a.id}
              </p>
              <p>
                {report.events} events · {report.actions} located player actions
                <br />
                {report.linked} of {report.frames} snapshots linked
                <br />
                {report.offPitch} out-of-bounds observations excluded
              </p>
              <p>
                Import checks passed for unique IDs, frame links, player totals,
                the equalizer and final score. Positions are sampled at events.
                The replay steps through recorded actions and compresses long
                gaps.
              </p>
              <a
                href={src + "events/3773585.json"}
                target="_blank"
                rel="noreferrer"
              >
                Event source ↗
              </a>
              <a
                href={src + "three-sixty/3773585.json"}
                target="_blank"
                rel="noreferrer"
              >
                360 source ↗
              </a>
              <details>
                <summary>Source SHA-256 digests</summary>
                <p>Events · {report.eventsHash}</p>
                <p>Frames · {report.framesHash}</p>
              </details>
              <button className="row" onClick={() => open("Zone counts")}>
                Inspect zone counts <ArrowRight />
              </button>
            </>
          )}
        </article>
      </dialog>
    </main>
  );
}
function Archive({ rows, go }: { rows: Action[]; go: (i: number) => void }) {
  const [q, query] = useState("");
  const [page, paginate] = useState(0);
  const filtered = rows
    .map((a, i) => ({ a, i }))
    .filter(({ a }) =>
      (clock(a) + " " + name(a.player) + " " + a.kind + (a.goal ? " goal" : ""))
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  return (
    <>
      <input
        placeholder="Player, action or time"
        aria-label="Search actions"
        value={q}
        onChange={(e) => {
          query(e.target.value);
          paginate(0);
        }}
      />
      <div className="pager">
        <button disabled={!page} onClick={() => paginate(page - 1)}>
          Previous
        </button>
        {filtered.length} results
        <button
          disabled={page * 40 + 40 >= filtered.length}
          onClick={() => paginate(page + 1)}
        >
          Next
        </button>
      </div>
      {filtered.slice(page * 40, page * 40 + 40).map(({ a, i }) => (
        <button key={i} className="row" onClick={() => go(i)}>
          {clock(a, true)} · {name(a.player)}
          <span>{a.kind}</span>
        </button>
      ))}
    </>
  );
}
