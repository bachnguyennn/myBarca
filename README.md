# myBarca

An interactive replay of Barcelona vs Real Madrid at Camp Nou on 24 October 2020. Open at Ansu Fati's equalizer and step through the recorded actions. The score follows the selected action.

![Five-minute player density by hexagon as Fati equalizes, based on StatsBomb 360](docs/replay-hex.png)

Choose **Hexagons** for 127 pitch cells or **12 × 8** for the original rectangular grid. Both use the same observed positions. In **Overhead** view, darker cells mean more visible players. With both teams enabled, indigo marks a Barça majority, rose a Madrid majority and purple a tie. Select a cell for the underlying counts and sample size. Switch to **3D spikes** to see the distribution within each cell.

[Earlier desktop view](docs/replay-desktop.png) · [Earlier phone view](docs/replay-mobile.png)

## Run locally

Use Node 24, npm and Python 3.10 or newer. The processed replay is included.

```sh
npm ci
npm test
npm run build
npm start
```

Open [the replay](http://127.0.0.1:3000). For development use `npm run dev` instead of the build and start commands. With the production server running and Chrome installed, run `npm run test:browser` in another terminal.

## Explore the match

- Select a timestamp to inspect Alba's pass, Fati's receipt or his shot. Previous and next advance through all recorded actions, including Madrid's intervening pressure. Use the arrow keys and space when focus is on the page.
- Open **Players** to follow one player's actions. The goal controls and action slider follow the same filter. Return to the equalizer with the myBarca wordmark.
- Choose **Archive** to search this match by player, time or action. **Matches** lists all four goals.
- Select a spike or open **Inspect zones** to read the counts. Indigo shows Barça, rose shows Madrid, and the combined layer uses rose. A garnet ring marks the action. The camera controls rotate or zoom the view without changing zone membership.
- The map opens on **5 min average** for the mean over distinct, fully observed moments in the current half. An area outside coverage has no measured value. Switch to **Snapshot** for a single event. Each team’s tallest spike in a zone scales with its visible player count or five-minute mean. Smaller needles show smoothed concentrations within that zone. Height is relative to the current view. Compare numeric counts across moments using the zone inspector. The play button compresses long pauses and slows very close actions for readability.
- **Data** shows the event identifier, coverage, source links and source file digests.

## Rebuild the data

Run `npm run data` to fetch missing source JSON into the ignored `data/raw/` directory, validate it and atomically regenerate `public/replay.json`. Subsequent runs reuse those files. Rebuild the static site to include changes.

[StatsBomb Open Data](https://github.com/hudl/open-data) provides the [events](https://raw.githubusercontent.com/hudl/open-data/master/data/events/3773585.json) and [360 snapshots](https://github.com/hudl/open-data/blob/master/data/three-sixty/3773585.json). Follow the repository's [attribution and logo requirements](https://github.com/hudl/open-data#readme) before publishing. This local demo uses a single historical match.

The Python import orients both teams toward a common frame, joins event UUIDs to visible players, excludes out-of-bounds points and computes cell coverage. The browser uses Three.js matrices for the camera, SVG for the pitch and Canvas for the fine spikes. These are irregular observations with anonymous surrounding players. No paths are inferred between events.

See [the replay notes](docs/replay.md) for reference counts and model research, and [the product brief](PRODUCT.md) for future scope. The full historical archive, automated live feed, manual entry, forecasts and infrastructure monitoring are future releases.
