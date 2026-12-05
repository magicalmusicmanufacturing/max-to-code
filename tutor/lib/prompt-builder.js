/*
 * prompt-builder.js: builds the text students copy into Claude (or any AI tool).
 * Two prompts:
 *   spec(module, sheet)   the vibe-coding prompt made from the spec sheet
 *   help(options)         an "Ask AI" tutor prompt that respects the hint level
 * Nothing is sent anywhere: the student copies the text and pastes it.
 * Exposes window.PromptBuilder.
 */
(function () {
  "use strict";

  function clean(s) { return String(s == null ? "" : s).trim(); }

  function list(items) {
    return items.filter(Boolean).map(function (x) { return "- " + x; }).join("\n");
  }

  /**
   * sheet = { purpose, flow, display, params:[{name, unit, range, def, web, maxObject}],
   *           rules:[text], safety:[text], limits:[text], extra }
   */
  function spec(module, sheet) {
    var rows = sheet.params.map(function (p) {
      var bits = [];
      if (clean(p.unit)) bits.push("unit: " + clean(p.unit));
      if (clean(p.range)) bits.push("range: " + clean(p.range));
      if (clean(p.def)) bits.push("starts at: " + clean(p.def));
      var line = clean(p.name) + (bits.length ? " (" + bits.join("; ") + ")" : "");
      if (clean(p.web)) line += ". Show it as: " + clean(p.web);
      if (clean(p.maxObject)) line += ". In my Max patch this is " + clean(p.maxObject);
      return line + ".";
    });
    var parts = [
      "Please build a web app for me: a " + clean(module.spec.toolName).toLowerCase() + ".",
      "",
      "## What it does",
      clean(sheet.purpose) || "(not filled in)",
      "",
      "## Controls",
      list(rows),
      "",
      "## How the sound is made",
      clean(sheet.flow) || "(not filled in)",
      "",
      "## Rules",
      list(sheet.rules) || "- (none)",
      "",
      "## Safety (must follow)",
      list(sheet.safety) || "- (none)",
      "",
      "## Display",
      clean(sheet.display) || "(none)",
      "",
      "## Technical limits",
      list(sheet.limits) || "- (none)"
    ];
    if (clean(sheet.extra)) parts.push("", "## Also", clean(sheet.extra));
    parts.push(
      "",
      "## About me",
      "I am a beginner. I built this instrument in Max first and wrote this spec from my patch. " +
      "Please give me the complete file in one piece. After the code, tell me in 3 to 5 short steps how to open and test it. " +
      "If anything in my spec is unclear, make a sensible choice and tell me what you chose."
    );
    return parts.join("\n");
  }

  var LEVELS = {
    1: "Hint level 1 (hint): point me in the right direction in one or two sentences. Name the section of the patch to look at. Do not name the exact fix.",
    2: "Hint level 2 (nudge): tell me which objects, inlets or outlets are involved and what should connect to what, in plain words. Do not give a full list of every patch cord.",
    3: "Hint level 3 (explain): walk me through ONE fix, one action per step. Stop after that fix and ask me to try it."
  };

  /**
   * opts = { module, step, question, level (1-3), patchSummary, patchJson, checkSummary, checkProblems:[{severity,message,effect,fix}] }
   */
  function help(opts) {
    var m = opts.module;
    var level = LEVELS[opts.level] ? opts.level : 1;
    var parts = [
      "You are a patient tutor for an adult beginner who is learning Max 9 (Cycling '74) in a non-credit class. I have no coding background.",
      "",
      "## How to answer",
      list([
        LEVELS[level],
        "Do not give me the complete patch, and do not write patch JSON for me to paste.",
        "Use plain words. Explain any technical term the first time you use it.",
        "Suggest one fix at a time, then ask me to try it and tell you what happened.",
        "Only use core Max objects (no gen~, MC, Jitter, packages or externals).",
        "Be ear-safe: keep the volume at −20 dB or lower and always ramp volume changes.",
        "If my question is not about this assignment, answer briefly and bring me back to it."
      ]),
      "",
      "## The assignment",
      m.ai && m.ai.context ? m.ai.context : (m.title + ": " + m.summary)
    ];
    if (opts.step) {
      parts.push("", "## Where I am", "Step: " + opts.step.title + ". Goal: " + opts.step.goal);
    }
    parts.push("", "## My question", clean(opts.question) || "Please check my patch and tell me the most important thing to fix first.");
    if (opts.checkSummary) {
      parts.push("", "## The tutor's automatic patch check", opts.checkSummary);
      if (opts.checkProblems && opts.checkProblems.length) {
        parts.push(list(opts.checkProblems.map(function (p) { return "[" + p.severity + "] " + p.message + (p.effect ? " What happens: " + p.effect : ""); })));
      }
    }
    if (opts.patchSummary) {
      parts.push("", "## My patch (objects and patch cords)", opts.patchSummary);
    }
    if (opts.patchJson) {
      parts.push("", "## My patch as copied from Max (shortened)", "```json", opts.patchJson, "```");
    }
    return parts.join("\n");
  }

  window.PromptBuilder = { spec: spec, help: help, LEVELS: LEVELS };
})();
