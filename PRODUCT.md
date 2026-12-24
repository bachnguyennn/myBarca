# myBarca

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Barça supporters follow the match and revisit moments they remember. Analysts examine player actions, local concentrations and historical comparisons. Recruiters and data engineers can follow a published statistic back to its source and inspect the checks that produced it.

## Product Purpose

Make the men's first team's competitive history explorable from the club's founding in 1899 through the current season. On match day, show the best available live information. Preserve enough context for someone to revisit a specific play and see what the data establishes.

The project also demonstrates how historical imports and live observations become repeatable, tested data products. Its public views should work without access to private infrastructure.

## First release

Start with the 24 October 2020 league match between Barcelona and Real Madrid. Open the replay at Ansu Fati's equalizer, 07:58 into the first half. Follow his recorded actions first. Let visitors step through Jordi Alba's pass, Fati's receipt and the shot, switch player, and inspect a spike without losing their place.

The first release succeeds when someone can answer three questions from the same moment.

1. What did the selected player do, and what evidence records it?
2. How many players from each team were visible in that zone?
3. Which source, transformation and quality checks produced the number?

The selected showcase mockup is [Pass to finish](docs/design/sequence.png). The [design review](docs/replay.md) records the comparison, data checks and supporting research. The working release follows separately.

## Positioning

The same match clock connects player actions, a 3D spike map and a public record of how the data was processed. Fans can retrace a goal. Analysts can compare two passages of play using identical pitch zones. Engineers can reproduce the result from the underlying observation.

## Operating Context

The home page adapts to match state. Lead with the match center during play, an opponent preview and forecasts before kickoff, a breakdown and replay after full time, and historical analysis during breaks.

Use separate labels for live observations, manual snapshots and historical replays. Show source, coverage and last update. If live coordinates are unavailable, keep the score and supported statistics available. An authorized operator can record positions manually. Replays are always identified as replays.

## Capabilities and Constraints

### Match data

- Include official competitions only, including discontinued ones. Exclude friendlies. Preserve club history beginning in 1899. Competitive records begin where documented.
- Cover club history, matches, players, advanced metrics, tactics, transfers, finances, rivalries, live match information and predictions in stages. Show coverage by competition, season and metric. Keep unavailable values distinct from zero.
- Collect other clubs' competition results and relevant player statistics internally for opponent analysis and model training. Keep the public product centered on Barça.

### Player movement and density

- Let visitors follow a named player's recorded actions. Show observed start and end points of carries and distinguish passes from movement. Leave gaps in unobserved runs. Only show continuous player paths if a source supplies identified tracking.
- Start with hexagons and retain the original 12 × 8 grid for comparison. Keep the selected grid fixed when zooming, rotating or changing the team selection. Offer overhead and 3D views. Offer Barça alone, combined occupancy and separate team spikes. Spike height counts visible players in the zone.
- Open the fine-spike map with the mean count over the preceding five minutes of match time. Offer the selected snapshot for individual observations. For event snapshots, label it as an average over observed moments. Show the number of observations. Mark unsampled areas as unknown.
- Protect the distinction between an observed empty zone and an area outside the camera view. Scores, shots and average positions cannot establish current player occupancy.

### Forecasts and research

Forecast match outcomes and individual performance, including goals, assists, ratings and position-specific measures. Estimate expected goals for shots with sufficient inputs. Keep forecast values separate from observed results. Document the method, data coverage, assumptions, time-based evaluation and references for each model.

### Public evidence and private controls

Allow visitors to trace published counts back to their match moment, source and data checks. Show data freshness, historical coverage, quality, pipeline runs, streaming throughput, failures, quota usage and model performance where safe. Keep credentials, operational commands, manual entry and sensitive logs private.

## Stack

The agreed stack is Python, Kafka, Airflow, Parquet, DuckDB, dbt Core with tests, PostgreSQL, FastAPI, Next.js, TypeScript, Three.js, Docker Compose, GitHub Actions, Grafana and Prometheus. Introduce components as their jobs become necessary.

Use Bronze for source records, Silver for validated observations with normalized identifiers and coordinates, and Gold for analytics. Publish only the data needed to serve the application.

The budget is $0. The proposed deployment uses local processing and training, with Cloudflare's free tier serving the public site and a lightweight cached API. Azure's free tier is another option. Hosting and provider accounts remain unconfigured.

## Brand Commitments

Use the name myBarca and an independent fan perspective. Pair a professional analytics interface with a cinematic 3D pitch. Use deep navy, Barça blue and garnet, with restrained gold accents. Keep the score, time, player and data status legible at all times.

## Evidence on Hand

The public [StatsBomb match index](https://raw.githubusercontent.com/hudl/open-data/master/data/matches/11/90.json) identifies the first replay as match 3773585. The [event file](https://raw.githubusercontent.com/hudl/open-data/master/data/events/3773585.json) supplies player actions and the [360 file](https://github.com/hudl/open-data/blob/master/data/three-sixty/3773585.json) supplies visible positions. See [the replay notes and research references](docs/replay.md).

Free live tracking of all players has not been verified. The showcase is a design reference. Do not use its rendered geometry as input data.

## Product Principles

1. Keep the selected player and match moment in view when the question changes.
2. Let users distinguish what was measured, what was estimated and what was unseen.
3. Make every published result traceable without exposing administrative access.
4. Preserve comparable measurements across time, zoom and team filters.
