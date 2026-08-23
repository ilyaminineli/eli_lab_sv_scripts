# VOCALOID Tuning Lab — Architecture

This is the design document for the VOCALOID-style tuning system in `eli_lab_sv_scripts`.

**Runtime target:** Synthesizer V Studio Pro 1.11.0b1 / Synthesizer V Engine 2.8.1.

## Core idea

The Lab is a **behavioral tuning laboratory**, not a historical source-code reconstruction. It takes flat or baked SynthV pitch and applies a deliberately old-school expressive grammar:

```text
flat / baked pitch
       ↓
 Japanese mora + phrase context
       ↓
 importance / accent / vibrato / transition decisions
       ↓
 historical-style gesture model
       ↓
 Pitch Deviation
```

The intelligence is primarily in deciding **which notes deserve expression**. Extreme settings are intentional; uniform expression is not.

## Compatibility

All Lab scripts target **Synthesizer V Studio Pro 1.11.0b1** and use `minEditorVersion: 67840`.

Do not introduce Studio 2.x-only APIs into this family. In particular, the Lab does not require Pitch Control objects, Retakes, `getDetune()`, or Studio 2.x computed-pitch workflows.

There is no runtime analysis cache. Earlier cache experiments using script-data communication were removed because they were unnecessary and failed in the target workflow.

## Shared conceptual layer

Every Lab engine follows the same design vocabulary and calculates context directly from the real parent `NoteGroup`:

```text
moraClass
prevInterval
nextInterval
same-pitch repetition
duration
phraseStart
phraseEnd
melodic jump
importance
accent eligibility
vibrato eligibility
transition eligibility
```

The **Mora Classifier** and **Phrase Analyzer** are diagnostic tools only. They never need to be run before another engine.

### Mora classes

```text
content       normal lexical material
contracted    small-kana / contracted syllable heuristic
particle      common grammatical particles
weak          consonant-heavy / weak-ending heuristic
special       っ / ん / ー
unknown       empty or unclassified
```

## The three expression layers

### 1. Intra-note Accent

`VOCALOID Accent Engine`

Decorates selected individual notes. It is now **selective** rather than producing the same pitch gesture on every selected note.

Controls include:

- Light / Classic / Hard / Extreme strength
- Sparse / Selective / Dense / Almost every density
- Rise-Fall / Snap / Overshoot / Broken / Fall-Then-Hit
- particle policy
- long-note policy
- deterministic seed
- replace / merge behavior

### 2. Inter-note Accent

`VOCALOID Inter-Note Accent`

Creates events around note boundaries instead of inside every note.

Styles:

- Scoop Into Next
- Dip Between
- Overshoot Next
- Double Accent
- Broken

It now has its own density control, deterministic seed and optional clearing behavior. Large melodic intervals can be reduced or emphasized.

### 3. Historical model

`VOCALOID 2008 Extreme`

The reference extreme model. It combines:

- selective hard attacks
- phrase-final falls
- repeated-note instability
- long-note mathematical vibrato
- mechanical vibrato option
- particle suppression
- interval-sensitive exaggeration

It no longer decorates every note. **Extreme means extreme events, not extreme everywhere.**

## Full-stack test

`VOCALOID 2008 Full Stack` is the recommended A/B laboratory tool.

It applies the three layers in one operation:

```text
             CLEAR ONCE
                 ↓
        2008 Extreme base
                 ↓
          Accent layer
                 ↓
       Inter-note layer
                 ↓
          final curve
```

This matters because running independent scripts with destructive replacement enabled can erase the layer produced by the previous script. The Full Stack avoids that problem and gives us a repeatable combined test.

Controls:

- 2008 intensity
- overall density
- vibrato model
- inter-note layer density
- accent layer density
- deterministic seed

For the aesthetic being developed in this project, start with:

```text
Intensity:        Extreme
Overall density:  Selective
Vibrato:          Aggressive
Inter-note:       Normal
Accent:           Normal
Seed:             2008
```

Then compare the same phrase with different seeds.

## Diagnostic tools

### VOCALOID Mora Classifier

Displays the Lab's Japanese lyric classification. No project changes.

### VOCALOID Phrase Analyzer

Displays note duration, interval, phrase-boundary and importance analysis. No project changes.

### VOCALOID Lab Diagnostic

A new technical QA utility. It reports:

- SynthV host/version
- selected notes
- number of note groups
- Pitch Deviation points in selected ranges
- non-zero point count
- duplicate timestamps observed

It does not modify the project.

Use it when a generated curve looks suspiciously flat, dense or broken.

## Recommended test protocol

### Test A — individual engines

```text
Pitch Reset Utility
        ↓
VOCALOID 2008 Extreme
        ↓
listen / inspect
```

Then reset and test:

```text
Pitch Reset Utility
        ↓
VOCALOID Accent Engine
```

Then:

```text
Pitch Reset Utility
        ↓
VOCALOID Inter-Note Accent
```

### Test B — combined engine

```text
Pitch Reset Utility
        ↓
VOCALOID 2008 Full Stack
```

This is the most important test because it shows whether the three expressive layers complement one another instead of fighting.

### Test C — baked SynthV performance

```text
Bake SynthV Pitch
        ↓
VOCALOID 2008 Full Stack
        ↓
Pitch Baker Decimation
```

The final decimation is optional. Use it when the curve is musically good but visually too dense.

## What a good result should look like

The target is **not** a smooth human pitch curve.

A good result should have:

- mostly quiet notes
- occasional conspicuous pitch attacks
- stronger behavior at phrase boundaries
- asymmetric note transitions
- a few long-note vibratos rather than universal vibrato
- visible mathematical / angular structures
- greater instability around repeated notes and large intervals
- particles that usually remain comparatively quiet

The contrast between quiet and exaggerated notes is essential.

## Next additions

The most useful next utilities are:

1. **VOCALOID Vibrato Gate** — remove ordinary vibrato while preserving accents and attacks.
2. **VOCALOID Phrase Ending Engine** — dedicated final-note falls / tails.
3. **VOCALOID Pitch Stepper** — convert smooth deviations into deliberate stepped/quantized old-school geometry.
4. **Pitch Deviation Copy / Paste / Normalize** — workflow utilities for comparing models.
5. **Japanese phoneme-aware accent placement** — use available 1.x phoneme/timing information where safely supported.
6. **A/B seed and intensity testing workflow** — quickly regenerate variants without losing the current result.

The Lab should grow as a coherent **tuning language**: analysis rules decide where expression belongs; each historical model decides how that expression behaves.
