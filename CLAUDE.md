max-to-code: instructions for Claude Code

Teaching materials that take beginners from building simple tools in Max to vibe-coding the same tools as web apps, plus a companion tutor web app. Owner: Alexander Zhu (Pierce College non-credit students; also a public teaching-portfolio piece).

Always
Read PLAN.md before starting work. It is the source of truth for scope, decisions and specs.
Current milestone: M1 (due Mon Dec 7, 2026). Do not build M2 or M3 items unless asked.
Claude Code cannot run Max. After writing or changing any .maxpat, add it to a "Needs testing in Max" list in the final report.
.maxpat files must be valid Max 9 patcher JSON: tidy layout, comment boxes explaining each section, core objects only (no gen~, MC, Jitter, packages or externals).
Web code: vanilla HTML/CSS/JS, no build step, runs directly from GitHub Pages. Relative paths only.
Never put API keys or secrets in the repo. Never store student data anywhere but the student's own browser.
Student-facing text (handouts, tutor): plain language for adult beginners, define every term the first time it appears, one action per step.
Ear safety: audio defaults to −20 dB, and gain changes are always ramped.
Commit after each completed piece with a clear message; push at the end of every session.
The repo lives on an external drive
Never write absolute /Volumes/... paths into code, docs or patches.
Ignore macOS metadata files (._*, .DS_Store); they are in .gitignore.
Reply style for Alexander
Lead with the result. Short bullets. No openers, closers or filler.
No first- or second-person pronouns; use the imperative or passive voice.
State gaps plainly: "Not verified." / "Needs testing in Max."
More than one step = numbered list, one action per step.
