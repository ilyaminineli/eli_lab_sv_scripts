# VOCALOID Tuning Lab

A shared **behavioral tuning language** for deliberately artificial VOCALOID-style pitch inside Synthesizer V.

## Target runtime

```text
Synthesizer V Studio Pro 1.11.0b1
Synthesizer V Engine 2.8.1
```

## Architecture

```text
                    SELECTED NOTES
                         │
                         ▼
              Japanese Mora Rules
                         │
                         ▼
              Phrase / Note Analysis
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
       Accent         Vibrato       Transition
       Score           Score           Score
          │              │              │
          └──────────────┼──────────────┘
                         ▼
                   Tuning Model
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
       Classic       V1 / V2       2008 Extreme
```

The shared layer is **conceptual**, not a runtime cache. Every engine calculates context directly from the actual `NoteGroup`.

## No analysis cache

The Lab intentionally does **not** depend on script-data communication between scripts. No analyzer needs to be run before an engine.

The Phrase Analyzer and Mora Classifier are diagnostics only.

## Expression layers

### VOCALOID Accent Engine

Selective intra-note accents.

- Light / Classic / Hard / Extreme
- Sparse / Selective / Dense / Almost every
- Rise-Fall / Snap / Overshoot / Broken / Fall-Then-Hit
- particle policy
- long-note policy
- deterministic seed
- replace / merge behavior

The engine deliberately leaves many notes mostly flat. Important notes get the conspicuous gestures.

### VOCALOID Inter-Note Accent

Adds expression at note boundaries rather than decorating every note interior.

- Scoop Into Next
- Dip Between
- Overshoot Next
- Double Accent
- Broken

Includes transition density, timing, large-interval weighting, particle policy, deterministic seed and optional replacement.

### VOCALOID 2008 Extreme

Reference extreme model:

- selective hard attacks
- phrase-final drops
- repeated-note instability
- long-note mathematical vibrato
- aggressive / mechanical vibrato
- particle suppression
- deterministic seed

**Extreme means larger selected events, not an accent on every note.**

### VOCALOID 2008 Full Stack

The combined laboratory test. It performs one clear pass and then merges:

```text
2008 Extreme base
       ↓
Accent layer
       ↓
Inter-note layer
```

This is preferable to running the three destructive scripts manually because their replacement options can otherwise erase the previous layer.

Recommended first test:

```text
2008 intensity: Extreme
overall density: Selective
vibrato: Aggressive
inter-note: Normal
accent: Normal
seed: 2008
```

Then regenerate with another seed and compare the curves.

## Diagnostics

### VOCALOID Mora Classifier

Displays the Japanese singing heuristic for selected lyrics. No changes.

### VOCALOID Phrase Analyzer

Displays live phrase/interval/importance analysis. No changes.

### VOCALOID Lab Diagnostic

Reports:

- SynthV host/version
- selected notes
- note groups
- Pitch Deviation point count
- non-zero point count
- duplicate timestamps

No project changes.

## Additional expression utilities

### VOCALOID Vibrato Gate

Experimental destructive cleaner. Attempts to remove alternating vibrato-like point patterns while preserving strong pitch events.

### VOCALOID Phrase Ending Engine

Adds dedicated phrase-final gestures:

- Simple Fall
- Late Drop
- Drop-Hold-Fall
- Broken Ending

It only targets actual phrase endings.

## Recommended workflows

### Flat notes

```text
Pitch Reset Utility
        ↓
VOCALOID 2008 Full Stack
```

For separate experiments:

```text
Pitch Reset Utility
        ↓
2008 Extreme
```

then reset and test Accent Engine and Inter-Note Accent independently.

### SynthV-generated pitch

```text
Bake SynthV Pitch
        ↓
VOCALOID 2008 Full Stack
        ↓
Pitch Baker Decimation (optional)
```

### Remove unwanted modern vibrato

```text
VOCALOID Vibrato Gate
        ↓
VOCALOID 2008 Extreme / Full Stack
```

## Compatibility rule

Do not introduce Studio 2.x-only APIs into this Lab.

The target is strictly:

**Synthesizer V Studio Pro 1.11.0b1 / Engine 2.8.1**

The Lab stays within the Studio 1.x primitives used by this repository.
