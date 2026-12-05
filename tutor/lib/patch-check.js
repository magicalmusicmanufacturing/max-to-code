/*
 * patch-check.js: read pasted Max patch text and check it against a module's rules.
 * No network, no storage. Exposes window.PatchCheck.
 *
 * Accepted input:
 *   - Plain Copy from Max: {"boxes":[...],"lines":[...], ...}
 *   - A whole .maxpat file: {"patcher":{"boxes":[...],"lines":[...]}}
 *   - Copy Compressed (----------begin_max5_patcher----------) is recognised and refused politely.
 *
 * Rule types (see tutor/modules/*.json → patchCheck.rules):
 *   present      { any:[classes] }                         at least one box of these classes
 *   connected    { from, to, maxHops, toInlet?, toInletMin?, toEach?, fromEach? }
 *   notConnected { from, to, toInlet? }                    no direct patch cord like this
 *   inletFed     { target:[classes], inlet }               every target box has a cord into that inlet
 * Any rule may have when:[classes]: skip it unless all of these classes are present.
 */
(function () {
  "use strict";

  var ALIASES = { trigger: "t", "p": "patcher", "toggle": "toggle" };
  var SEVERITY_ORDER = { error: 0, warning: 1, tip: 2 };

  function classOf(box) {
    if (box.maxclass === "newobj") {
      var first = String(box.text || "").trim().split(/\s+/)[0] || "";
      return ALIASES[first] || first;
    }
    return box.maxclass;
  }

  /** Parse pasted text. Returns { ok, error?, kind?, boxes, lines, raw? } */
  function parse(text) {
    var empty = { ok: false, boxes: [], lines: [] };
    var t = String(text || "").trim();
    if (!t) {
      return Object.assign(empty, { error: "Nothing pasted yet. In Max, unlock the patch, select everything (Cmd-A or Ctrl-A), copy (Cmd-C or Ctrl-C), then paste here." });
    }
    if (t.indexOf("begin_max5_patcher") !== -1) {
      return Object.assign(empty, { error: "This is \"Copy Compressed\" text. The checker cannot read it yet. In Max, use plain Copy instead: select everything, then press Cmd-C (Mac) or Ctrl-C (Windows)." });
    }
    var data;
    try {
      data = JSON.parse(t);
    } catch (e) {
      return Object.assign(empty, { error: "This does not look like Max patch text. Copy the objects in Max with plain Copy (Cmd-C or Ctrl-C) and paste again. Paste the whole text, from the first { to the last }." });
    }
    var kind = "fragment";
    var src = data;
    if (data && data.patcher && Array.isArray(data.patcher.boxes)) {
      kind = "patcher";
      src = data.patcher;
    }
    if (!src || !Array.isArray(src.boxes)) {
      return Object.assign(empty, { error: "The text is valid, but it has no Max objects in it. Copy the objects in Max and paste again." });
    }
    var boxes = [];
    src.boxes.forEach(function (b) {
      var box = b && b.box;
      if (!box || !box.id) return;
      boxes.push({
        id: box.id,
        maxclass: box.maxclass,
        cls: classOf(box),
        text: box.text || "",
        numinlets: box.numinlets || 0,
        numoutlets: box.numoutlets || 0
      });
    });
    var ids = {};
    boxes.forEach(function (b) { ids[b.id] = b; });
    var lines = [];
    (src.lines || []).forEach(function (l) {
      var p = l && l.patchline;
      if (!p || !p.source || !p.destination) return;
      if (!ids[p.source[0]] || !ids[p.destination[0]]) return; // cord to an object that was not copied
      lines.push({ src: p.source[0], so: p.source[1] || 0, dst: p.destination[0], di: p.destination[1] || 0 });
    });
    return { ok: true, kind: kind, boxes: boxes, lines: lines, raw: data };
  }

  function label(box) {
    if (box.maxclass === "newobj" || box.maxclass === "message") return box.text || box.cls;
    return box.cls;
  }

  function makeGraph(p) {
    var byId = {}, out = {};
    p.boxes.forEach(function (b) { byId[b.id] = b; out[b.id] = []; });
    p.lines.forEach(function (l) { out[l.src].push(l); });
    return { byId: byId, out: out };
  }

  function boxesOf(p, classes) {
    return p.boxes.filter(function (b) { return classes.indexOf(b.cls) !== -1; });
  }

  function inletOk(rule, inlet) {
    if (typeof rule.toInlet === "number" && inlet !== rule.toInlet) return false;
    if (typeof rule.toInletMin === "number" && inlet < rule.toInletMin) return false;
    return true;
  }

  // Can box `start` reach box `target` in at most maxHops cords, with the last cord landing in an allowed inlet?
  function reaches(g, start, target, rule) {
    var maxHops = rule.maxHops || 1;
    var frontier = [start.id], seen = {};
    seen[start.id] = true;
    for (var hop = 1; hop <= maxHops; hop++) {
      var next = [];
      for (var i = 0; i < frontier.length; i++) {
        var cords = g.out[frontier[i]] || [];
        for (var j = 0; j < cords.length; j++) {
          var c = cords[j];
          if (c.dst === target.id && inletOk(rule, c.di)) return true;
          if (!seen[c.dst]) { seen[c.dst] = true; next.push(c.dst); }
        }
      }
      frontier = next;
    }
    return false;
  }

  function evalRule(rule, p, g) {
    var present = function (cls) { return p.boxes.some(function (b) { return b.cls === cls; }); };
    if (rule.when && !rule.when.every(present)) return { skipped: true };

    if (rule.type === "present") {
      return { ok: rule.any.some(present) };
    }

    if (rule.type === "connected") {
      var froms = boxesOf(p, rule.from), tos = boxesOf(p, rule.to);
      // A missing object is reported by a "present" rule; do not report it twice.
      if (!froms.length || !tos.length) return { skipped: true };
      if (rule.toEach) {
        var missingTo = tos.filter(function (t) {
          return !froms.some(function (f) { return reaches(g, f, t, rule); });
        });
        return { ok: missingTo.length === 0, missing: missingTo.map(label).join(", ") };
      }
      if (rule.fromEach) {
        var missingFrom = froms.filter(function (f) {
          return !tos.some(function (t) { return reaches(g, f, t, rule); });
        });
        return { ok: missingFrom.length === 0, missing: missingFrom.map(label).join(", ") };
      }
      return { ok: froms.some(function (f) { return tos.some(function (t) { return reaches(g, f, t, rule); }); }) };
    }

    if (rule.type === "notConnected") {
      var bad = p.lines.filter(function (l) {
        var s = g.byId[l.src], d = g.byId[l.dst];
        return rule.from.indexOf(s.cls) !== -1 && rule.to.indexOf(d.cls) !== -1 &&
          (typeof rule.toInlet !== "number" || l.di === rule.toInlet);
      });
      return { ok: bad.length === 0, missing: bad.map(function (l) { return label(g.byId[l.src]) + " → " + label(g.byId[l.dst]); }).join(", ") };
    }

    if (rule.type === "inletFed") {
      var targets = boxesOf(p, rule.target);
      if (!targets.length) return { skipped: true };
      var unfed = targets.filter(function (t) {
        return !p.lines.some(function (l) { return l.dst === t.id && l.di === rule.inlet; });
      });
      return { ok: unfed.length === 0, missing: unfed.map(label).join(", ") };
    }

    return { skipped: true };
  }

  /** Run the rules. Returns { problems:[...], passed:[...], skipped:n, summary } */
  function check(parsed, rules) {
    var g = makeGraph(parsed);
    var problems = [], passed = [], skipped = 0;
    rules.forEach(function (rule) {
      var r = evalRule(rule, parsed, g);
      if (r.skipped) { skipped++; return; }
      var item = {
        id: rule.id,
        severity: rule.severity || "warning",
        message: String(r.ok ? rule.pass : rule.fail).replace("{missing}", r.missing || "some objects"),
        effect: rule.effect || "",
        fix: rule.fix || ""
      };
      (r.ok ? passed : problems).push(item);
    });
    problems.sort(function (a, b) { return SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]; });
    var errors = problems.filter(function (x) { return x.severity === "error"; }).length;
    var summary;
    if (!problems.length) summary = "All " + passed.length + " checks passed.";
    else summary = errors + " problem" + (errors === 1 ? "" : "s") + " to fix, " +
      (problems.length - errors) + " other note" + (problems.length - errors === 1 ? "" : "s") + ", " +
      passed.length + " checks passed.";
    return { problems: problems, passed: passed, skipped: skipped, summary: summary };
  }

  /** A short, readable list of objects and patch cords (for AI prompts). */
  function describe(parsed) {
    var g = makeGraph(parsed);
    var objs = parsed.boxes.filter(function (b) { return b.maxclass !== "comment"; });
    var lines = parsed.lines.map(function (l) {
      var s = g.byId[l.src], d = g.byId[l.dst];
      return "- " + label(s) + " [" + s.id + "] outlet " + (l.so + 1) + " → " + label(d) + " [" + d.id + "] inlet " + (l.di + 1);
    });
    return "Objects (" + objs.length + "):\n" +
      objs.map(function (b) { return "- " + label(b) + " [" + b.id + "]"; }).join("\n") +
      "\n\nPatch cords (" + lines.length + "), inlets and outlets counted from the left starting at 1:\n" +
      (lines.length ? lines.join("\n") : "- none");
  }

  var HEADER = {
    fileversion: 1,
    appversion: { major: 9, minor: 0, revision: 0, architecture: "x64", modernui: 1 },
    classnamespace: "box",
    rect: [80.0, 80.0, 1010.0, 930.0],
    bglocked: 0,
    openinpresentation: 0,
    default_fontsize: 12.0,
    default_fontface: 0,
    default_fontname: "Arial",
    gridonopen: 1,
    gridsize: [15.0, 15.0],
    gridsnaponopen: 1,
    objectsnaponopen: 1,
    statusbarvisible: 2,
    toolbarvisible: 1
  };

  /** Turn parsed input into the text of a .maxpat file that Max can open. */
  function toMaxpat(parsed) {
    if (parsed.kind === "patcher") return JSON.stringify(parsed.raw, null, "\t");
    var src = parsed.raw;
    var patcher = Object.assign({}, HEADER, {
      boxes: src.boxes,
      lines: src.lines || [],
      dependency_cache: [],
      autosave: 0
    });
    return JSON.stringify({ patcher: patcher }, null, "\t");
  }

  window.PatchCheck = { parse: parse, check: check, describe: describe, toMaxpat: toMaxpat, classOf: classOf };
})();
