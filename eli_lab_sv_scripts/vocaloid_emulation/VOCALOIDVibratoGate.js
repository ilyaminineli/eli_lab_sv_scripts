var SCRIPT_TITLE = "VOCALOID Vibrato Gate";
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
  ],
  PARTICLES = [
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
function weak(s) {
  return WEAK.indexOf(s || "") >= 0 || PARTICLES.indexOf(s || "") >= 0;
}
function main() {
  var r = SV.showCustomDialog({
    title: SV.T(SCRIPT_TITLE),
    message:
      "Remove likely vibrato regions while trying to preserve large pitch attacks, falls and transitions.",
    buttons: "OkCancel",
    widgets: [
      {
        name: "depth",
        type: "ComboBox",
        label: "Minimum vibrato depth",
        choices: ["3 cents", "5 cents", "8 cents", "12 cents"],
        default: 1,
      },
      {
        name: "region",
        type: "ComboBox",
        label: "Region",
        choices: ["Whole note", "Late note only", "Very late only"],
        default: 1,
      },
      {
        name: "keep",
        type: "ComboBox",
        label: "Keep strong events",
        choices: ["Keep", "Remove all detected"],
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
  var threshold = [3, 5, 8, 12][parseInt(r.answers.depth)],
    region = parseInt(r.answers.region),
    keep = parseInt(r.answers.keep) === 0;
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i];
    if (weak(n.getLyrics())) continue;
    var auto = n.getParent().getParameter("pitchDelta"),
      pts = auto.getPoints(n.getOnset(), n.getEnd());
    if (pts.length < 4) continue;
    var s = n.getOnset(),
      e = n.getEnd(),
      kept = [],
      start = s + (e - s) * (region === 0 ? 0 : region === 1 ? 0.2 : 0.45);
    for (var p = 0; p < pts.length; p++) {
      var t = pts[p][0],
        v = pts[p][1];
      if (t < start) {
        kept.push(pts[p]);
        continue;
      }
      var prev = p > 0 ? pts[p - 1][1] : v,
        next = p < pts.length - 1 ? pts[p + 1][1] : v,
        local =
          Math.abs(v - prev) >= threshold && Math.abs(next - v) >= threshold,
        alternates = (v - prev) * (next - v) < 0,
        strong = Math.abs(v) >= threshold * 3;
      if (alternates && local && (!keep || !strong)) continue;
      kept.push(pts[p]);
    }
    auto.remove(s, e);
    for (var q = 0; q < kept.length; q++) auto.add(kept[q][0], kept[q][1]);
  }
  SV.finish();
}
