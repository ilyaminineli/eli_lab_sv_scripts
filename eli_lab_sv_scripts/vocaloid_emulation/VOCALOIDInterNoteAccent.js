var SCRIPT_TITLE = "VOCALOID Inter-Note Accent";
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
];
var RNG = Math.random;
function seedRandom(seed) {
  var s = (parseInt(seed, 10) || 1) >>> 0;
  if (!s) s = 1;
  RNG = function () {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function particle(s) {
  return PARTICLES.indexOf(s || "") >= 0;
}
function nb(n, o) {
  var g = n.getParent(),
    i = n.getIndexInParent() + o;
  return i < 0 || i >= g.getNumNotes() ? null : g.getNote(i);
}
function score(n) {
  var p = nb(n, -1),
    x = nb(n, 1),
    q = SV.QUARTER,
    d = n.getDuration(),
    ni = x ? x.getPitch() - n.getPitch() : 0,
    pi = p ? n.getPitch() - p.getPitch() : 0;
  var s =
    0.18 +
    clamp(d / (q * 2), 0, 1) * 0.22 +
    clamp(Math.max(Math.abs(pi), Math.abs(ni)) / 7, 0, 1) * 0.4;
  if (!p || n.getOnset() - p.getEnd() > q * 0.2) s += 0.06;
  if (!x || x.getOnset() - n.getEnd() > q * 0.2) s += 0.08;
  if (p && p.getPitch() === n.getPitch()) s -= 0.08;
  if (particle(n.getLyrics())) s -= 0.3;
  return {
    score: clamp(s, 0.04, 1.4),
    ni: ni,
    pi: pi,
    particle: particle(n.getLyrics()),
  };
}
function add(auto, t, v) {
  auto.add(Math.round(t), clamp(v, -1200, 1200));
}
function main() {
  var notes = SV.getMainEditor().getSelection().getSelectedNotes();
  if (notes.length < 2) {
    SV.showMessageBox(SV.T(SCRIPT_TITLE), SV.T("Select at least two notes."));
    return;
  }
  notes.sort(function (a, b) {
    return a.getOnset() - b.getOnset();
  });
  var r = SV.showCustomDialog({
    title: SV.T(SCRIPT_TITLE),
    message:
      "Create deliberate pitch events between neighboring notes. Use this after a base tuning pass to add old-school transition gestures.",
    buttons: "OkCancel",
    widgets: [
      {
        name: "style",
        type: "ComboBox",
        label: "Transition",
        choices: [
          "Scoop Into Next",
          "Dip Between",
          "Overshoot Next",
          "Double Accent",
          "Broken",
        ],
        default: 0,
      },
      {
        name: "strength",
        type: "ComboBox",
        label: "Strength",
        choices: ["Light", "Classic", "Hard", "Extreme"],
        default: 1,
      },
      {
        name: "density",
        type: "ComboBox",
        label: "Transition density",
        choices: ["Sparse", "Selective", "Dense", "Every eligible pair"],
        default: 1,
      },
      {
        name: "timing",
        type: "ComboBox",
        label: "Timing",
        choices: ["Tight", "Normal", "Wide"],
        default: 1,
      },
      {
        name: "largeJumps",
        type: "ComboBox",
        label: "Large intervals",
        choices: ["Normal", "Reduce", "Emphasize"],
        default: 2,
      },
      {
        name: "particles",
        type: "ComboBox",
        label: "Particle transitions",
        choices: ["Avoid", "Subtle", "Allow"],
        default: 0,
      },
      {
        name: "replace",
        type: "ComboBox",
        label: "Clear selected range first",
        choices: ["Yes", "No"],
        default: 1,
      },
      { name: "seed", type: "TextBox", label: "Seed", default: "2008" },
    ],
  });
  if (!r.status) return;
  seedRandom(r.answers.seed);
  var style = parseInt(r.answers.style),
    strength = [8, 15, 25, 40][parseInt(r.answers.strength)],
    density = [0.3, 0.58, 0.82, 0.98][parseInt(r.answers.density)],
    win = [0.035, 0.065, 0.11][parseInt(r.answers.timing)],
    jumpMode = parseInt(r.answers.largeJumps),
    pm = parseInt(r.answers.particles),
    replace = parseInt(r.answers.replace) === 0;
  if (replace) {
    var touched = {};
    for (var z = 0; z < notes.length; z++) {
      var key = "g" + notes[z].getParent().getIndexInParent();
      if (!touched[key]) {
        notes[z]
          .getParent()
          .getParameter("pitchDelta")
          .remove(notes[z].getOnset(), notes[z].getEnd());
        touched[key] = true;
      }
    }
  }
  for (var i = 0; i < notes.length - 1; i++) {
    var l = notes[i],
      n = notes[i + 1];
    if (l.getParent() !== n.getParent() || l.getEnd() > n.getOnset()) continue;
    var a = score(n);
    if (a.particle && pm === 0) continue;
    var jump = Math.abs(n.getPitch() - l.getPitch()),
      amount = strength * (0.55 + a.score * 0.85);
    if (jumpMode === 1 && jump >= 5) amount *= 0.65;
    if (jumpMode === 2 && jump >= 5) amount *= 1.35;
    if (a.particle) amount *= pm === 1 ? 0.35 : 0.65;
    var chance = clamp(
      density * (0.5 + a.score * 0.62 + (jump >= 5 ? 0.12 : 0)),
      0.04,
      0.99,
    );
    if (RNG() > chance) continue;
    var b = n.getOnset(),
      pre = Math.min(
        win * SV.QUARTER,
        n.getDuration() * 0.18,
        l.getDuration() * 0.18,
      ),
      post = Math.min(win * SV.QUARTER, n.getDuration() * 0.22),
      dir =
        n.getPitch() > l.getPitch() ? 1 : n.getPitch() < l.getPitch() ? -1 : 1,
      auto = n.getParent().getParameter("pitchDelta");
    if (style === 0) {
      add(auto, b - pre, -dir * amount * 0.35);
      add(auto, b - pre * 0.35, dir * amount * 0.35);
      add(auto, b + post * 0.45, dir * amount * 0.75);
      add(auto, b + post, 0);
    } else if (style === 1) {
      add(auto, b - pre, dir * amount * 0.45);
      add(auto, b, -dir * amount);
      add(auto, b + post * 0.55, dir * amount * 0.18);
      add(auto, b + post, 0);
    } else if (style === 2) {
      add(auto, b - pre, dir * amount * 0.25);
      add(auto, b + post * 0.25, dir * amount);
      add(auto, b + post * 0.7, -dir * amount * 0.18);
      add(auto, b + post, 0);
    } else if (style === 3) {
      add(auto, b - pre, -dir * amount * 0.55);
      add(auto, b - pre * 0.3, dir * amount);
      add(auto, b + post * 0.25, -dir * amount * 0.45);
      add(auto, b + post * 0.55, dir * amount * 0.65);
      add(auto, b + post, 0);
    } else {
      add(auto, b - pre, dir * amount);
      add(auto, b - pre * 0.45, -dir * amount * 0.55);
      add(auto, b + post * 0.15, dir * amount * 0.35);
      add(auto, b + post * 0.5, -dir * amount * 0.22);
      add(auto, b + post, 0);
    }
  }
  SV.finish();
}
