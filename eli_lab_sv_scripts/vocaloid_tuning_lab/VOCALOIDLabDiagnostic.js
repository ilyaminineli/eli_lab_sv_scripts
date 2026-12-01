var SCRIPT_TITLE = "VOCALOID Lab Diagnostic";
function getClientInfo() {
  return {
    name: SV.T(SCRIPT_TITLE),
    category: "eli_lab - VOCALOID Tuning Lab",
    author: "eli_lab",
    versionNumber: 1,
    minEditorVersion: 67840,
  };
}
function main() {
  var notes = SV.getMainEditor().getSelection().getSelectedNotes();
  if (!notes.length) {
    SV.showMessageBox(SV.T(SCRIPT_TITLE), SV.T("Please select notes."));
    return;
  }
  notes.sort(function (a, b) {
    return a.getOnset() - b.getOnset();
  });
  var groups = {},
    points = 0,
    nonZero = 0,
    duplicate = 0,
    previousByGroup = {};
  for (var i = 0; i < notes.length; i++) {
    var n = notes[i],
      g = n.getParent(),
      key = "g" + g.getIndexInParent();
    groups[key] = true;
    var auto = g.getParameter("pitchDelta"),
      pts = auto.getPoints(n.getOnset(), n.getEnd());
    points += pts.length;
    var last = null;
    for (var p = 0; p < pts.length; p++) {
      if (pts[p][1] !== 0) nonZero++;
      if (last !== null && pts[p][0] === last) duplicate++;
      last = pts[p][0];
    }
    previousByGroup[key] = true;
  }
  var groupCount = 0;
  for (var k in groups) if (groups.hasOwnProperty(k)) groupCount++;
  var host = SV.getHostInfo(),
    text =
      "Synthesizer V host: " +
      host.hostName +
      " " +
      host.hostVersion +
      "\n\nSelected notes: " +
      notes.length +
      "\nNote groups: " +
      groupCount +
      "\nPitch Deviation points in selected note ranges: " +
      points +
      "\nNon-zero points: " +
      nonZero +
      "\nDuplicate timestamps observed: " +
      duplicate +
      "\n\nRecommended test:\n1. Pitch Reset Utility\n2. VOCALOID 2008 Extreme\n3. VOCALOID Accent Engine\n4. VOCALOID Inter-Note Accent\n\nOr use VOCALOID 2008 Full Stack for the combined pass.\n\nThis diagnostic does not modify the project.";
  SV.showMessageBox(SV.T(SCRIPT_TITLE), SV.T(text));
  SV.finish();
}
