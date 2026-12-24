# El Clásico at 07:58

The first myBarca replay follows Ansu Fati through his equalizer at Camp Nou on 24 October 2020. The scoreboard reads 1–1 at this point. The final result was Barcelona 1–3 Real Madrid. The [La Liga match index](https://raw.githubusercontent.com/hudl/open-data/master/data/matches/11/90.json) identifies the game as `3773585`.

## Design review

The selected direction is **[Pass to finish](design/sequence.png)**. The large clock anchors the moment. The expanded sequence lets the viewer step from Alba’s pass to Fati’s receipt and shot, even though the last two actions occurred in the same second. Keep the gold marker on the selected action, and use the same selection on the pitch and timeline.

![Selected Clásico replay showing the pass to Ansu Fati, receipt and finish](design/sequence.png)

The other two mockups remain references. When building the selected version, preserve a player selector, team filters, the snapshot and five-minute views and an accessible list of zone counts. The controls must remain usable on small screens and without animated camera movements.

| On the pitch | Follow Fati | Pass to finish |
| --- | --- | --- |
| [![Close perspective of the penalty area and its player-density spikes](design/pitch.png)](design/pitch.png) | [![Player selector and a full pitch with team counts](design/player.png)](design/player.png) | [![Alba's pass and Fati's two actions on an expanded timeline](design/sequence.png)](design/sequence.png) |

All three are static review images made with the built-in Imagegen tool using [these prompts](design/prompts.md). The portrait is generated. The pitch markings, grid, pass path and spike geometry are illustrations. The figures below govern the working version. The source link in each image represents a planned evidence view.

## Match clock

The [StatsBomb event file](https://raw.githubusercontent.com/hudl/open-data/master/data/events/3773585.json) gives the following first-half sequence. Coordinates are in the provider's 120 × 80 pitch frame, with Barça attacking to the right.

| Clock | Action | Start | End |
| --- | --- | --- | --- |
| 07:57.624 | Jordi Alba plays a low pass | 112.3, 25.1 | 113.9, 38.1 |
| 07:58.134 | Ansu Fati receives it | 113.9, 38.1 | — |
| 07:58.172 | Fati scores with a right-footed half volley | 114.8, 36.5 | 120.0, 43.2 |

Only 38 milliseconds separate the recorded receipt and shot. Keep full timestamps and event order. Allow a visitor to move one action at a time. The expanded timeline can space these events for reading if it identifies itself as an action sequence. The match clock must preserve elapsed time.

## What a spike measures

Join the shot event `c0775c6f-f4e7-4829-bd36-acb2ff82811b` to the [StatsBomb 360 snapshot](https://github.com/hudl/open-data/blob/master/data/three-sixty/3773585.json) on match ID and event UUID. Its ten visible players comprise four for Barça and six for Madrid. The selected player's identity comes from the event. Other 360 points have [teammate, actor and keeper fields](https://github.com/hudl/statsbombpy#360-frames). These flags alone cannot establish a named player's route through successive frames.

### Hexagons

The default view assigns each observed player to the nearest of 127 staggered centers, spaced ten pitch units apart. The resulting hexagons are clipped to the field. The inspector reports players per cell, so a smaller boundary cell covers less ground. The mean includes a moment only when the camera covers all corners of the clipped cell.

At 07:58.172, Hex 115 contains Fati and one Madrid player. The original rectangular zone covers different ground and includes two additional Madrid players. The full shot frame contains ten visible players with either grid.

![Overhead view of the trailing five minutes](replay-hex.png)

### Rectangular comparison

Divide the provider's pitch into 12 columns and 8 rows, each 10 units wide and 10 units deep. Number both from one. Include a zone's lower edges and exclude its upper edges, except at the outer pitch boundary. Fati's shot lies in column 12, row 4.

| Zone in the shot frame | Barça | Madrid | Combined |
| --- | ---: | ---: | ---: |
| Column 11, row 3 | 1 | 2 | 3 |
| Column 11, row 4 | 1 | 1 | 2 |
| Column 12, row 3 | 1 | 0 | 1 |
| **Column 12, row 4** | **1** | **3** | **4** |
| Visible total | 4 | 6 | 10 |

In **Snapshot**, the tallest Madrid needle in Fati’s zone is three times the height of Barça’s tallest needle. Combined mode uses four visible players for this zone. The action marker is independent of height.

The map opens with the five-minute view. The renderer bins observations into a 240 × 160 fine grid across the pitch, with smoothing restricted to the selected zone boundaries. Two Gaussian kernels give positions a narrow core and broader base. Each team’s local peak is scaled to the observed count or mean in that zone. The tallest peak across the selected view sets the display scale. Smaller needles show smoothed spatial variation and should never be added together as individual people. Pick a needle to inspect its source zone.

For the five-minute view, calculate the mean of observed counts for each zone over the trailing five minutes of match time. Normalize orientation before aggregating. Count each observed instant once, choosing the most complete valid snapshot for simultaneous events. Include observed zeros. Omit incomplete views of that zone from its mean and show its sample count. Shade areas without coverage and flag partial counts. This estimates occupancy at sampled events. A player may move between observations.

## Data checks for the first release

| Stage | Record | Check before publication |
| --- | --- | --- |
| Bronze | Source file, retrieval time, match ID and version | Can the import be reproduced from the same source version? |
| Silver | One event per match and event UUID, one visible point per snapshot and point index | Are IDs unique, event links valid, coordinates in range and teams oriented consistently? |
| Gold | Counts by snapshot, grid cell and team, plus rolling samples | Do the four occupied cells above sum to ten? Does an unseen zone remain unknown? |
| Serving | Match clock, player actions, coverage and public evidence | Does selecting an action preserve its timestamp, score and source across views? |

Show the last successful check and source for a selected observation. Keep job controls, credentials and raw logs private. For publication, follow [StatsBomb's open-data attribution instructions](https://github.com/hudl/open-data#readme), including its required credit and logo.

## Research for later releases

These are proposed baselines. No models have been trained. Split data by match date and evaluate on later fixtures. Record the training cutoff, available inputs and error alongside each model version.

| Question | Proposed test | Research basis |
| --- | --- | --- |
| How likely are a win, draw and loss? | Estimate team attack and defense using competition results, account for low scorelines, then evaluate regulation-time probabilities with log loss and calibration. | [Dixon and Coles, 1997, *Modelling Association Football Scores and Inefficiencies in the Football Betting Market*](https://doi.org/10.1111/1467-9876.00065) |
| How likely was a shot to become a goal? | Start with distance, angle and body part. Compare logistic regression with gradient boosting on the same held-out shots. Check calibration and keep provider xG separate. | [Mead, O’Hare and McMenemy, 2023, *Expected goals in football*](https://doi.org/10.1371/journal.pone.0282295) |
| How might an individual perform? | Estimate participation separately from performance when playing. Compare a hierarchical player rating model with recent averages by position. Goals, assists and role-specific targets need separate validation. | [Egidi and Gabry, 2018, *Bayesian hierarchical models for predicting individual performance in soccer*](https://doi.org/10.1515/jqas-2017-0066) |

The match and player studies used other leagues. Their published results do not establish accuracy for Barça.
