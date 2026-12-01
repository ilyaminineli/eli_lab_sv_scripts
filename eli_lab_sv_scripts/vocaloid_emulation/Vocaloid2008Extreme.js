var SCRIPT_TITLE = "VOCALOID 2008 Extreme";
function getClientInfo() {
  return {
    name: SV.T(SCRIPT_TITLE),
    category: "eli_lab - VOCALOID Tuning Lab",
    author: "eli_lab",
    versionNumber: 4,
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
  var a =
    0.14 +
    clamp(d / (q * 2), 0, 1) * 0.28 +
    clamp(Math.max(Math.abs(pi), Math.abs(ni)) / 7, 0, 1) * 0.3;
  if (start) a += 0.08;
  if (end) a += 0.16;
  if (p && p.getPitch() === n.getPitch()) a -= 0.1;
  if (x && x.getPitch() === n.getPitch()) a += 0.08;
  if (k === "particle") a -= 0.34;
  if (k === "weak" || k === "special") a -= 0.14;
  if (d < q * 0.7) a += 0.1;
  if (Math.abs(pi) >= 5) a += 0.14;
  if (Math.abs(ni) >= 5) a += 0.18;
  return {
    kind: k,
    acc: clamp(a, 0, 1.5),
    vib: clamp(a * 0.72, 0, 0.98),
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
function main() {
  var r = SV.showCustomDialog({
    title: SV.T(SCRIPT_TITLE),
    message:
      "Deliberately exaggerated late-2000s VOCALOID pitch grammar. Expression is selective rather than applied uniformly.",
    buttons: "OkCancel",
    widgets: [
      {
        name: "amount",
        type: "ComboBox",
        label: "Intensity",
        choices: ["Strong", "Extreme", "Maximum"],
        default: 1,
      },
      {
        name: "density",
        type: "ComboBox",
        label: "Accent density",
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
  var scale = [1.25, 1.65, 2.05][parseInt(r.answers.amount)],
    density = [0.38, 0.62, 0.88][parseInt(r.answers.density)],
    vm = parseInt(r.answers.vibrato),
    depth = [9, 13, 18, 22][vm],
    mechanical = vm === 3;
  if (parseInt(r.answers.clear) === 0)
    for (var c = 0; c < notes.length; c++)
      notes[c]
        .getParent()
        .getParameter("pitchDelta")
        .remove(notes[c].getOnset(), notes[c].getEnd());
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i],
      a = analyze(n),
      d = n.getDuration(),
      auto = n.getParent().getParameter("pitchDelta"),
      jump = clamp(Math.max(Math.abs(a.pi), Math.abs(a.ni)) / 5, 0, 1.5),
      importance = clamp(a.acc / 1.15, 0, 1),
      accentChance = clamp(density * (0.58 + importance * 0.62), 0.05, 0.97);
    if (a.kind === "particle") accentChance *= 0.18;
    if (a.kind === "weak" || a.kind === "special") accentChance *= 0.42;
    if (a.end) accentChance *= 1.25;
    if (a.start) accentChance *= 1.08;
    var doAccent = RNG() < clamp(accentChance, 0, 0.98);
    if (doAccent) {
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
        amt = 26 * scale * (0.65 + jump * 0.55) * (0.7 + a.acc * 0.55);
      if (a.kind === "particle") amt *= 0.22;
      if (a.kind === "weak" || a.kind === "special") amt *= 0.45;
      if (a.start) amt *= 1.08;
      if (a.end) amt *= 1.16;
      if (a.pi === 0 && a.ni === 0) amt *= 1.12;
      add(auto, n, [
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
      var probability = clamp(a.vib * 1.2, 0, 0.99);
      if (Math.abs(a.ni) >= 5) probability *= 0.65;
      if (RNG() < probability) {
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
          auto.add(
            Math.round(vs + (ve - vs) * x),
            clamp(w * depth * scale * env * rand(0.82, 1.18), -1200, 1200),
          );
        }
        auto.add(Math.round(ve), 0);
      }
    }
    if (a.end && d > SV.QUARTER)
      add(auto, n, [
        [0.84, -22 * scale],
        [0.95, -28 * scale],
        [1, 0],
      ]);
  }
  SV.finish();
}
