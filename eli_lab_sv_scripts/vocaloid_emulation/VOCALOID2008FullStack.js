var SCRIPT_TITLE = "VOCALOID 2008 Full Stack";
function getClientInfo() {
  return {
    name: SV.T(SCRIPT_TITLE),
    category: "eli_lab - VOCALOID Tuning Lab",
    author: "eli_lab",
    versionNumber: 2,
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
  ],
  WEAK = [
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
  ],
  SPECIAL = ["っ", "ッ", "ー", "ん", "ン"],
  SMALL = "ゃゅょぁぇぃぉぅゎャュョァェィォゥヮ";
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
function kind(s) {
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
function ctx(n) {
  var p = nb(n, -1),
    x = nb(n, 1),
    q = SV.QUARTER,
    d = n.getDuration(),
    k = kind(n.getLyrics()),
    pi = p ? n.getPitch() - p.getPitch() : 0,
    ni = x ? x.getPitch() - n.getPitch() : 0,
    start = !p || n.getOnset() - p.getEnd() > q * 0.2,
    end = !x || x.getOnset() - n.getEnd() > q * 0.2,
    s =
      0.14 +
      clamp(d / (q * 2), 0, 1) * 0.28 +
      clamp(Math.max(Math.abs(pi), Math.abs(ni)) / 7, 0, 1) * 0.3;
  if (start) s += 0.08;
  if (end) s += 0.16;
  if (p && p.getPitch() === n.getPitch()) s -= 0.1;
  if (x && x.getPitch() === n.getPitch()) s += 0.08;
  if (k === "particle") s -= 0.34;
  if (k === "weak" || k === "special") s -= 0.14;
  if (Math.abs(pi) >= 5) s += 0.14;
  if (Math.abs(ni) >= 5) s += 0.18;
  return {
    kind: k,
    score: clamp(s, 0, 1.5),
    pi: pi,
    ni: ni,
    start: start,
    end: end,
  };
}
function add(auto, t, v) {
  auto.add(Math.round(t), clamp(v, -1200, 1200));
}
function curve(auto, n, pts) {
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
function main() {
  var r = SV.showCustomDialog({
    title: SV.T(SCRIPT_TITLE),
    message:
      "Integrated test stack: 2008 Extreme base + selective accents + inter-note transitions. One clear pass, then all three layers are merged.",
    buttons: "OkCancel",
    widgets: [
      {
        name: "intensity",
        type: "ComboBox",
        label: "2008 intensity",
        choices: ["Strong", "Extreme", "Maximum"],
        default: 1,
      },
      {
        name: "density",
        type: "ComboBox",
        label: "Overall density",
        choices: ["Sparse", "Selective", "Dense"],
        default: 1,
      },
      {
        name: "vibrato",
        type: "ComboBox",
        label: "Vibrato",
        choices: ["Sparse", "Classic", "Aggressive", "Mechanical"],
        default: 2,
      },
      {
        name: "transitions",
        type: "ComboBox",
        label: "Inter-note layer",
        choices: ["Off", "Sparse", "Normal", "Dense"],
        default: 2,
      },
      {
        name: "accents",
        type: "ComboBox",
        label: "Accent layer",
        choices: ["Off", "Sparse", "Normal", "Dense"],
        default: 2,
      },
      { name: "seed", type: "TextBox", label: "Seed", default: "2008" },
    ],
  });
  if (!r.status) return;
  var notes = SV.getMainEditor().getSelection().getSelectedNotes();
  if (!notes.length) {
    SV.showMessageBox(SV.T(SCRIPT_TITLE), SV.T("Please select notes."));
    return;
  }
  notes.sort(function (a, b) {
    return a.getOnset() - b.getOnset();
  });
  seedRandom(r.answers.seed);
  var intensity = [1.25, 1.65, 2.05][parseInt(r.answers.intensity)],
    dens = [0.36, 0.6, 0.84][parseInt(r.answers.density)],
    vm = parseInt(r.answers.vibrato),
    depth = [9, 13, 18, 22][vm],
    mechanical = vm === 3;
  for (var z = 0; z < notes.length; z++)
    notes[z]
      .getParent()
      .getParameter("pitchDelta")
      .remove(notes[z].getOnset(), notes[z].getEnd());
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i],
      a = ctx(n),
      d = n.getDuration(),
      auto = n.getParent().getParameter("pitchDelta"),
      jump = clamp(Math.max(Math.abs(a.pi), Math.abs(a.ni)) / 5, 0, 1.5),
      chance = clamp(
        dens * (0.55 + clamp(a.score / 1.15, 0, 1) * 0.55),
        0.05,
        0.97,
      );
    if (a.kind === "particle") chance *= 0.18;
    if (a.kind === "weak" || a.kind === "special") chance *= 0.42;
    if (a.end) chance *= 1.22;
    if (RNG() < clamp(chance, 0, 0.98)) {
      var dir =
          a.ni > 0
            ? 1
            : a.ni < 0
              ? -1
              : a.pi > 0
                ? 1
                : a.pi < 0
                  ? -1
                  : RNG() < 0.5
                    ? -1
                    : 1,
        amt = 26 * intensity * (0.65 + jump * 0.55) * (0.7 + a.score * 0.55);
      if (a.kind === "particle") amt *= 0.22;
      if (a.kind === "weak" || a.kind === "special") amt *= 0.45;
      if (a.end) amt *= 1.16;
      curve(auto, n, [
        [0, 0],
        [rand(0.018, 0.05), dir * amt * rand(0.55, 1)],
        [rand(0.07, 0.14), dir * amt * rand(0.3, 0.95)],
        [rand(0.16, 0.25), rand(-4, 4)],
      ]);
    }
    if (
      a.kind !== "particle" &&
      a.kind !== "weak" &&
      a.kind !== "special" &&
      d >= SV.QUARTER * 1.25
    ) {
      var vp = clamp(a.score * 0.72 * 1.2, 0, 0.98);
      if (Math.abs(a.ni) >= 5) vp *= 0.65;
      if (RNG() < vp) {
        var vs = n.getOnset() + d * (mechanical ? 0.22 : 0.27),
          ve = n.getEnd(),
          cycles = Math.min(
            8,
            Math.max(2, Math.round((d / SV.QUARTER) * (mechanical ? 2 : 1.55))),
          ),
          points = cycles * 2 + 1;
        for (var p = 0; p <= points; p++) {
          var x = p / points,
            w = mechanical
              ? p % 2
                ? -1
                : 1
              : Math.sin(x * cycles * Math.PI * 2 + rand(-0.25, 0.25)),
            env = clamp(x / 0.15, 0, 1) * (1 - Math.max(0, x - 0.82) * 0.9);
          add(
            auto,
            vs + (ve - vs) * x,
            w * depth * intensity * env * rand(0.82, 1.18),
          );
        }
        add(auto, ve, 0);
      }
    }
    if (a.end && d > SV.QUARTER)
      curve(auto, n, [
        [0.84, -22 * intensity],
        [0.95, -28 * intensity],
        [1, 0],
      ]);
  }
  var ac = parseInt(r.answers.accents),
    acDen = [0, 0.28, 0.55, 0.8][ac],
    acStrength = 18;
  for (var j = 0; j < notes.length; j++) {
    if (!acDen) break;
    var n2 = notes[j],
      a2 = ctx(n2),
      chance2 = clamp(acDen * (0.48 + a2.score * 0.66), 0.02, 0.95);
    if (a2.kind === "particle") chance2 *= 0.22;
    if (a2.kind === "weak" || a2.kind === "special") chance2 *= 0.45;
    if (a2.end) chance2 *= 1.2;
    if (RNG() > chance2) continue;
    var dir2 =
        a2.ni > 0 ? 1 : a2.ni < 0 ? -1 : a2.pi > 0 ? 1 : a2.pi < 0 ? -1 : 1,
      amt2 = acStrength * (0.65 + a2.score * 0.55);
    curve(n2.getParent().getParameter("pitchDelta"), n2, [
      [0, 0],
      [0.1, dir2 * amt2],
      [0.22, -dir2 * amt2 * 0.18],
      [0.42, dir2 * amt2 * 0.55],
      [1, 0],
    ]);
  }
  var tr = parseInt(r.answers.transitions),
    trDen = [0, 0.28, 0.58, 0.82][tr],
    base = 24;
  for (var k = 0; k < notes.length - 1; k++) {
    if (!trDen) break;
    var l = notes[k],
      n3 = notes[k + 1];
    if (l.getParent() !== n3.getParent() || l.getEnd() > n3.getOnset())
      continue;
    var a3 = ctx(n3),
      jump3 = Math.abs(n3.getPitch() - l.getPitch()),
      chance3 = clamp(
        trDen * (0.5 + a3.score * 0.62 + (jump3 >= 5 ? 0.12 : 0)),
        0.03,
        0.96,
      );
    if (a3.kind === "particle") chance3 *= 0.3;
    if (RNG() > chance3) continue;
    var b = n3.getOnset(),
      pre = Math.min(
        0.065 * SV.QUARTER,
        l.getDuration() * 0.18,
        n3.getDuration() * 0.18,
      ),
      post = Math.min(0.065 * SV.QUARTER, n3.getDuration() * 0.22),
      dir3 =
        n3.getPitch() > l.getPitch()
          ? 1
          : n3.getPitch() < l.getPitch()
            ? -1
            : 1,
      amt3 = base * (0.55 + a3.score * 0.85) * (jump3 >= 5 ? 1.35 : 1);
    add(
      n3.getParent().getParameter("pitchDelta"),
      b - pre,
      -dir3 * amt3 * 0.35,
    );
    add(
      n3.getParent().getParameter("pitchDelta"),
      b - pre * 0.35,
      dir3 * amt3 * 0.35,
    );
    add(
      n3.getParent().getParameter("pitchDelta"),
      b + post * 0.45,
      dir3 * amt3 * 0.75,
    );
    add(n3.getParent().getParameter("pitchDelta"), b + post, 0);
  }
  SV.finish();
}
