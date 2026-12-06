/*
 * Max to Code tutor. Static, data-driven: every module is a JSON file in modules/.
 * Student work (step ticks, hints viewed, spec sheet, pasted patch) is kept only in
 * this browser's localStorage. If storage is blocked, the tutor still works without saving.
 */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var SECTIONS = [
    { id: "overview", label: "Overview" },
    { id: "steps", label: "Build steps" },
    { id: "objects", label: "Object cards" },
    { id: "troubleshoot", label: "Something's wrong" },
    { id: "spec", label: "Spec sheet" },
    { id: "patch", label: "My patch" },
    { id: "help", label: "Get help" }
  ];
  var CLAUDE_URL = "https://claude.ai/new";

  // ---------- Storage (always wrapped: private windows and blocked storage must not break the app) ----------
  var store = (function () {
    var ok = false, mem = {};
    try { localStorage.setItem("m2c:test", "1"); localStorage.removeItem("m2c:test"); ok = true; } catch (e) { ok = false; }
    return {
      ok: ok,
      get: function (key, fallback) {
        if (ok) {
          try { var v = localStorage.getItem("m2c:" + key); if (v != null) return JSON.parse(v); } catch (e) { /* fall through */ }
        }
        return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : fallback;
      },
      set: function (key, val) {
        mem[key] = val;
        if (!ok) return false;
        try { localStorage.setItem("m2c:" + key, JSON.stringify(val)); return true; } catch (e) { return false; }
      }
    };
  })();

  // Things that only need to last for this visit.
  var session = { lastCheck: {}, helpPrefill: {} };

  // ---------- DOM helper ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k === "value" || k === "checked" || k === "disabled") el[k] = v;
        else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  // Replace an element's children; null and false children are skipped.
  function fill(el) {
    el.textContent = "";
    for (var i = 1; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { append(el, k); }); return; }
    el.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }

  // Wrap Max object names in <code> so they stand out in plain sentences.
  var PHRASES = ["mtof @base 440", "selector~ 4 1", "pack f 20", "*~ 0.", "t b f", "prepend base", "kslider", "flonum",
    "mtof", "cycle~", "saw~", "rect~", "tri~", "umenu", "selector~", "dbtoa", "line~", "*~", "ezdac~", "scope~",
    "spectroscope~", "loadbang"];
  var PHRASE_RE = new RegExp("(^|[\\s(\"'“])(" + PHRASES.map(function (p) {
    return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }).join("|") + ")(?=$|[\\s.,;:)\"'”!?])", "g");
  function rich(text) {
    var out = [], last = 0, m;
    text = String(text);
    PHRASE_RE.lastIndex = 0;
    while ((m = PHRASE_RE.exec(text))) {
      var start = m.index + m[1].length;
      out.push(text.slice(last, start));
      out.push(h("code", null, m[2]));
      last = start + m[2].length;
    }
    out.push(text.slice(last));
    return out;
  }

  function getJSON(path) {
    return fetch(path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(path + ": " + r.status);
      return r.json();
    });
  }

  function copyText(text, statusEl, fallbackField) {
    function done() { statusEl.textContent = "Copied. Paste it with Cmd-V (Mac) or Ctrl-V (Windows)."; }
    function fallback() {
      try {
        fallbackField.focus();
        fallbackField.select();
        if (document.execCommand("copy")) { done(); return; }
      } catch (e) { /* ignore */ }
      statusEl.textContent = "Copy did not work in this browser. The text is selected: press Cmd-C or Ctrl-C.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function timeNow() {
    return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function storageBanner() {
    if (store.ok) return null;
    return h("p", { class: "banner warn", role: "note" },
      "This browser is not letting the tutor save. Everything still works, but your work disappears when you close the page. Use Download as .maxpat and Copy to keep your work.");
  }

  // ---------- Data ----------
  var data = { modules: [], byId: {}, objects: {}, trouble: [] };

  function load() {
    return Promise.all([getJSON("modules/index.json"), getJSON("shared/objects.json"), getJSON("shared/troubleshooting.json")])
      .then(function (res) {
        res[1].objects.forEach(function (o) { data.objects[o.id] = o; });
        data.trouble = res[2].items;
        return Promise.all(res[0].modules.map(function (m) { return getJSON("modules/" + m.file); }));
      })
      .then(function (mods) {
        data.modules = mods;
        mods.forEach(function (m) { data.byId[m.id] = m; });
      });
  }

  // ---------- Routing ----------
  function params() { return new URLSearchParams(location.hash.slice(1)); }
  function go(moduleId, section) {
    location.hash = "module=" + encodeURIComponent(moduleId) + (section ? "&section=" + section : "");
  }

  var firstRender = true;
  function route() {
    var p = params();
    var m = data.byId[p.get("module")];
    var sec = p.get("section") || "overview";
    if (!SECTIONS.some(function (s) { return s.id === sec; })) sec = "overview";
    if (m) renderModule(m, sec); else renderHome();
    if (!firstRender) {
      var target = app.querySelector("[data-focus]") || app;
      target.focus({ preventScroll: false });
    }
    firstRender = false;
  }

  // ---------- Home ----------
  function renderHome() {
    document.title = "Max to Code Tutor";
    var cards = data.modules.map(function (m) {
      var ready = m.status === "ready";
      return h("article", { class: "panel module-card" + (ready ? "" : " soon") },
        h("span", { class: "number" }, "Module " + m.number),
        h("h2", null, m.title),
        h("span", null, h("span", { class: "badge" + (ready ? " ready" : "") }, ready ? "Ready" : "Coming soon")),
        h("p", null, m.summary),
        h("div", { class: "actions" },
          ready ? h("a", { class: "button primary", href: "#module=" + m.id }, "Open module " + m.number)
                : h("a", { class: "button", href: "#module=" + m.id }, "See what's coming"))
      );
    });
    fill(app, 
      h("h1", { tabindex: "-1", "data-focus": true }, "Max to Code tutor"),
      h("p", { class: "lede" }, "Build a small music tool in Max. Describe it in a spec sheet. Ask an AI tool to build it as a web page. Then compare the two."),
      storageBanner(),
      h("section", { class: "panel", "aria-labelledby": "how" },
        h("h2", { id: "how" }, "How each module works"),
        h("ol", null,
          h("li", null, h("strong", null, "Build it in Max. "), "Follow the build steps. Use hints if you get stuck."),
          h("li", null, h("strong", null, "Check your patch. "), "Paste it into My patch for an instant check."),
          h("li", null, h("strong", null, "Write the spec sheet. "), "List every control with its unit, range and starting value."),
          h("li", null, h("strong", null, "Vibe-code it. "), "Turn the spec sheet into a prompt and paste it into Claude or another AI tool."),
          h("li", null, h("strong", null, "Compare. "), "Try your Max patch, your web app and the reference web app side by side.")
        )
      ),
      h("div", { class: "module-grid" }, cards),
      h("p", { class: "footer-note" }, "Your work stays in this browser. Nothing is uploaded.")
    );
  }

  // ---------- Module ----------
  function renderModule(m, sec) {
    document.title = "Module " + m.number + ": " + m.title + " · Max to Code Tutor";
    var head = [
      h("p", { class: "crumbs" }, h("a", { href: "#" }, "All modules"), " / Module " + m.number),
      h("h1", { tabindex: "-1", "data-focus": m.status !== "ready" ? true : null }, "Module " + m.number + ": " + m.title)
    ];
    if (m.status !== "ready") {
      fill(app, head[0], head[1],
        h("p", null, h("span", { class: "badge" }, "Coming soon")),
        h("p", { class: "lede" }, m.summary),
        h("section", { class: "panel" },
          (m.overview || []).map(function (p) { return h("p", null, p); }),
          h("h2", null, "You will learn to"),
          h("ul", null, (m.goals || []).map(function (g) { return h("li", null, g); }))
        ),
        h("p", null, "This module is being written and will be ready before the spring term. Start with ",
          h("a", { href: "#module=01-tone-generator" }, "Module 1"), ".")
      );
      return;
    }
    var nav = h("nav", { class: "section-nav", "aria-label": "Module sections" },
      h("ul", null, SECTIONS.map(function (s) {
        return h("li", null, h("a", {
          href: "#module=" + m.id + "&section=" + s.id,
          "aria-current": s.id === sec ? "page" : null
        }, s.label));
      })));
    var body = h("section", { class: "section-body", "aria-labelledby": "sec-title" });
    fill(app, head[0], head[1],
      h("p", { class: "lede" }, m.summary),
      storageBanner(),
      h("div", { class: "module-layout" }, nav, body),
      h("p", { class: "footer-note" }, "Your work stays in this browser. Nothing is uploaded.")
    );
    var label = SECTIONS.filter(function (s) { return s.id === sec; })[0].label;
    body.appendChild(h("h2", { id: "sec-title", tabindex: "-1", "data-focus": true }, label));
    var render = { overview: renderOverview, steps: renderSteps, objects: renderObjects, troubleshoot: renderTrouble,
      spec: renderSpec, patch: renderPatch, help: renderHelp }[sec];
    render(m, body);
  }

  function sectionLink(m, sec, text) { return h("a", { href: "#module=" + m.id + "&section=" + sec }, text); }

  // ---------- Overview ----------
  function renderOverview(m, box) {
    var L = m.links || {};
    box.append(
      h("p", { class: "banner warn", role: "note" }, h("strong", null, "Ear safety: "), m.safety),
      h("div", { class: "panel" },
        m.overview.map(function (p) { return h("p", null, rich(p)); }),
        h("h3", null, "You will learn to"),
        h("ul", null, m.goals.map(function (g) { return h("li", null, rich(g)); }))
      ),
      L.diagram ? h("figure", { class: "panel" },
        h("img", { src: L.diagram, alt: "Signal flow of the tone generator: keyboard to mtof, four oscillators, selector~, multiplied by a ramped volume, out to ezdac~ and the scopes.", style: "max-width:100%;height:auto" }),
        h("figcaption", { class: "muted" }, "How the sound flows through the patch. Striped lines carry sound.")) : null,
      h("div", { class: "panel" },
        h("h3", null, "Files"),
        h("div", { class: "button-row" },
          L.handout ? h("a", { class: "button primary", href: L.handout }, "Open the handout") : null,
          L.starter ? h("a", { class: "button", href: L.starter, download: "" }, "Download starter.maxpat") : null,
          L.specSheet ? h("a", { class: "button", href: L.specSheet, download: "" }, "Download spec sheet") : null,
          L.referenceApp ? h("a", { class: "button", href: L.referenceApp }, "Try the reference web app") : null
        )
      ),
      h("div", { class: "panel" },
        h("h3", null, "Using this tutor"),
        h("ol", null,
          h("li", null, "Work through ", sectionLink(m, "steps", "Build steps"), ". Tick each step when it works."),
          h("li", null, "Stuck? Open the step's Hint, then its Nudge. The Solution unlocks after both."),
          h("li", null, "Look up any object in ", sectionLink(m, "objects", "Object cards"), "."),
          h("li", null, "Hear or see a problem? Pick it in ", sectionLink(m, "troubleshoot", "Something's wrong"), "."),
          h("li", null, "Paste your patch into ", sectionLink(m, "patch", "My patch"), " to check it and keep a copy."),
          h("li", null, "Fill in the ", sectionLink(m, "spec", "Spec sheet"), " and copy the prompt for the web version."),
          h("li", null, "Still stuck? ", sectionLink(m, "help", "Get help"), " builds a question you can paste into an AI tool.")
        )
      )
    );
  }

  // ---------- Build steps with tiered help ----------
  function renderSteps(m, box) {
    var doneKey = m.id + ":steps", tierKey = m.id + ":tiers";
    var done = store.get(doneKey, {});
    var tiers = store.get(tierKey, {});
    var prog = h("progress", { max: String(m.steps.length), value: "0", "aria-label": "Steps done" });
    var progText = h("span", { class: "muted" });
    function updateProgress() {
      var n = m.steps.filter(function (s) { return done[s.id]; }).length;
      prog.value = n;
      progText.textContent = n + " of " + m.steps.length + " steps done";
    }
    box.append(h("div", { class: "progress-row" }, prog, progText));
    box.append(h("p", { class: "muted" }, "Do one step at a time. Each step ends with a check. Help comes in three levels: Hint, then Nudge, then Solution."));

    m.steps.forEach(function (s, i) {
      var t = tiers[s.id] || (tiers[s.id] = {});
      var card = h("article", { class: "panel step" + (done[s.id] ? " done" : ""), "aria-labelledby": "st-" + s.id });
      var cb = h("input", { type: "checkbox", id: "done-" + s.id, checked: !!done[s.id],
        onchange: function (e) {
          done[s.id] = e.target.checked;
          store.set(doneKey, done);
          card.classList.toggle("done", e.target.checked);
          updateProgress();
        } });
      var area = h("div", { "aria-live": "polite" });
      var bHint = h("button", { type: "button" }, "Hint");
      var bNudge = h("button", { type: "button" }, "Nudge");
      var bSol = h("button", { type: "button", "aria-describedby": "sol-note-" + s.id }, "Solution");
      var solNote = h("span", { id: "sol-note-" + s.id, class: "muted", style: "align-self:center;font-size:.9rem" });

      function save() { store.set(tierKey, tiers); }
      function show() {
        fill(area, 
          t.hint ? h("div", { class: "tier" }, h("strong", null, "Hint"), rich(s.hint)) : null,
          t.nudge ? h("div", { class: "tier" }, h("strong", null, "Nudge"), rich(s.nudge)) : null,
          t.solution ? h("div", { class: "tier" }, h("strong", null, "Solution"), h("p", null, rich(s.solution.text)),
            s.solution.connections.length ? h("ul", null, s.solution.connections.map(function (c) { return h("li", null, rich(c)); })) : null,
            s.solution.image ? h("img", { src: s.solution.image, alt: s.solution.imageAlt || ("Screenshot of the solution for step " + (i + 1)), style: "max-width:100%" })
              : h("div", { class: "shot-placeholder" }, "Screenshot of this step to come.")) : null
        );
        bHint.disabled = !!t.hint;
        bNudge.disabled = !t.hint || !!t.nudge;
        bSol.disabled = !(t.hint && t.nudge) || !!t.solution;
        solNote.textContent = (t.hint && t.nudge) ? "" : "The Solution unlocks after you view the Hint and the Nudge.";
      }
      bHint.addEventListener("click", function () { t.hint = true; save(); show(); });
      bNudge.addEventListener("click", function () { t.nudge = true; save(); show(); });
      bSol.addEventListener("click", function () {
        var sure = window.confirm("Show the solution for step " + (i + 1) + "?\n\nTrying once more with the hint and nudge helps you remember it. You can always come back.");
        if (!sure) return;
        t.solution = true; save(); show();
      });

      card.append(
        h("div", { class: "step-head" },
          h("h3", { id: "st-" + s.id }, "Step " + (i + 1) + ": ", rich(s.title)),
          h("label", { class: "check-label", for: "done-" + s.id }, cb, "Done")
        ),
        h("p", null, rich(s.goal)),
        h("ol", null, s.actions.map(function (a) { return h("li", null, rich(a)); })),
        h("p", { class: "check-box" }, h("strong", null, "Check: "), rich(s.check)),
        h("div", { class: "tier-row", role: "group", "aria-label": "Help for step " + (i + 1) }, bHint, bNudge, bSol, solNote),
        area
      );
      show();
      box.append(card);
    });
    updateProgress();
  }

  // ---------- Object cards ----------
  function renderObjects(m, box) {
    var search = h("input", { type: "search", id: "obj-search", placeholder: "Type an object name, like line~", autocomplete: "off" });
    var grid = h("div", { class: "object-grid" });
    var count = h("p", { class: "muted", role: "status" });
    var objs = m.objects.map(function (id) { return data.objects[id]; }).filter(Boolean);

    function card(o) {
      return h("article", { class: "panel object-card" },
        h("h3", null, o.name, h("span", { class: "kind " + o.kind }, o.kind === "signal" ? "sound (~)" : o.kind)),
        h("p", null, rich(o.what)),
        h("dl", null,
          h("dt", null, "Inlets (in)"),
          h("dd", null, h("ul", null, o.inlets.map(function (x) {
            return h("li", null, h("strong", null, x.where), h("span", { class: "hot " + (x.hot ? "yes" : "no") }, x.hot ? "hot" : "cold"), ": ", rich(x.takes));
          }))),
          o.outlets.length ? h("dt", null, "Outlets (out)") : null,
          o.outlets.length ? h("dd", null, h("ul", null, o.outlets.map(function (x) {
            return h("li", null, h("strong", null, x.where), ": ", rich(x.gives));
          }))) : null,
          h("dt", null, "Units"), h("dd", null, rich(o.units)),
          h("dt", null, "Example"), h("dd", null, rich(o.example))
        )
      );
    }
    function update() {
      var q = search.value.trim().toLowerCase();
      var list = objs.filter(function (o) { return !q || (o.name + " " + o.what).toLowerCase().indexOf(q) !== -1; });
      fill(grid, list.map(card));
      count.textContent = list.length + " of " + objs.length + " objects";
    }
    search.addEventListener("input", update);
    box.append(
      h("p", null, "Every object in this module. ", h("strong", null, "Hot"), " inlets make the object send a result right away. ",
        h("strong", null, "Cold"), " inlets store a value and wait."),
      h("label", { for: "obj-search" }, "Find an object"), search, count, grid
    );
    update();
  }

  // ---------- Troubleshooting ----------
  function renderTrouble(m, box) {
    var items = data.trouble.filter(function (t) { return t.modules.indexOf(m.id) !== -1; });
    var detail = h("div", { class: "panel", "aria-live": "polite" }, h("p", { class: "muted" }, "Choose what you see or hear."));
    var buttons = items.map(function (t) {
      return h("button", { type: "button", "aria-pressed": "false", onclick: function (e) {
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        e.currentTarget.setAttribute("aria-pressed", "true");
        fill(detail, 
          h("h3", null, t.symptom),
          t.causes.map(function (c, i) {
            return h("div", { class: "cause" },
              h("p", null, h("strong", null, (t.causes.length > 1 ? "Possible cause " + (i + 1) + ": " : "Cause: ")), rich(c.cause)),
              h("p", null, h("strong", null, "Fix:")),
              h("ol", null, c.fix.map(function (f) { return h("li", null, rich(f)); })));
          }),
          h("p", { class: "muted" }, "Still stuck? ", sectionLink(m, "help", "Get help"), " or run the check in ", sectionLink(m, "patch", "My patch"), ".")
        );
      } }, t.symptom);
    });
    box.append(h("p", null, "What is happening?"), h("div", { class: "symptoms", role: "group", "aria-label": "Symptoms" }, buttons), detail);
  }

  // ---------- Spec sheet → vibe-coding prompt ----------
  function defaultSheet(m) {
    var s = m.spec;
    return {
      purpose: "", flow: "", display: s.display || "", extra: "", myRules: "",
      params: s.parameters.map(function (p) {
        return { name: p.name, maxObject: p.maxObject || "",
          unit: p.prefilled ? p.unit : "", range: p.prefilled ? p.range : "",
          def: p.prefilled ? p.default : "", web: p.prefilled ? p.web : "" };
      }),
      rules: s.rules.map(function (t) { return { text: t, on: true }; }),
      safety: s.safety.map(function (t) { return { text: t, on: true }; }),
      limits: s.limits.map(function (t) { return { text: t, on: true }; })
    };
  }

  function renderSpec(m, box) {
    var key = m.id + ":spec";
    var sheet = store.get(key, null) || defaultSheet(m);
    var hints = m.spec.parameters;
    function save() { store.set(key, sheet); }

    var purpose = h("textarea", { id: "spec-purpose", placeholder: m.spec.purposePlaceholder, value: sheet.purpose,
      oninput: function (e) { sheet.purpose = e.target.value; save(); } });
    var flow = h("textarea", { id: "spec-flow", placeholder: m.spec.flowPlaceholder, value: sheet.flow,
      oninput: function (e) { sheet.flow = e.target.value; save(); } });
    var display = h("input", { type: "text", id: "spec-display", value: sheet.display,
      oninput: function (e) { sheet.display = e.target.value; save(); } });
    var myRules = h("textarea", { id: "spec-myrules", placeholder: "One rule per line", value: sheet.myRules, style: "min-height:64px",
      oninput: function (e) { sheet.myRules = e.target.value; save(); } });

    var tbody = h("tbody");
    var FIELDS = [["name", "Parameter"], ["unit", "Unit"], ["range", "Range"], ["def", "Default"], ["web", "On the web page"]];
    function drawRows() {
      fill(tbody, sheet.params.map(function (p, r) {
        var hint = hints[r] || {};
        var hintFor = { unit: hint.unitHint, range: hint.rangeHint, def: hint.defaultHint, web: hint.webHint };
        var cells = FIELDS.map(function (f) {
          return h("td", null, h("input", { type: "text", value: p[f[0]] || "", placeholder: hintFor[f[0]] || "",
            "aria-label": f[1] + " for " + (p.name || "row " + (r + 1)),
            oninput: function (e) { p[f[0]] = e.target.value; save(); } }));
        });
        cells.splice(1, 0, h("td", { class: "maxobj" }, p.maxObject || "—"));
        cells.push(h("td", null, h("button", { type: "button", "aria-label": "Remove row " + (p.name || r + 1),
          onclick: function () { sheet.params.splice(r, 1); save(); drawRows(); } }, "Remove")));
        return h("tr", null, cells);
      }));
    }
    drawRows();

    function checks(list, legend, note) {
      return h("fieldset", null, h("legend", null, legend), note ? h("p", { class: "muted" }, note) : null,
        list.map(function (item, i) {
          return h("label", { class: "check-label" },
            h("input", { type: "checkbox", checked: item.on, onchange: function (e) { item.on = e.target.checked; save(); } }),
            h("span", null, rich(item.text)));
        }));
    }

    var out = h("textarea", { id: "spec-out", class: "mono", readonly: true, "aria-label": "Your prompt", style: "white-space:pre-wrap" });
    var status = h("p", { class: "status", role: "status" });
    var warn = h("div", { "aria-live": "polite" });
    var outWrap = h("div", { hidden: true },
      h("h3", null, "Your prompt"),
      out,
      h("div", { class: "button-row" },
        h("button", { type: "button", class: "primary", onclick: function () { copyText(out.value, status, out); } }, "Copy prompt"),
        h("a", { class: "button", href: CLAUDE_URL, target: "_blank", rel: "noopener" }, "Open Claude (new tab)")),
      status,
      h("p", { class: "muted" }, "Paste the prompt into Claude or any AI tool you like. Then follow Part C of the handout."));

    function build() {
      var empty = sheet.params.filter(function (p) { return !p.unit.trim() || !p.range.trim() || !p.def.trim(); })
        .map(function (p) { return p.name || "(unnamed row)"; });
      var safetyOff = sheet.safety.filter(function (x) { return !x.on; }).length;
      var notes = [];
      if (!sheet.purpose.trim()) notes.push("Section 1 (what the tool does) is empty.");
      if (empty.length) notes.push("These rows still need a unit, range or default: " + empty.join(", ") + ".");
      if (safetyOff) notes.push("Some safety rules are switched off. Keep them on to protect your ears.");
      fill(warn, notes.length ? h("div", { class: "banner warn" },
        h("strong", null, "Before you copy: "), h("ul", null, notes.map(function (n) { return h("li", null, n); })),
        "The prompt still works, but the AI will have to guess.") : null);
      var on = function (list) { return list.filter(function (x) { return x.on; }).map(function (x) { return x.text; }); };
      out.value = PromptBuilder.spec(m, {
        purpose: sheet.purpose, flow: sheet.flow, display: sheet.display, extra: "",
        params: sheet.params,
        rules: on(sheet.rules).concat(sheet.myRules.split("\n").map(function (x) { return x.trim(); }).filter(Boolean)),
        safety: on(sheet.safety), limits: on(sheet.limits)
      });
      outWrap.hidden = false;
      status.textContent = "";
    }

    box.append(
      h("p", null, "A spec sheet describes your tool in plain words: every control, its unit, its range and its starting value. Fill it in from your finished patch. The tutor turns it into a prompt for the web version. Your answers are saved in this browser as you type."),
      h("label", { for: "spec-purpose" }, "1. What the tool does"), purpose,
      h("h3", { style: "margin-top:20px" }, "2. Controls"),
      h("p", { class: "muted" }, "Grey text is an example of the kind of answer. Look in your patch for the real values: the range of each number box, and the message box under each loadbang."),
      h("div", { class: "table-wrap" }, h("table", { class: "spec" },
        h("thead", null, h("tr", null, h("th", { scope: "col" }, "Parameter"), h("th", { scope: "col" }, "Max object"),
          h("th", { scope: "col" }, "Unit"), h("th", { scope: "col" }, "Range"), h("th", { scope: "col" }, "Default"),
          h("th", { scope: "col" }, "On the web page"), h("th", { scope: "col" }, h("span", { class: "sr-only" }, "Remove")))),
        tbody)),
      h("div", { class: "button-row" }, h("button", { type: "button", onclick: function () {
        sheet.params.push({ name: "", maxObject: "", unit: "", range: "", def: "", web: "" }); save(); drawRows();
      } }, "Add a row")),
      h("label", { for: "spec-flow" }, "3. How the sound is made"), flow,
      checks(sheet.rules, "4. Rules the tool must follow"),
      h("label", { for: "spec-myrules" }, "Your own rules"), myRules,
      checks(sheet.safety, "5. Safety", "Keep all of these on."),
      h("label", { for: "spec-display" }, "6. Display"), display,
      checks(sheet.limits, "7. Technical limits"),
      h("div", { class: "button-row" },
        h("button", { type: "button", class: "primary", onclick: build }, "Build prompt"),
        h("button", { type: "button", onclick: function () {
          if (!window.confirm("Clear the spec sheet and start again?")) return;
          sheet = defaultSheet(m); save(); fill(box, box.firstChild); renderSpec(m, box);
        } }, "Start again")),
      warn, outWrap
    );
  }

  // ---------- My patch: paste, save, check, download ----------
  function renderPatch(m, box) {
    var key = m.id + ":patch";
    var saved = store.get(key, { text: "", savedAt: null });
    var ta = h("textarea", { id: "patch-text", class: "mono", spellcheck: "false", autocapitalize: "off", autocomplete: "off",
      placeholder: "Paste your patch here (Cmd-V or Ctrl-V)", value: saved.text });
    var status = h("p", { class: "status", role: "status" },
      saved.savedAt ? "Saved in this browser at " + saved.savedAt + "." : "");
    var results = h("div", { "aria-live": "polite" });
    var timer = null;

    function save(quiet) {
      var t = timeNow();
      var ok = store.set(key, { text: ta.value, savedAt: t });
      status.textContent = ok ? "Saved in this browser at " + t + "." :
        (quiet ? "Not saved: this browser blocks saving. Use Download as .maxpat to keep a copy." :
          "This browser blocks saving. Use Download as .maxpat to keep a copy.");
    }
    ta.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () { save(true); }, 800);
    });

    function runCheck() {
      var p = PatchCheck.parse(ta.value);
      if (!p.ok) {
        fill(results, h("ul", { class: "results" }, h("li", { class: "error" }, h("span", { class: "sev" }, "Can't read this"), p.error)));
        session.lastCheck[m.id] = null;
        return;
      }
      var r = PatchCheck.check(p, m.patchCheck.rules);
      session.lastCheck[m.id] = r;
      var SEV = { error: "Fix this first", warning: "Check this", tip: "Tip" };
      fill(results, 
        h("h3", null, "Check results"),
        h("p", null, h("strong", null, r.summary), " Found " + p.boxes.filter(function (b) { return b.maxclass !== "comment"; }).length + " objects (not counting comments) and " + p.lines.length + " patch cords."),
        r.problems.length ? h("ul", { class: "results" }, r.problems.map(function (x) {
          return h("li", { class: x.severity }, h("span", { class: "sev" }, SEV[x.severity]), rich(x.message),
            x.effect ? h("span", { class: "fix" }, h("strong", null, "What happens: "), rich(x.effect)) : null,
            x.fix ? h("span", { class: "fix" }, h("strong", null, "Fix: "), rich(x.fix)) : null);
        })) : h("ul", { class: "results" }, h("li", { class: "pass" }, "Everything the checker looks for is in place. Now test it by ear: does it sound right?")),
        r.passed.length ? h("details", null, h("summary", null, "What passed (" + r.passed.length + ")"),
          h("ul", { class: "results" }, r.passed.map(function (x) { return h("li", { class: "pass" }, rich(x.message)); }))) : null,
        h("p", { class: "muted" }, "The checker looks for the patch cords this assignment needs. It cannot hear your patch, so always test by ear too.")
      );
    }

    function download() {
      var p = PatchCheck.parse(ta.value);
      if (!p.ok) {
        fill(results, h("ul", { class: "results" }, h("li", { class: "error" }, h("span", { class: "sev" }, "Can't download yet"), p.error)));
        return;
      }
      var blob = new Blob([PatchCheck.toMaxpat(p)], { type: "application/octet-stream" });
      var url = URL.createObjectURL(blob);
      var a = h("a", { href: url, download: "module-" + String(m.number).padStart(2, "0") + "-my-patch.maxpat" });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      status.textContent = "Downloaded. Open the file in Max with File → Open.";
    }

    box.append(
      h("p", null, "Paste your patch here to check it and keep a copy. Max can't save after the 30-day demo ends, so this is your save slot. It stays in this browser only."),
      h("details", { class: "panel" }, h("summary", null, "How to copy your patch from Max"),
        h("ol", null,
          h("li", null, "Unlock the patch: Cmd-E (Mac) or Ctrl-E (Windows)."),
          h("li", null, "Select everything: Cmd-A or Ctrl-A."),
          h("li", null, "Copy: Cmd-C or Ctrl-C. Use plain Copy, not Copy Compressed."),
          h("li", null, "Click in the box below."),
          h("li", null, "Paste: Cmd-V or Ctrl-V.")
        ),
        h("p", { class: "muted" }, "To open a downloaded patch, choose File → Open in Max. You can also copy the text from this box and choose File → New From Clipboard in Max.")),
      h("label", { for: "patch-text" }, "My patch for module " + m.number),
      ta,
      h("div", { class: "button-row" },
        h("button", { type: "button", class: "primary", onclick: runCheck }, "Check my patch"),
        h("button", { type: "button", onclick: function () { save(false); } }, "Save in this browser"),
        h("button", { type: "button", onclick: download }, "Download as .maxpat"),
        h("button", { type: "button", onclick: function () {
          session.helpPrefill[m.id] = { question: "Please check my patch. What is the most important thing to fix first?", includePatch: true };
          go(m.id, "help");
        } }, "Ask AI to check it"),
        h("button", { type: "button", onclick: function () {
          if (!ta.value || window.confirm("Clear the pasted patch from this page and this browser?")) {
            ta.value = ""; store.set(key, { text: "", savedAt: null }); fill(results); status.textContent = "Cleared.";
          }
        } }, "Clear")),
      status,
      results
    );
  }

  // ---------- Get help: tiered hints + Ask AI handoff ----------
  function renderHelp(m, box) {
    var pre = session.helpPrefill[m.id] || {};
    session.helpPrefill[m.id] = null;
    var done = store.get(m.id + ":steps", {});
    var firstOpen = m.steps.filter(function (s) { return !done[s.id]; })[0];
    var patch = store.get(m.id + ":patch", { text: "" });
    var hasPatch = !!(patch.text && patch.text.trim());

    var stepSel = h("select", { id: "help-step" },
      h("option", { value: "" }, "Not about one step"),
      m.steps.map(function (s, i) {
        return h("option", { value: s.id, selected: firstOpen && firstOpen.id === s.id ? true : null }, "Step " + (i + 1) + ": " + s.title);
      }));
    var q = h("textarea", { id: "help-q", placeholder: "For example: I hear nothing when I click a key. The Hz box changes.", value: pre.question || "" });
    var levelInputs = [1, 2, 3].map(function (n) {
      return h("label", { class: "check-label" },
        h("input", { type: "radio", name: "help-level", value: String(n), checked: n === 1 }),
        h("span", null, h("strong", null, ["Hint", "Nudge", "Explain"][n - 1] + ": "),
          ["point me in the right direction.", "tell me which objects and inlets are involved.", "walk me through one fix, step by step."][n - 1]));
    });
    var incPatch = h("input", { type: "checkbox", id: "help-patch", checked: hasPatch && pre.includePatch !== false, disabled: !hasPatch });
    var out = h("textarea", { id: "help-out", class: "mono", readonly: true, "aria-label": "Your question for the AI", style: "white-space:pre-wrap" });
    var status = h("p", { class: "status", role: "status" });
    var warn = h("div", { "aria-live": "polite" });
    var outWrap = h("div", { hidden: true },
      h("h3", null, "Your question for the AI"), out,
      h("div", { class: "button-row" },
        h("button", { type: "button", class: "primary", onclick: function () { copyText(out.value, status, out); } }, "Copy"),
        h("a", { class: "button", href: CLAUDE_URL, target: "_blank", rel: "noopener" }, "Open Claude (new tab)")),
      status,
      h("p", { class: "muted" }, "Paste it into Claude or any AI tool. It tells the AI to answer at your hint level and not to hand you the whole patch."));

    function build() {
      var level = Number((box.querySelector("input[name=help-level]:checked") || {}).value || 1);
      var step = m.steps.filter(function (s) { return s.id === stepSel.value; })[0] || null;
      var opts = { module: m, step: step, question: q.value, level: level };
      fill(warn);
      if (incPatch.checked) {
        var p = PatchCheck.parse(store.get(m.id + ":patch", { text: "" }).text);
        if (p.ok) {
          var r = session.lastCheck[m.id] || PatchCheck.check(p, m.patchCheck.rules);
          opts.patchSummary = PatchCheck.describe(p);
          opts.patchJson = JSON.stringify({
            boxes: p.boxes.filter(function (b) { return b.maxclass !== "comment"; })
              .map(function (b) { return { id: b.id, maxclass: b.maxclass, text: b.text || undefined }; }),
            lines: p.lines.map(function (l) { return [l.src, l.so, l.dst, l.di]; })
          });
          opts.checkSummary = r.summary;
          opts.checkProblems = r.problems;
        } else {
          fill(warn, h("p", { class: "banner warn" }, "Your saved patch could not be read, so it is not included. ", p.error));
        }
      }
      out.value = PromptBuilder.help(opts);
      outWrap.hidden = false;
      status.textContent = "";
    }

    box.append(
      h("div", { class: "panel" },
        h("h3", null, "Try the built-in help first"),
        h("ol", null,
          h("li", null, "Each ", sectionLink(m, "steps", "build step"), " has a Hint, a Nudge and a Solution."),
          h("li", null, sectionLink(m, "troubleshoot", "Something's wrong"), " covers the most common problems."),
          h("li", null, sectionLink(m, "patch", "Check my patch"), " finds missing or wrong patch cords."))
      ),
      h("div", { class: "panel" },
        h("h3", null, "Ask AI"),
        h("p", null, "This builds a question you can paste into Claude or any AI tool. It includes the assignment, your step, your question and (if you choose) your patch. Nothing is sent until you paste it yourself."),
        h("label", { for: "help-step" }, "Which step are you on?"), stepSel,
        h("label", { for: "help-q" }, "Your question"), q,
        h("fieldset", { class: "levels" }, h("legend", null, "How much help do you want?"), levelInputs),
        h("label", { class: "check-label", for: "help-patch" }, incPatch,
          hasPatch ? "Include my patch from My patch, and the check results" : "Include my patch (paste one in My patch first)"),
        h("div", { class: "button-row" }, h("button", { type: "button", class: "primary", onclick: build }, "Build my question")),
        warn, outWrap
      )
    );
  }

  // ---------- Theme ----------
  document.getElementById("themeBtn").addEventListener("click", function () {
    var root = document.documentElement;
    var current = root.getAttribute("data-theme") ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("m2c:theme", next); } catch (e) { /* theme is a convenience only */ }
  });

  // ---------- Start ----------
  load().then(function () {
    window.addEventListener("hashchange", route);
    route();
  }).catch(function (err) {
    fill(app, 
      h("h1", null, "The tutor could not load"),
      h("p", null, "Its content files did not load. This happens when the tutor is opened straight from a folder on your computer instead of from the website."),
      h("p", null, "Open the tutor from the class website, or ask your teacher for the link."),
      h("p", { class: "muted" }, "Details: " + (err && err.message ? err.message : String(err)))
    );
  });
})();
