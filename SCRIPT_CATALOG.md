# eli_lab Script Catalog

## Target

**Synthesizer V Studio Pro 1.11.0b1 / Synthesizer V Engine 2.8.1**

This document maps the repository by workflow rather than by implementation history.

---

## 1. Architecture

```text
eli_lab
│
├── Basic
│   └── repeatable editing operations
├── Music Creation
│   └── note generation / variation / workflow helpers
├── Pitch Baker
│   └── SynthV pitch → sparse / damaged / stylized pitch
├── VOCALOID Tuning Lab
│   └── flat notes → deliberate old-school VOCALOID grammar
└── VOCALOID Utilities
    └── bake / reset / scale / offset / Japanese helpers
```

The visible menu family is defined by each script's `category`. The physical `vocaloid_emulation` directory is retained for compatibility with the existing setup.

---

# 2. Pitch Baker

## Contour Engine

Complete artificial pitch contours with phrase-aware attacks, repeated-note instability and interval gestures.

## Gesture Engine

Recognizable one-note gestures: Scoop, Overshoot, Fall/Rise, Crack and Kink. Supports deterministic seed, replacement mode and density.

## Vibrato Engine

Selective vibrato rather than universal vibrato. Long notes, phrase position, intervals and weak morae affect eligibility.

## Decimation Engine

Turns dense Pitch Deviation into sparse editable geometry while preserving selected-note boundaries and important extrema.

---

# 3. VOCALOID Tuning Lab

The Lab is a behavioral model inspired by early VOCALOID tuning. It intentionally favors **controlled artificiality** rather than modern naturalness.

## Shared concepts

Every Lab engine uses the same direct, live analysis rules:

- Japanese mora class
- duration
- previous / next melodic interval
- repeated pitch
- phrase start / end
- melodic jump
- accent importance
- vibrato eligibility
- transition eligibility

There is **no runtime analysis cache** and no prerequisite analyzer pass.

## Diagnostic tools

- **VOCALOID Mora Classifier** — displays lyric classification without changing the project.
- **VOCALOID Phrase Analyzer** — displays phrase, duration and interval analysis without changing the project.
- **VOCALOID Lab Diagnostic** — reports host/version, selection, groups, Pitch Deviation point counts and duplicate timestamps.

## Main engines

### VOCALOID Tuning Lab

Master model selector: Classic, V1, V2, 2008 Emotional, 2008 Extreme.

### VOCALOID Accent Engine

Selective intra-note accents with density, shape, particle policy, long-note policy, deterministic seed and replace/merge behavior.

### VOCALOID Inter-Note Accent

Selective transition gestures: Scoop Into Next, Dip Between, Overshoot Next, Double Accent and Broken. Includes density, timing, interval weighting, particle policy and seed.

### VOCALOID 2008 Extreme

Reference extreme preset with strong attacks, selective accents, phrase-final falls, mathematical/mechanical vibrato, repeated-note instability and particle suppression.

**Extreme means larger events, not an event on every note.**

### VOCALOID 2008 Full Stack

Integrated test preset:

```text
CLEAR SELECTED RANGES
        ↓
2008 Extreme base
        ↓
Accent layer
        ↓
Inter-note layer
        ↓
final Pitch Deviation
```

Suggested starting test: Extreme / Selective / Aggressive / Normal inter-note / Normal accent / seed 2008.

---

# 4. VOCALOID expression geometry

## VOCALOID Pitch Stepper

Turns smooth Pitch Deviation into deliberate discrete, angular geometry.

Modes:

- Classic Steps
- Angular VOCALOID
- 2008 Extreme
- Mechanical

Controls:

- 2–6 steps per note
- step strength
- timing irregularity
- low / medium / high preservation of the original curve
- deterministic seed
- replace selected range

Unlike Decimation, Stepper does not merely remove points. It **reinterprets the curve as a sequence of conspicuous pitch states**, then adds short attack/settle edges on longer notes.

Recommended starting point:

```text
Mode: Angular VOCALOID
Steps: 3
Strength: 70%
Timing irregularity: 15–20%
Preserve: Medium
Seed: 2008
```

For the screenshot-like extreme geometry:

```text
Mode: 2008 Extreme
Steps: 4
Strength: 85–100%
Timing irregularity: 20–35%
```

## VOCALOID Vibrato Gate

Attempts to remove alternating high-frequency vibrato-like points while preserving strong attacks, falls and other large events.

## VOCALOID Phrase Ending Engine

Dedicated phrase-final falls: Simple Fall, Late Drop, Drop-Hold-Fall and Broken Ending.

---

# 5. VOCALOID Utilities

- Bake SynthV Pitch
- Pitch Reset Utility
- Japanese Mora Utility
- Scale Pitch Deviation
- Offset Pitch Deviation

The bake/reset tools are deliberately compatible with the Studio 1.x workflow.

---

# 6. Recommended workflows

## Flat notes → old-school tuning

```text
Pitch Reset Utility
        ↓
VOCALOID 2008 Extreme
        ↓
VOCALOID Pitch Stepper
        ↓
Accent / Inter-Note Accent (optional)
```

Or:

```text
Pitch Reset Utility
        ↓
VOCALOID 2008 Full Stack
        ↓
VOCALOID Pitch Stepper (optional)
```

## SynthV-generated pitch → old-school geometry

```text
Bake SynthV Pitch
        ↓
VOCALOID 2008 Full Stack
        ↓
VOCALOID Pitch Stepper
        ↓
Pitch Baker Decimation (optional)
```

## Removing unwanted modern vibrato

```text
VOCALOID Vibrato Gate
        ↓
VOCALOID 2008 Extreme / Full Stack
```

---

# 7. Future priorities

1. Pitch Deviation Copy / Paste / Normalize.
2. Phrase Accent Engine — one major gesture per phrase rather than one per note.
3. Better phoneme-aware accent placement where safe in the 1.x API.
4. A/B seed workflow for rapidly generating repeatable tuning variants.
5. Cross-script gesture vocabulary so Baker and Tuning Lab can share recognizable gesture families.

The collection should evolve toward a coherent **tuning language**, not a pile of unrelated randomizers.
