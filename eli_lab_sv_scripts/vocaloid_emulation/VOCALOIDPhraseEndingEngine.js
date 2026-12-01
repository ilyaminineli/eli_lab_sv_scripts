var SCRIPT_TITLE = "VOCALOID Phrase Ending Engine";
function getClientInfo() {
  return {
    name: SV.T(SCRIPT_TITLE),
    category: "eli_lab - VOCALOID Tuning Lab",
    author: "eli_lab",
    versionNumber: 1,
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
  ];
function nb(n, o) {
  var g = n.getParent(),
    i = n.getIndexInParent() + o;
  return i < 0 || i >= g.getNumNotes() ? null : g.getNote(i);
}
function main() {
  var r = SV.showCustomDialog({
    title: SV.T(SCRIPT_TITLE),
    message:
      "Adds deliberate phrase-final pitch falls without decorating ordinary notes.",
    buttons: "OkCancel",
    widgets: [
      {
        name: "strength",
        type: "ComboBox",
        label: "Fall strength",
        choices: ["Subtle", "Classic", "Hard", "Extreme"],
        default: 1,
      },
      {
        name: "shape",
        type: "ComboBox",
        label: "Shape",
        choices: [
          "Simple Fall",
          "Late Drop",
          "Drop-Hold-Fall",
          "Broken Ending",
        ],
        default: 1,
      },
      {
        name: "particles",
        type: "ComboBox",
        label: "Particle endings",
        choices: ["Avoid", "Small", "Allow"],
        default: 0,
      },
      {
        name: "replace",
        type: "ComboBox",
        label: "Replace selected ending data",
        choices: ["Yes", "No"],
        default: 0,
      },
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
  var strength = [10, 20, 32, 48][parseInt(r.answers.strength)],
    shape = parseInt(r.answers.shape),
    pm = parseInt(r.answers.particles),
    replace = parseInt(r.answers.replace) === 0;
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i],
      x = nb(n, 1),
      phraseEnd = !x || x.getOnset() - n.getEnd() > SV.QUARTER * 0.2;
    if (!phraseEnd) continue;
    var k = n.getLyrics() || "";
    if (PARTICLES.indexOf(k) >= 0 && pm === 0) continue;
    if (WEAK.indexOf(k) >= 0) continue;
    var amount = strength;
    if (PARTICLES.indexOf(k) >= 0) amount *= pm === 1 ? 0.45 : 0.75;
    var auto = n.getParent().getParameter("pitchDelta"),
      s = n.getOnset(),
      e = n.getEnd();
    if (replace) auto.remove(s, e);
    if (shape === 0) {
      auto.add(Math.round(s + (e - s) * 0.72), -amount * 0.45);
      auto.add(Math.round(s + (e - s) * 0.88), -amount);
      auto.add(e, 0);
    } else if (shape === 1) {
      auto.add(Math.round(s + (e - s) * 0.8), -amount * 0.25);
      auto.add(Math.round(s + (e - s) * 0.93), -amount);
      auto.add(e, 0);
    } else if (shape === 2) {
      auto.add(Math.round(s + (e - s) * 0.66), -amount * 0.35);
      auto.add(Math.round(s + (e - s) * 0.8), -amount * 0.8);
      auto.add(Math.round(s + (e - s) * 0.9), -amount * 0.45);
      auto.add(e, 0);
    } else {
      auto.add(Math.round(s + (e - s) * 0.7), -amount * 0.9);
      auto.add(Math.round(s + (e - s) * 0.78), amount * 0.2);
      auto.add(Math.round(s + (e - s) * 0.88), -amount);
      auto.add(e, 0);
    }
  }
  SV.finish();
}
