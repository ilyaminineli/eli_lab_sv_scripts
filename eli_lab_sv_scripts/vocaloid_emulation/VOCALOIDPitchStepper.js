var SCRIPT_TITLE = "VOCALOID Pitch Stepper";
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
function main() {
  var r = SV.showCustomDialog({
    title: SV.T(SCRIPT_TITLE),
    message: SV.T(
      "Turn smooth Pitch Deviation into deliberate old-school angular steps. Selected note ranges only.",
    ),
    buttons: "OkCancel",
    widgets: [
      {
        name: "mode",
        type: "ComboBox",
        label: "Mode",
        choices: [
          "Classic Steps",
          "Angular VOCALOID",
          "2008 Extreme",
          "Mechanical",
        ],
        default: 1,
      },
      {
        name: "steps",
        type: "ComboBox",
        label: "Steps per note",
        choices: ["2", "3", "4", "5", "6"],
        default: 2,
      },
      {
        name: "strength",
        type: "Slider",
        label: "Step strength (%)",
        minValue: 0,
        maxValue: 100,
        defaultValue: 70,
      },
      {
        name: "jitter",
        type: "Slider",
        label: "Timing irregularity (%)",
        minValue: 0,
        maxValue: 100,
        defaultValue: 20,
      },
      {
        name: "preserve",
        type: "ComboBox",
        label: "Preserve existing shape",
        choices: ["Low", "Medium", "High"],
        default: 1,
      },
      { name: "seed", type: "TextBox", label: "Seed", default: "2008" },
      {
        name: "replace",
        type: "CheckBox",
        label: "Replace selected Pitch Deviation",
        defaultValue: true,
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
  var seed = (parseInt(r.answers.seed, 10) || 2008) >>> 0;
  if (!seed) seed = 1;
  function rnd() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  var groups = {};
  for (var i = 0; i < notes.length; i++) {
    var g = notes[i].getParent(),
      k = "g" + g.getIndexInParent();
    if (!groups[k]) groups[k] = [];
    groups[k].push(notes[i]);
  }
  for (var gk in groups) {
    var ns = groups[gk],
      auto = ns[0].getParent().getParameter("pitchDelta"),
      mode = parseInt(r.answers.mode, 10),
      strength = parseInt(r.answers.strength, 10) / 100,
      jit = parseInt(r.answers.jitter, 10) / 100,
      preserve = [0.18, 0.42, 0.7][parseInt(r.answers.preserve, 10)],
      count = parseInt(r.answers.steps, 10) + 1;
    for (var ni = 0; ni < ns.length; ni++) {
      var n = ns[ni],
        s = n.getOnset(),
        e = n.getEnd(),
        d = e - s;
      if (d <= 0) continue;
      var samples = [];
      for (var p = 0; p <= count; p++) {
        var x = p / count;
        samples.push({ x: x, v: auto.get(Math.round(s + x * d)) });
      }
      if (r.answers.replace) auto.remove(s, e);
      var last = -999999;
      for (var j = 0; j < samples.length; j++) {
        var x2 = samples[j].x;
        if (j > 0 && j < samples.length - 1)
          x2 = clamp(x2 + ((rnd() - 0.5) * jit) / count, 0, 1);
        var t2 = Math.round(s + x2 * d);
        if (t2 <= last) t2 = last + 1;
        if (t2 > e) t2 = e;
        var v = samples[j].v;
        if (j === 0 || j === samples.length - 1) v = 0;
        else {
          var dir = j % 2 === 0 ? 1 : -1;
          var amp =
            (mode === 2 ? 30 : mode === 1 ? 22 : mode === 0 ? 15 : 12) *
            strength;
          if (mode === 3) dir = 1;
          v =
            v * preserve +
            dir * amp * (0.65 + rnd() * 0.35) * (1 - preserve * 0.35);
        }
        auto.add(t2, clamp(v, -1200, 1200));
        last = t2;
      }
      if (d >= SV.QUARTER * 0.75 && strength > 0.25) {
        var next = ns[ni + 1],
          dir2 = next
            ? next.getPitch() > n.getPitch()
              ? 1
              : next.getPitch() < n.getPitch()
                ? -1
                : 1
            : 1;
        var at = Math.round(s + d * 0.06),
          settle = Math.round(s + d * 0.16);
        if (at > last) auto.add(at, dir2 * (mode === 2 ? 28 : 18) * strength);
        if (settle > at) auto.add(settle, 0);
      }
    }
  }
  SV.finish();
}
