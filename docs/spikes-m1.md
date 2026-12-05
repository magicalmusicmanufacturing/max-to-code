# M1 spikes (PLAN.md §7)

Checked 2026-12-05 against the Max 9.2.1 reference pages and help patches that ship inside Max.app. Max itself was not run.

| # | Question | Result | Status |
|---|----------|--------|--------|
| 1 | What does plain Copy put on the clipboard? What does Copy Compressed put there? Do both work unlicensed? | The Max 9 User Guide (Sharing → Copy Compressed) says Copy Compressed makes a block of compressed text. Pasting it into a patcher, or using **File → New From Clipboard**, rebuilds the objects. The guide does not say what plain Copy produces. The tutor therefore accepts three shapes: `{"boxes":[…],"lines":[…]}` (expected plain-copy shape), a full `.maxpat` (`{"patcher":{…}}`), and it recognises a `----------begin_max5_patcher----------` block and asks the student to use plain Copy instead. | **Needs testing in Max**: plain Copy, Copy Compressed, and both in an unlicensed (expired demo) copy. |
| 2 | Does `mtof` have a reference-pitch attribute? | Yes. `mtof.maxref.xml` lists `base` (float, default 440 Hz, "the base frequency used when calculating frequency values") and `ref` (int, default 69, the note number that gets the base frequency). The solution uses `mtof @base 440` and sends `base <Hz>` messages from the A4 box through `prepend base`. No `expr` fallback is needed. | Confirmed in docs. **Needs testing in Max**: that `base` messages update the output as expected. |
| 3 | Does a fragment wrapped as a full patcher open cleanly? | The tutor's Download as .maxpat wraps `boxes` and `lines` in the same patcher header that Max 9.2.1's own help files use (`fileversion`, `appversion` 9.0.0, `classnamespace: "box"`, `rect`, grid settings). Solution and starter patches use the same header. | **Needs testing in Max**: open a downloaded file. |
| 4 | Default `noteout` synth on macOS and Windows (Assignment 2) | Not checked; Assignment 2 is M2. | Deferred to M2. **Needs testing in Max** on both systems. |

Other facts checked in the same refpages and help patches (used in the patches and tutor):

- `selector~`: a value of 0 or less in the left inlet closes every input and outputs silence. `selector~ 4 1` has 5 inlets: control, then inputs 1–4.
- `line~`: takes `target time` pairs (time in ms). A new message cancels the ramp in progress.
- Inlet and outlet counts for every object in the patches match Max 9.2.1's help files (`rect~` and `tri~` have 3 inlets, `saw~` and `cycle~` 2, `spectroscope~` 2 inlets and 1 outlet).
- Max 9.2.1 is installed on the owner's iMac, so the patches target the current Max 9 release.
