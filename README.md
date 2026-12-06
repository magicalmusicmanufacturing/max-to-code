# Max to Code

Teaching materials that take adult beginners from **building music tools in Max** to **vibe-coding the same tools as web apps**, with a companion tutor web app.

Written by Alexander Zhu for non-credit students at Pierce College, most of whom have never written code.

**Live site:** https://magicalmusicmanufacturing.github.io/max-to-code/
· [Tutor](https://magicalmusicmanufacturing.github.io/max-to-code/tutor/)
· [Assignment 1 handout](https://magicalmusicmanufacturing.github.io/max-to-code/assignments/01-tone-generator/handout.html)
· [Reference web app](https://magicalmusicmanufacturing.github.io/max-to-code/assignments/01-tone-generator/reference-app/)

![The tutor's build steps for Module 1, with tiered help](docs/screenshots/tutor-steps.png)

## The idea

Max is a visual programming environment: students build a tool by placing boxes and connecting them with patch cords. Every value is visible, and every connection can be traced with a finger. That makes it a good first place to learn what a tool *is*: its controls, their units and ranges, and the path a signal takes.

AI coding tools make it possible to build a web app by describing it. The weak point for beginners is the description. This course uses the Max patch to fix that:

1. **Build it in Max.** Patch the tool from a starter patch, one step at a time.
2. **Write the spec.** Turn the finished patch into a parameter table: name, unit, range, default, and the Max object behind each control.
3. **Vibe-code it.** The tutor turns the spec sheet into a prompt for Claude (or any AI tool the student prefers).
4. **Compare.** Play the Max patch, the student's web app and a reference web app side by side, and write a short reflection.

The Max work gives students a concrete model of the tool before they ask an AI to build it, and the spec sheet is the bridge between the two.

## What is here

| Assignment | Status | Materials |
|------------|--------|-----------|
| 1. Tone generator | Ready | Starter and solution patches, handout, spec-sheet template, reference web app, tutor module |
| 2. Random melody generator | Planned | |
| 3. Canon machine | Planned | |

Every assignment ships five things:

- **`starter.maxpat`**: every object placed and commented, no patch cords, two key objects missing.
- **`solution.maxpat`**: the finished patch, laid out in labelled sections.
- **Handout** (`handout.md` and `handout.html`): plain language, every term defined on first use, one action per step, a check at the end of each step.
- **Spec-sheet template**: the parameter table students fill in from their patch.
- **Reference web app**: a single HTML file using the Web Audio API, with a table that maps each Max object to its web equivalent.

![Reference web app for the tone generator](docs/screenshots/reference-app.png)

## The tutor

One static web app with a module per assignment. Module content lives in JSON, so a new module needs no code changes.

- **Build steps** with saved progress and **tiered help**: Hint, then Nudge, then Solution. The solution unlocks only after both hints have been viewed.
- **Object cards** for every object in the module: what it does, inlets and outlets, hot vs. cold, units, an example.
- **Something's wrong**: pick a symptom ("I hear clicks when I change the volume") to see causes and fixes.
- **Spec sheet → prompt**: a form for the parameter table that builds the vibe-coding prompt, with a Copy button.
- **My patch**: students paste their patch, get an instant **rule-based check** (required objects, required connections, known beginner mistakes such as the volume going into the wrong inlet), save it in the browser, and **download it as a `.maxpat`**.
- **Ask AI**: builds a prompt with the assignment context, the student's step, question, patch and check results, plus a tutor policy ("answer at hint level N, never give the full patch, one fix at a time"). Students paste it into any AI tool.

![Patch check results for an unfinished patch](docs/screenshots/tutor-patch-check.jpg)

## Design decisions

- **Unlicensed Max is the norm.** Students use the 30-day demo. After it ends, Max still opens and edits patches but cannot save. The tutor's save slot and Download as .maxpat are the workaround, and assignments are handed in as pasted patch text plus a screenshot.
- **Ear safety.** Every patch and web app starts at −20 dB, and every gain change is ramped (`line~` in Max, `setTargetAtTime` on the web). The handout opens with a headphone warning.
- **Beginner language.** Plain words, one action per step, every term defined. Object names are shown in code style so they match what students type.
- **Privacy.** No accounts, no server, no analytics. Student work stays in the student's own browser (`localStorage`, wrapped so the tutor still works when storage is blocked). No API keys anywhere in the repo.
- **No build step.** Vanilla HTML, CSS and JavaScript served by GitHub Pages. The site works from any static host.
- **Core Max only.** No gen~, MC, Jitter, packages or externals, so every patch opens in a fresh install.
- **Accessible.** Keyboard navigation, visible focus, labelled controls, light and dark themes, phone-width layouts.

## Screenshots from Max

The finished patch, locked and playing middle C as a sine wave at −20 dB:

![solution.maxpat in Max 9, playing a sine wave](assignments/01-tone-generator/images/step8-finished-playing.jpg)

The starter patch students open: every object placed and commented, no patch cords, two objects to add.

![starter.maxpat in Max 9, unlocked](assignments/01-tone-generator/images/step1-starter-unlocked.jpg)

The handout and the tutor's Solution panels use section crops of the same patch.

## Repository layout

```text
index.html                         landing page
assignments/01-tone-generator/     handout, spec sheet, patches, diagram, images/, reference-app/
tutor/                             index.html, app.js, style.css
  modules/                         one JSON file per module, plus index.json
  shared/                          object cards and troubleshooting (shared across modules)
  lib/patch-check.js               parses pasted patch JSON and runs the module's rules
  lib/prompt-builder.js            builds the spec prompt and the Ask AI prompt
tools/build_handout.py             regenerates handout.html from handout.md (authoring only)
docs/                              spike notes and screenshots
PLAN.md                            scope, decisions and specs
```

## Run it locally

The tutor loads its content with `fetch`, so it needs a web server rather than a double-click. From the repository folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Roadmap

- **Before the spring term:** Assignments 2 and 3, with tutor Modules 2 and 3.
- **Later:** an optional Cloudflare Worker so Ask AI can answer inside the tutor, with the same hint-level policy, a class access code and rate limits.

## Credits

Max is a product of Cycling '74. These materials are independent of Cycling '74 and use only objects that ship with Max.
