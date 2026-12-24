---
name: myBarca
description: A midnight football broadcast for exploring recorded actions and visible player counts.
colors:
  gold: "#ffcb36"
  barca: "#246bff"
  garnet: "#b70037"
  combined: "#ee345d"
  midnight: "#020923"
  panel: "#091535"
  line: "#354466"
  chalk: "#f7f8ff"
  madrid: "#ffffff"
  play: "#fafbff"
  ink: "#030b26"
typography:
  display:
    fontFamily: "Rajdhani, sans-serif"
    fontSize: "clamp(68px, 7.5vw, 120px)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "clamp(30px, 3.2vw, 54px)"
    fontWeight: 600
  body:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "20px"
    fontWeight: 500
  label:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "clamp(20px, 2vw, 32px)"
    fontWeight: 600
    letterSpacing: "0.06em"
rounded:
  control: "4px"
  dialog: "8px"
  circle: "50%"
spacing:
  compact: "6px"
  gap: "8px"
  inset: "24px"
components:
  play:
    backgroundColor: "{colors.play}"
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    size: "48px"
  play-hover:
    backgroundColor: "{colors.gold}"
  navigation:
    textColor: "{colors.chalk}"
    padding: "{spacing.compact}"
  replay:
    backgroundColor: "{colors.garnet}"
    textColor: "{colors.chalk}"
    padding: "3px 12px"
  filter:
    backgroundColor: "#06102be6"
    textColor: "{colors.chalk}"
    rounded: "{rounded.control}"
    padding: "5px 9px"
  scrubber:
    width: "15vw"
    height: "4px"
  dialog:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.madrid}"
    rounded: "{rounded.dialog}"
    width: "min(500px, 94vw)"
---

# Design System: myBarca

## Overview

**Creative North Star: "Pass to finish"**

The replay feels like a midnight football broadcast. The match clock, player and score frame a single angled pitch. Follow the pass into the box, then pick the shot out of the sequence by its gold ring.

The [Pass to finish](docs/design/sequence.png) reference sets the camera and mood. Observed zone counts determine spike heights, even when the resulting silhouette differs from the illustration.

**Key Characteristics**

- An ivory plotting surface with thin indigo field lines between midnight navigation and transport
- Condensed names and prominent clock digits
- Gold for the active timeline entry and garnet for the selected pitch action

## Colors

### Primary
Action gold links the event label, active timeline marker and keyboard focus.

### Secondary
Barça blue identifies the home team. Garnet flags replay status and echoes the slanted club stripes.

### Tertiary
Combined rose represents both teams summed in one zone.

### Neutral
Midnight surrounds the pitch. Chalk carries names and scores. The density legend pairs lavender for Barça with pink for Madrid. Dialog navy and fine blue dividers separate inspection rows.

**The Team Color Rule.** Keep team colors stable when the selected action changes. Trace the action in gold.

## Typography

Rajdhani gives the clock, score and millisecond timestamps their square digits. Barlow Condensed keeps long names legible beside them. Set action labels in spaced capitals and italicize player annotations on the pitch. On phones the clock drops to 56px and the player name to 27px.

## Layout

A 76px score header sits above the flexible pitch. Align the clock and footer to roughly 3vw gutters. Three timeline events sit between previous and next controls. At 960px the scrubber stacks. At 730px and below, wrap the header, move camera controls up, and place transport below the three events with the scrubber and legend underneath.

## Elevation & Depth

The pitch gets depth from an oblique projection and fine tapered concentrations of indigo and rose needles. Set player labels in Georgia over warm ivory. Keep controls flat. Dim the pitch behind inspection dialogs.

## Shapes

Slanted stripes and the skewed Replay badge echo the italic wordmark. Reserve circles for playback and selection. Give filters tight corners and dialogs a softer edge.

## Components

- **Playback and navigation.** Center the dark play icon on white. Hover turns the disc gold. Text controls turn gold on hover. Use a gold focus outline (2px with 2px offset) and dim unavailable buttons to 32% opacity.
- **Timeline.** Stack timestamp, player and action below each tick. Replace the current tick with a ringed gold dot.
- **Pitch.** Keep the selected grid fixed through camera changes. Use clipped hexagons by default and retain 12 × 8 as a comparison. In the overhead view, scale fill intensity by visible players per zone. Dash passes, draw shots solid and hatch unseen areas. In the goal sequence the preceding pass is dark indigo.
- **Zone inspector.** Selecting a spike opens a dialog with a sticky heading. Label partial views. Show sample sizes alongside five-minute means.

## Do's and Don'ts

- Do keep the replay label visible alongside the score.
- Do show team counts, coverage and the selected moment together.
- Don't treat an unseen zone as empty.
- Don't move spikes to match the illustration or connect gaps in tracking.
