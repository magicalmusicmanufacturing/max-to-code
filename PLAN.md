Max → Vibe-Coding Assignments + Companion Tutor: Build Plan

Owner: Alexander Zhu · Drafted 2026-12-05 · Status: approved scope, ready to build

0. Location and workflow
The repo lives on an external drive at /Volumes/<DRIVE>/max-to-code so it can move between computers.
GitHub remote: magicalmusicmanufacturing/max-to-code (public). Push after every working session. The external drive is not a backup.
Start Claude Code from the repo root (cd "/Volumes/<DRIVE>/max-to-code" && claude) so it picks up CLAUDE.md.
No absolute paths in code, docs or patches. Everything relative to the repo root.
1. Decisions (locked)
Item	Decision
Audience	Pierce non-credit beginners (no coding background); also a public teaching-portfolio sample for job applications
Assignments	1 Tone generator · 2 Constrained random melody generator · 3 Canon machine
Deliverables per assignment	solution.maxpat · starter.maxpat · handout · spec-sheet template · reference web app
Tutor	ONE web app, three modules; hybrid = static guide + AI help
Hint policy	Tiered: Hint → Nudge → Solution (unlocked only after the first two are viewed)
Patch check	Yes: rule-based instant check + AI check
AI delivery	Both: (a) copy-to-Claude prompt handoff now; (b) Cloudflare Worker proxy later
Max setup	Students' own computers, 30-day demo / unlicensed
Vibe-coding tool	Claude by default; students may choose any
Hosting	GitHub Pages (account: magicalmusicmanufacturing)
Canon	Separate and simpler than Alexander's existing canon generator app; no reuse
2. Milestones
M1, Mon Dec 7, 2026 (portfolio-ready sample)
Repo + README with screenshots, live on GitHub Pages
Assignment 1 complete (all 5 deliverables)
Tutor shell with all three modules shown; Module 1 has full content (steps, object cards, troubleshooting, tiered hints, spec builder, patch paste + check, AI handoff)
M2, before spring term: Assignments 2 and 3 + tutor Modules 2 and 3
M3, later: Cloudflare Worker proxy for AI help inside the tutor
3. Constraints
Unlicensed Max: per Cycling '74, after the 30-day demo Max can still run and edit patches but cannot save. Built into the design:
Tutor stores each student's pasted patch per assignment (localStorage) and offers "Download as .maxpat". Unlicensed Max can open files, so a downloaded patch is the save workaround.
Submission = pasted patch text + screenshot, not a saved .maxpat file.
Handout tells students to start the 30-day demo at the start of the Max unit, not before.
Target Max 9. Use only core objects. No gen~, MC, Jitter, packages or externals.
Beginners: plain language, no jargon without a definition, one action per step, screenshots or diagrams for every step.
Ear safety: default gain −20 dB. Gain is always ramped. Handout includes a headphone warning.
Web apps: vanilla HTML/CSS/JS, no build step. Web Audio API directly; Tone.js via CDN only if needed (Assignment 2+).
Public repo: no student data, no API keys in client code, ever.
4. Repo structure
max-to-code/
  README.md                        portfolio-facing overview, screenshots, pedagogy summary
  PLAN.md                          this file
  CLAUDE.md                        instructions for Claude Code
  index.html                       landing page → tutor + reference apps
  assignments/
    01-tone-generator/
      handout.md / handout.html
      spec-sheet-template.md
      solution.maxpat
      starter.maxpat
      reference-app/index.html
    02-random-melody/   (same)
    03-canon-machine/   (same)
  tutor/
    index.html  app.js  style.css
    modules/01-tone-generator.json  02-random-melody.json  03-canon-machine.json
    shared/objects.json            Max object cards (shared across modules)
    shared/troubleshooting.json    symptom → cause → fix
    lib/patch-check.js             parse pasted patch JSON, run rules
    lib/prompt-builder.js          builds AI handoff prompts
  worker/                          (M3) Cloudflare Worker proxy
5. Assignment specs
Assignment 1: Tone generator (M1)

Signal flow: kslider → mtof → flonum (Hz display) → cycle~ / saw~ / rect~ / tri~ → selector~ 4 (waveform choice via umenu; index 0 = silence) → *~ ← gain chain → ezdac~. Gain chain: flonum (dB) → dbtoa → pack f 20 → line~ → right inlet of *~. loadbang sets defaults. scope~ + spectroscope~ for visuals.

Parameters (spec-sheet rows):

Parameter	Unit	Range	Default	Max object
Note	MIDI number (int)	0–127	60	kslider / number
Frequency	Hz (float)	derived	261.63	mtof → flonum
Waveform	choice	sine/saw/square/triangle	sine	selector~
Gain	dB	−70 to 0	−20	dbtoa
Gain ramp	ms	5–200	20	line~
Reference pitch (A4)	Hz	415–466	440	mtof @base (verify) or expr

Starter patch: all objects placed and commented; no cables; selector~ and line~ missing.

Reference web app: on-screen keyboard + MIDI number field, live Hz readout, waveform select, dB slider with ramped gain (setTargetAtTime), A4 field, oscilloscope (AnalyserNode), Start Audio button. The browser requires a click before audio starts, which parallels turning DSP on in Max; point this out in the handout. Stretch: equal temperament vs. just intonation toggle.

Tutor Module 1: 6–8 build steps; object cards for every object above; troubleshooting:

No sound → DSP off / ezdac~ off / wrong output device (Options → Audio Status)
Waveform menu silent on first item → selector~ index 0 = off
Pitch jumps in steps / wrong Hz → number (int) used instead of flonum
Clicks when gain changes → no line~ ramp
Can't move or connect objects → patch locked (Cmd/Ctrl-E)
Gain does nothing → cable into the wrong inlet of *~
Assignment 2: Constrained random melody generator (M2)

Flow: toggle → metro → random N or drunk N step (scale-degree index) → coll scale lookup (embedded data, umenu switches scales) → + tonic → makenote vel dur → noteout (built-in OS synth). kslider shows output. Rest chance: random 100 → < threshold → gate. Tempo shown in BPM via !/ 60000.

Parameters: tempo (BPM), scale/mode, tonic, range (octaves), step size (drunk), velocity min–max, note duration, rest probability.

Starter: timing chain built; scale lookup and makenote missing.

Reference web app: same controls, Web Audio synth (or Tone.js), piano-roll display. Stretch: export MIDI.

Troubleshooting: stuck notes (no makenote); silent noteout (double-click → pick device); random 8 gives 0–7 (off-by-one); scale lost after reopening (coll embed off); metro not running (toggle off).

Assignment 3: Canon machine, simple (M2)

Flow: melody stored in coll (up to 16 notes) → counter driven by metro steps through it → Voice 1 direct → Voices 2–3: pipe (entry delay) → + interval → makenote → noteout on separate channels, with pgmout for a different timbre per voice. gate turns voices on/off. Entry delay entered in beats and converted to ms (beats × 60000 / BPM).

Parameters: melody, tempo, voices (1–3), entry delay (beats), interval of imitation per voice (semitones), instrument per voice, loop on/off (round).

Starter: melody storage + Voice 1 complete; students build Voices 2–3.

Reference web app: click-a-keyboard melody entry (no staff; keeps it distinct from the existing canon generator app), 3 color-coded voice lanes in a piano roll, entry delay, transposition, loop.

Troubleshooting: all voices the same timbre (pgmout / channel); delay feels wrong (ms vs. beats); clashes (interval choice is a composition question, not a bug); voices drift after a tempo change (delay not recalculated).

6. Tutor app spec
Static site, data-driven: module content in JSON so new modules need no code changes.
Per-module sections:
Overview + learning goals
Build steps: checklist, progress saved in localStorage
Object cards: what the object does, inlets/outlets, hot vs. cold, units, one-line example
"Something's wrong": symptom picker → cause → fix
Spec-sheet builder: form for the parameter table → generates the vibe-coding prompt with a Copy button (connects the Max work to the vibe-coding work)
My patch: paste area, save slot per assignment, Download as .maxpat, Check my patch
Get help: tiered hints + Ask AI
Tiered help: each step has authored Hint and Nudge text. Solution (screenshot + description) unlocks only after both are viewed, with a confirm dialog.
Rule-based patch check (instant, free): parse pasted JSON (boxes, lines). Check required objects are present, required connections exist (e.g. mtof → oscillator, line~ → *~ right inlet), and known mistakes (int number after mtof, no ezdac~, selector~ with no index source). Report in plain language, ordered by severity.
AI check / Ask AI, phase (a) handoff: prompt-builder assembles assignment context, current step, the student's question, pasted patch JSON, rule-check results, and the tutor policy ("respond at hint level N; do not give the full patch; explain in beginner terms; one fix at a time"). Copy button + Open Claude link. Works with any AI the student chooses.
Phase (b), M3, Cloudflare Worker: API key stored as a Worker secret; /help endpoint; the same system prompt enforces hint tiers; per-IP rate limit + class access code; low-cost model. Tutor switches between handoff and direct mode with a setting. Verify current pricing before turning it on.
localStorage access wrapped in try/catch; the app must work (without saving) if storage is unavailable.
Accessible (keyboard nav, contrast, alt text), mobile-friendly, light/dark.
7. Verify first (spike before building the patch check)
What Max 9 puts on the clipboard for plain Copy (Cmd/Ctrl-C) vs. Edit → Copy Compressed. Plain copy is expected to be patcher JSON, and Copy Compressed an encoded block; confirm both and whether both work when unlicensed. Tutor accepts plain-copy JSON first; decoding Copy Compressed is a stretch goal.
Whether mtof has a base/reference-pitch attribute in Max 9; if not, use expr $f2 * pow(2., ($f1 - 69.) / 12.).
Whether a patch fragment wrapped as a full patcher JSON opens cleanly in Max 9 (for Download as .maxpat).
Default noteout synth device on macOS and Windows (Assignment 2).
8. Alexander's checks (Claude Code cannot run Max)
Open solution.maxpat: sound, waveform switching, gain ramp with no clicks, scopes working
Open starter.maxpat: layout readable, comments clear
Paste-test: copy from Max → tutor → Check my patch → Download as .maxpat → reopen in Max
Reference app in Chrome, Safari and on a phone
Expect one round of fixes per patch (hand-written .maxpat JSON may need layout or argument corrections)
9. M1 build steps
Create the public GitHub repo magicalmusicmanufacturing/max-to-code, add it as the remote, push, and enable GitHub Pages from main.
Run the §7 spikes where possible without Max; list what needs Alexander's test in Max.
Build Assignment 1 per §5: solution.maxpat, starter.maxpat (valid Max 9 patcher JSON, tidy layout, comment boxes), handout (plain language, beginner level, ear-safety note, 30-day-demo note), spec-sheet template, reference web app.
Build the tutor per §6: shell with all three modules listed (2 and 3 marked "coming soon"), Module 1 complete, including rule-based patch check, localStorage save slot, Download as .maxpat, tiered hints, spec-sheet → prompt builder, AI handoff prompt.
README for a portfolio audience: purpose, pedagogy (Max → parameter spec → vibe-code → compare), screenshots, live links.
Finish with a test checklist for Alexander (§8) and a list of anything unverified.
