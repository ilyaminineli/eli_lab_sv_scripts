var SCRIPT_TITLE = "VOCALOID Tuning Lab";
function getClientInfo() {
  return {
    name: SV.T(SCRIPT_TITLE),
    category: "eli_lab - VOCALOID Tuning Lab",
    author: "eli_lab",
    versionNumber: 5,
    minEditorVersion: 67840,
  };
}
function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}
var PARTICLES = [
  "は",
  "が",
  "を",
  "に",
  "へ",
  "と",
  "で",
  "も",
  "の",
  "ね",
  "よ",
  "さ",
  "ぞ",
  "な",
  "や",
];
var WEAK = [
  "っ",
  "ッ",
  "ー",
  "ん",
  "ン",
  "る",
  "れ",
  "ろ",
  "す",
  "つ",
  "く",
  "き",
];
var SPECIAL = ["っ", "ッ", "ー", "ん", "ン"];
var SMALL = "ゃゅょぁぇぃぉぅゎャュョァェィォゥヮ";
var RNG = Math.random;
function seedRandom(seed) {
  var s = (parseInt(seed, 10) || 1) >>> 0;
  if (!s) s = 1;
  RNG = function () {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function rand(a, b) {
  return a + RNG() * (b - a);
}
function pick(a) {
  return a[Math.floor(RNG() * a.length)];
}
function mora(s) {
  s = s || "";
  if (PARTICLES.indexOf(s) >= 0) return "particle";
  if (SPECIAL.indexOf(s) >= 0) return "special";
  if (WEAK.indexOf(s) >= 0) return "weak";
  for (var i = 0; i < s.length; i++)
    if (SMALL.indexOf(s.charAt(i)) >= 0) return "contracted";
  return s ? "content" : "unknown";
}
function nb(n, o) {
  var g = n.getParent(),
    i = n.getIndexInParent() + o;
  return i < 0 || i >= g.getNumNotes() ? null : g.getNote(i);
}
function analyze(n) {
  var p = nb(n, -1),
    x = nb(n, 1),
    q = SV.QUARTER,
    d = n.getDuration(),
    k = mora(n.getLyrics()),
    pi = p ? n.getPitch() - p.getPitch() : 0,
    ni = x ? x.getPitch() - n.getPitch() : 0,
    start = !p || n.getOnset() - p.getEnd() > q * 0.2,
    end = !x || x.getOnset() - n.getEnd() > q * 0.2;
  var imp =
    0.2 +
    clamp(d / (q * 2), 0, 1) * 0.3 +
    clamp(Math.max(Math.abs(pi), Math.abs(ni)) / 7, 0, 1) * 0.3;
  if (start) imp += 0.08;
  if (end) imp += 0.12;
  if (p && p.getPitch() === n.getPitch()) imp -= 0.08;
  if (x && x.getPitch() === n.getPitch()) imp += 0.06;
  if (k === "particle") imp -= 0.26;
  if (k === "weak" || k === "special") imp -= 0.1;
  imp = clamp(imp, 0.04, 1.35);
  var acc = imp;
  if (d < q * 0.7) acc += 0.12;
  if (Math.abs(pi) >= 5) acc += 0.16;
  if (Math.abs(ni) >= 5) acc += 0.2;
  if (end) acc += 0.14;
  if (k === "particle") acc -= 0.3;
  acc = clamp(acc, 0, 1.5);
  var vib = 0;
  if (k === "content" || k === "contracted") {
    if (d >= q * 3) vib = 0.94;
    else if (d >= q * 2) vib = 0.64;
    else if (d >= q * 1.5) vib = 0.28;
    else if (d >= q * 1.25) vib = 0.08;
    vib *= 0.62 + imp * 0.5;
    if (Math.abs(ni) >= 5) vib *= 0.68;
    if (Math.abs(pi) >= 5) vib *= 0.82;
    if (x && x.getPitch() === n.getPitch()) vib *= 1.2;
    if (end) vib *= 1.15;
    vib = clamp(vib, 0, 0.98);
  }
  return {
    kind: k,
    imp: imp,
    acc: acc,
    vib: vib,
    pi: pi,
    ni: ni,
    start: start,
    end: end,
  };
}
function add(auto, n, pts) {
  var s = n.getOnset(),
    e = n.getEnd(),
    last = null;
  for (var i = 0; i < pts.length; i++) {
    var t = Math.round(s + clamp(pts[i][0], 0, 1) * (e - s));
    if (last !== null && t <= last) t = last + 1;
    if (t > e) t = e;
    auto.add(t, clamp(pts[i][1], -1200, 1200));
    last = t;
  }
}
var MODELS = [
  { name: "Classic", attack: 14, vib: 5, cycles: 2, onset: 0.48, ending: 7 },
  { name: "V1", attack: 18, vib: 6, cycles: 2, onset: 0.45, ending: 9 },
  { name: "V2", attack: 23, vib: 8, cycles: 3, onset: 0.4, ending: 12 },
  {
    name: "2008 Emotional",
    attack: 28,
    vib: 10,
    cycles: 3,
    onset: 0.32,
    ending: 15,
  },
  {
    name: "2008 Extreme",
    attack: 38,
    vib: 14,
    cycles: 4,
    onset: 0.25,
    ending: 22,
  },
];
function attack(auto, n, a, p, profile, extreme) {
  var d = n.getDuration(),
    dir =
      a.pi > 0
        ? 1
        : a.pi < 0
          ? -1
          : a.ni > 0
            ? 1
            : a.ni < 0
              ? -1
              : pick([-1, 1]),
    amt =
      profile.attack *
      (0.3 + a.imp * 0.78) *
      (0.55 + clamp(Math.abs(a.pi) / 7, 0, 1) * 0.65);
  if (extreme) amt *= 1.22;
  if (a.kind === "particle") amt *= 0.28;
  if (a.kind === "weak" || a.kind === "special") amt *= 0.45;
  if (a.pi === 0 && a.ni === 0) amt *= 0.72;
  add(auto, n, [
    [0, 0],
    [rand(0.018, 0.055), dir * amt * rand(0.45, 0.95)],
    [rand(0.07, 0.15), dir * amt * rand(0.35, extreme ? 1.1 : 0.72)],
    [rand(0.16, 0.26), rand(-2, 2)],
  ]);
}
function accent(auto, n, a, level, extreme) {
  if (a.acc < 0.06) return;
  var d = n.getDuration(),
    dir = a.ni > 0 ? 1 : a.ni < 0 ? -1 : a.pi > 0 ? 1 : -1,
    amt = level * a.acc;
  if (a.kind === "particle") amt *= 0.16;
  if (a.kind === "weak" || a.kind === "special") amt *= 0.45;
  if (extreme) amt *= 1.22;
  add(auto, n, [
    [0, 0],
    [rand(0.2, 0.34), dir * amt * rand(0.45, 1)],
    [rand(0.4, 0.58), dir * amt * rand(-0.2, 0.18)],
    [0.75, 0],
  ]);
}
function vibrato(auto, n, a, depth, cycles, onset, extreme, instability) {
  if (a.vib <= 0) return;
  var s = n.getOnset(),
    e = n.getEnd(),
    d = e - s,
    vs = s + d * onset,
    vd = e - vs;
  if (vd < SV.QUARTER * 0.45) return;
  var points = Math.max(5, cycles * 2 + 1),
    phase = rand(-0.35, 0.35),
    prev = 0;
  for (var i = 0; i <= points; i++) {
    var x = i / points,
      t = vs + vd * x,
      w = Math.sin(x * cycles * Math.PI * 2 + phase);
    if (extreme) w = w * 0.8 + Math.sin(x * cycles * Math.PI * 4 + phase) * 0.2;
    var env = clamp(x / 0.18, 0, 1) * (1 - Math.max(0, x - 0.78) * 0.8),
      v = w * depth * env * rand(1 - instability, 1 + instability);
    v = prev * 0.15 + v * 0.85;
    prev = v;
    auto.add(Math.round(t), clamp(v, -1200, 1200));
  }
  auto.add(Math.round(e), 0);
}
function main() {
  var r = SV.showCustomDialog({
    title: SV.T(SCRIPT_TITLE),
    message:
      "Context-aware VOCALOID-era pitch generator. Analysis is calculated directly from the current note group; no cache or pre-analysis step is required.",
    buttons: "OkCancel",
    widgets: [
      {
        name: "era",
        type: "ComboBox",
        label: "Model",
        choices: ["Classic", "V1", "V2", "2008 Emotional", "2008 Extreme"],
        default: 4,
      },
      {
        name: "accent",
        type: "ComboBox",
        label: "Accent intelligence",
        choices: ["Low", "Medium", "High", "Extreme"],
        default: 2,
      },
      {
        name: "vibrato",
        type: "ComboBox",
        label: "Vibrato coverage",
        choices: ["Sparse", "Classic", "Aggressive", "Off"],
        default: 1,
      },
      {
        name: "instability",
        type: "ComboBox",
        label: "Instability",
        choices: ["Low", "Medium", "High", "Extreme"],
        default: 2,
      },
      {
        name: "clear",
        type: "ComboBox",
        label: "Clear selected Pitch Deviation",
        choices: ["Yes", "No"],
        default: 0,
      },
      { name: "seed", type: "TextBox", label: "Seed", default: "2008" },
    ],
  });
  if (!r.status) return;
  seedRandom(r.answers.seed);
  var notes = SV.getMainEditor().getSelection().getSelectedNotes();
  if (!notes.length) {
    SV.showMessageBox(SV.T(SCRIPT_TITLE), SV.T("Please select notes."));
    return;
  }
  notes.sort(function (a, b) {
    return a.getOnset() - b.getOnset();
  });
  var profile = MODELS[parseInt(r.answers.era)],
    extreme = parseInt(r.answers.era) === 4,
    accentLevel = [0.55, 0.9, 1.35, 1.9][parseInt(r.answers.accent)],
    vMode = parseInt(r.answers.vibrato),
    inst = [0.05, 0.12, 0.22, 0.34][parseInt(r.answers.instability)],
    coverage = [0.55, 0.85, 1.15, 0][vMode];
  if (parseInt(r.answers.clear) === 0)
    for (var c = 0; c < notes.length; c++)
      notes[c]
        .getParent()
        .getParameter("pitchDelta")
        .remove(notes[c].getOnset(), notes[c].getEnd());
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i],
      a = analyze(n),
      auto = n.getParent().getParameter("pitchDelta");
    attack(auto, n, a, null, profile, extreme);
    accent(auto, n, a, accentLevel * 12, extreme);
    if (vMode !== 3 && RNG() < a.vib * coverage) {
      vibrato(
        auto,
        n,
        a,
        profile.vib * (0.8 + inst * 0.55),
        profile.cycles,
        profile.onset,
        extreme,
        inst,
      );
    }
    if (i === notes.length - 1 && n.getDuration() > SV.QUARTER * 0.75)
      add(auto, n, [
        [0.82, -profile.ending * (0.75 + inst * 0.5)],
        [0.95, -profile.ending * (0.35 + inst * 0.35)],
        [1, 0],
      ]);
  }
  SV.finish();
}
