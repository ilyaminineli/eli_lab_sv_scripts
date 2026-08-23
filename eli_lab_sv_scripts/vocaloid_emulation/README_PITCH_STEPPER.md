# VOCALOID Pitch Stepper

Turns smooth Pitch Deviation into deliberately angular, point-based pitch movement for the VOCALOID Tuning Lab.

Target: **Synthesizer V Studio Pro 1.11.0b1 / Engine 2.8.1**.

## Why it exists

The early VOCALOID aesthetic is not only about pitch range. It is also about **geometry**: a smooth modern curve can be replaced by a few conspicuous points, short attacks, overshoots, settles and mechanical steps.

Pitch Stepper is therefore a geometry tool, not a vibrato generator.

## Modes

- Classic Steps — restrained angularization
- Angular VOCALOID — stronger discrete movements
- 2008 Extreme — exaggerated steps and attacks
- Mechanical — rigid, synthetic movement

## Workflow

```text
flat notes
   ↓
VOCALOID Tuning Lab / 2008 Extreme
   ↓
VOCALOID Pitch Stepper
   ↓
Accent / Inter-Note Accent (optional)
   ↓
Decimation (optional)
```

It can also be used on an existing SynthV Pitch Deviation curve to make it less smooth.

## Recommended starting point

```text
Mode: Angular VOCALOID
Steps: 3
Strength: 70%
Timing irregularity: 15–20%
Preserve existing shape: Medium
Seed: 2008
```

For the screenshot-like extreme aesthetic:

```text
Mode: 2008 Extreme
Steps: 4
Strength: 85–100%
Timing irregularity: 20–35%
```

The seed makes repeated experiments reproducible.
