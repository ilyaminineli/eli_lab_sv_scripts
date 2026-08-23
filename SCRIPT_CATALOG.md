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
│
├── Music Creation
│   └── note generation / variation / workflow helpers
│
├── Pitch Baker
│   └── SynthV pitch → sparse / damaged / stylized pitch
│
├── VOCALOID Tuning Lab
│   └── flat notes → deliberate old-school VOCALOID grammar
│
└── VOCALOID Utilities
    └── bake / reset / scale / offset / Japanese helpers
```

The visible menu family is defined by each script's `category`. The physical `vocaloid_emulation` directory is retained for compatibility with the existing setup.

---

# 2. Pitch Baker

## Contour Engine

Complete artificial pitch contours with phrase-aware attacks, repeated-note instability and interval gestures.

## Gesture Engine

Recognizable one-note gestures:

- Scoop Up / Down
- Overshoot Up / Down
- Fall / Rise
- Crack
- Kink

Supports deterministic seed, replacement mode and density.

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

### VOCALOID Mora Classifier

Displays the Lab's Japanese lyric classification without changing the project.

### VOCALOID Phrase Analyzer

Displays phrase, duration and interval analysis without changing the project.

### VOCALOID Lab Diagnostic

Technical QA tool reporting host/version, selected notes, note groups, Pitch Deviation point counts and duplicate timestamps. It does not modify the project.

## Main engines

### VOCALOID Tuning Lab

Master model selector:

- Classic
- V1
- V2
- 2008 Emotional
- 2008 Extreme

### VOCALOID Accent Engine

Selective intra-note accents.

Controls:

- Light / Classic / Hard / Extreme
- Sparse / Selective / Dense / Almost every
- Rise-Fall / Snap / Overshoot / Broken / Fall-Then-Hit
- particle policy
- long-note policy
- deterministic seed
- replace / merge behavior

The important change is **selection intelligence**: it no longer puts a visually similar accent on every selected note.

### VOCALOID Inter-Note Accent

Selective transition gestures around neighboring-note boundaries:

- Scoop Into Next
- Dip Between
- Overshoot Next
- Double Accent
- Broken

Includes density, timing, interval weighting, particle policy, seed and optional replacement.

### VOCALOID 2008 Extreme

Reference extreme preset:

- strong attacks
- selective accent probability
- phrase-final falls
- long-note mathematical vibrato
- mechanical vibrato option
- repeated-note instability
- particle suppression
- deterministic seed

**Extreme means larger events, not an event on every note.**

### VOCALOID 2008 Full Stack

Integrated test preset that merges all three layers in one operation:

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

This is the recommended way to evaluate whether the three engines complement each other.

Suggested starting test:

```text
2008 intensity: Extreme
overall density: Selective
vibrato: Aggressive
inter-note: Normal
accent: Normal
seed: 2008
```

---

# 4. New VOCALOID expression utilities

## VOCALOID Vibrato Gate

Attempts to remove alternating high-frequency vibrato-like points while preserving strong attacks, falls and other large events.

This is intentionally conservative and should be treated as an experimental destructive utility.

## VOCALOID Phrase Ending Engine

Dedicated phrase-final falls:

- Simple Fall
- Late Drop
- Drop-Hold-Fall
- Broken Ending

Only phrase-ending notes are affected; ordinary interior notes are ignored.

---

# 5. VOCALOID Utilities

Current workflow utilities include:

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
VOCALOID Accent Engine
        ↓
VOCALOID Inter-Note Accent
```

Or simply:

```text
Pitch Reset Utility
        ↓
VOCALOID 2008 Full Stack
```

## SynthV-generated pitch → old-school geometry

```text
Bake SynthV Pitch
        ↓
VOCALOID 2008 Full Stack
        ↓
Pitch Baker Decimation (optional)
```

## Removing unwanted modern vibrato

```text
VOCALOID Vibrato Gate
        ↓
VOCALOID 2008 Extreme / Full Stack
```

## Phrase endings only

```text
VOCALOID Phrase Ending Engine
```

---

# 7. Future priorities

1. **VOCALOID Pitch Stepper** — deliberately stepped / angular pitch geometry.
2. **Pitch Deviation Copy / Paste / Normalize** — compare and reuse tuning gestures.
3. **Phrase Accent Engine** — one major gesture per phrase rather than one per note.
4. **Japanese phoneme-aware accent placement** where safe in the 1.x API.
5. **A/B seed workflow** for rapidly generating repeatable tuning variants.

The collection should evolve toward a coherent **tuning language**, not a pile of unrelated randomizers.
