# M1 spikes (PLAN.md §7)

Checked 2026-12-05 against the Max 9.2.1 reference pages and help patches that ship inside Max.app. Max itself was not run.

| # | Question | Result | Status |
|---|----------|--------|--------|
| 1 | What does plain Copy put on the clipboard? What does Copy Compressed put there? Do both work unlicensed? | The Max 9 User Guide (Sharing → Copy Compressed) says Copy Compressed makes a block of compressed text. Pasting it into a patcher, or using **File → New From Clipboard**, rebuilds the objects. The guide does not say what plain Copy produces. The tutor therefore accepts three shapes: `{"boxes":[…],"lines":[…]}` (expected plain-copy shape), a full `.maxpat` (`{"patcher":{…}}`), and it recognises a `----------begin_max5_patcher----------` block and asks the student to use plain Copy instead. | **Needs testing in Max**: plain Copy, Copy Compressed, and both in an unlicensed (expired demo) copy. |
| 2 | Does `mtof` have a reference-pitch attribute? | Yes. `mtof.maxref.xml` lists `base` (float, default 440 Hz, "the base frequency used when calculating frequency values") and `ref` (int, default 69, the note number that gets the base frequency). The solution uses `mtof @base 440` and sends `base <Hz>` messages from the A4 box through `prepend base`. No `expr` fallback is needed. | Confirmed in docs. **Needs testing in Max**: that `base` messages update the output as expected. |
| 3 | Does a fragment wrapped as a full patcher open cleanly? | The tutor's Download as .maxpat wraps `boxes` and `lines` in the same patcher header that Max 9.2.1's own help files use (`fileversion`, `appversion` 9.0.0, `classnamespace: "box"`, `rect`, grid settings). Solution and starter patches use the same header. | **Needs testing in Max**: open a downloaded file. |
| 4 | Default `noteout` synth on macOS and Windows (Assignment 2) | Not checked; Assignment 2 is M2. | Deferred to M2. **Needs testing in Max** on both systems. |

## Finding from the first test in Max (2026-12-05)

Max 9.2.1 on the owner's iMac, unlicensed with the trial **not started** (window title shows "unlocked | saving disabled", toolbar shows "Start trial or authorize"):

- Edit → Select All selects the objects.
- Edit → Copy (and Cmd-C) writes **nothing** to the macOS clipboard: the system pasteboard's change count did not move.
- Edit → Copy Compressed is greyed out.

So in this mode there is no way to get patch text out of Max, and the tutor's paste-and-save workaround (PLAN.md §3) cannot work.

**After starting the 30-day trial** (same machine, same patch):

- Edit → Copy puts **plain text** on the macOS clipboard (`public.utf8-plain-text`, about 26 KB for the solution patch): pretty-printed JSON with the keys `boxes`, `lines`, `appversion` (9.2.1) and `classnamespace`. The tutor parses it as a fragment, and the patch check runs on it (verified on a real copy).
- Edit → Copy Compressed works and puts about 3.7 KB of text on the clipboard, wrapped for forum posting: `<pre><code>----------begin_max5_patcher----------…-----------end_max5_patcher-----------</code></pre>`. The tutor recognises it and asks for plain Copy instead (verified).

Still to find out:

- Does an **expired** trial behave like "trial not started" (copy blocked) or like the running trial (copy allowed)? This decides whether the §3 save workaround is possible after day 30. It needs a machine whose trial has expired. Until then, students should paste and save their patch in the tutor **during** the trial.

Cycling '74's and Ableton's help pages on this mode refused automated access (HTTP 403), so this has to be tested by hand.

Other facts checked in the same refpages and help patches (used in the patches and tutor):

- `selector~`: a value of 0 or less in the left inlet closes every input and outputs silence. `selector~ 4 1` has 5 inlets: control, then inputs 1–4.
- `line~`: takes `target time` pairs (time in ms). A new message cancels the ramp in progress.
- Inlet and outlet counts for every object in the patches match Max 9.2.1's help files (`rect~` and `tri~` have 3 inlets, `saw~` and `cycle~` 2, `spectroscope~` 2 inlets and 1 outlet).
- Max 9.2.1 is installed on the owner's iMac, so the patches target the current Max 9 release.
