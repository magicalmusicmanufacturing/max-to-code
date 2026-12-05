# Assignment 1: Tone generator

Build a simple instrument in Max that plays one steady tone. Choose the note, the wave shape and the volume. Then describe your instrument in a spec sheet and use an AI tool to build the same instrument as a web page.

**Time:** about 2 to 3 hours, in two sessions.

**You will hand in:**

1. Your patch, pasted as text (Part A, step 8).
2. A screenshot of your patch while it plays.
3. Your filled-in spec sheet (Part B).
4. Your web app as an `.html` file or a link (Part C).
5. Three to five sentences comparing the two versions (Part D).

**Files for this assignment:**

- `starter.maxpat`: the patch you start from.
- `solution.maxpat`: the finished patch. Open it only to check your work.
- `spec-sheet-template.md`: the spec sheet for Part B.
- `reference-app/index.html`: a finished web version to compare with yours.
- The tutor web app: step-by-step help, hints, a patch checker and a prompt builder.

> **Ear safety.** Turn your speakers or headphones down before you turn audio on. The patch starts at −20 dB, which is quiet. Raise the volume slowly. If anything sounds harsh or too loud, turn audio off at once. Take the headphones off your ears the first time you turn audio on.

## Before you start

### About the Max demo

Max is free to try for 30 days. Start the 30-day demo on the first day of the Max unit, not before, so the demo lasts the whole unit.

After the 30 days, Max still opens and edits patches, but it **cannot save**. That is fine for this class:

- The tutor app keeps a copy of your patch in your browser.
- The tutor can download your patch as a `.maxpat` file, which Max can open.
- You hand in your patch as pasted text and a screenshot, not as a saved file.

### Words you will see

| Word | What it means |
|------|---------------|
| **Patch** | A Max program. You build it by placing boxes and connecting them with lines. |
| **Object** | A box that does one job, such as making a tone. Its name is typed inside the box. |
| **Patch cord** | A line that connects two objects. Information flows along it from top to bottom. |
| **Outlet** | A small dark spot on the bottom edge of an object. Information leaves here. |
| **Inlet** | A small dark spot on the top edge of an object. Information arrives here. |
| **Hot and cold inlets** | The left inlet is "hot": a value there makes the object send a result right away. Other inlets are "cold": they store a value and wait. |
| **Locked and unlocked** | Unlocked (edit mode) lets you add, move and connect objects. Locked lets you click and play. Switch with Cmd-E (Mac) or Ctrl-E (Windows). |
| **Number box** | A box that shows a whole number (`number`) or a decimal number (`flonum`). |
| **Message box** | A box that sends the text inside it when clicked or when it gets a "bang". |
| **Bang** | A "go" signal. It tells an object to do its job now. |
| **Signal** | Sound, as a stream of numbers. Objects that work with sound end in a tilde, like `cycle~`. Their patch cords look striped. |
| **MIDI note number** | A whole number for each piano key, from 0 to 127. Middle C is 60. The A above it (A4) is 69. |
| **Frequency (Hz)** | How many times a wave repeats each second. More Hz sounds higher. Hz is short for hertz. |
| **Amplitude** | How big the wave is, from 0 (silent) to 1 (full volume). |
| **Decibel (dB)** | A volume scale that matches how ears hear. 0 dB is full volume. −20 dB is quieter. −70 dB is almost silent. |
| **Ramp** | A short glide from one value to another, instead of a jump. Jumps in volume make clicks. |
| **DSP** | Short for digital signal processing. In Max it means "audio on". The speaker button turns it on and off. |

## The plan

Here is the path the sound takes. Read it from top to bottom. Plain lines carry numbers. Striped lines carry sound.

![Signal flow: keyboard to mtof to four oscillators, through selector~, multiplied by the ramped volume, out to the speakers and scopes](signal-flow.svg)

The same plan in words:

```text
kslider (keyboard) -> number (MIDI note) -> mtof -> flonum (Hz)
flonum (Hz) -> cycle~ / saw~ / rect~ / tri~ (four wave shapes)
umenu (waveform menu) -> selector~ 4 1 (lets one wave through)
flonum (dB) -> dbtoa -> pack f 20 -> line~ (volume, ramped)
selector~ -> *~ <- line~
*~ -> ezdac~ (speakers), scope~, spectroscope~
```

## Part A: Build it in Max

Do one step at a time. Each step ends with a check. If the check fails, use the tutor's "Something's wrong" section.

### Step 1: Open the starter patch

1. Open Max.
2. Choose **File → Open**.
3. Select `starter.maxpat` and click **Open**.
4. Read the comments in the patch. Comments are the plain text without a box around it.
5. Press Cmd-E (Mac) or Ctrl-E (Windows) to unlock the patch. The objects now show their inlets and outlets.

[Screenshot: the starter patch, unlocked, with no patch cords]

**Check:** You can see five numbered sections. Two places say "TO DO".

### Step 2: Connect the keyboard to mtof

`kslider` is an on-screen keyboard. It sends the MIDI note number of the key you click. `mtof` (MIDI to frequency) turns a note number into Hz.

1. Hover over the left outlet of `kslider`. A small circle appears.
2. Drag from that outlet to the inlet of the `number` box below it. Let go. A patch cord appears.
3. Connect the `number` box's left outlet to the inlet of `mtof @base 440`.
4. Connect the outlet of `mtof` to the inlet of the `flonum` box below it.
5. Connect the `loadbang` above the `60` message box to the `60` message box.
6. Connect the `60` message box to the `number` box.
7. Lock the patch (Cmd-E or Ctrl-E).
8. Click a key on the keyboard.

[Screenshot: the pitch section with four patch cords]

**Check:** The number box shows the note number. The `flonum` box shows the frequency. Middle C (60) shows 261.63.

`loadbang` sends a bang once, when the patch opens. Here it sets the starting note to 60.

### Step 3: Connect the reference pitch

The reference pitch is the frequency of A4 (note 69). Most music uses 440 Hz. Some orchestras use 442 Hz. Early-music groups often use 415 Hz.

1. Unlock the patch.
2. Connect the `loadbang` in the left column to the `440` message box below it.
3. Connect the `440` message box to the `flonum` box below it.
4. Connect that `flonum` box to the inlet of `t b f`.
5. Connect the **right** outlet of `t b f` to the inlet of `prepend base`.
6. Connect the outlet of `prepend base` to the inlet of `mtof @base 440`.
7. Connect the **left** outlet of `t b f` to the inlet of the MIDI note `number` box.
8. Lock the patch.
9. Change the reference pitch box to 442. Drag up on it, or click it, type 442 and press Return.

**Check:** The Hz box changes when the reference pitch changes. With note 69, it shows the reference pitch exactly.

`t b f` is short for `trigger bang float`. It sends its outputs from right to left. First the new A4 value goes to `mtof`. Then a bang tells the note box to send its note again, so the Hz updates.

### Step 4: Connect the oscillators

An oscillator is an object that makes a repeating wave. Each of these makes a different wave shape:

- `cycle~`: sine wave, a smooth, pure tone.
- `saw~`: sawtooth wave, bright and buzzy.
- `rect~`: square wave, hollow, like an old video game.
- `tri~`: triangle wave, soft, between sine and square.

1. Unlock the patch.
2. Connect the Hz `flonum` box to the left inlet of `cycle~`.
3. Connect the Hz `flonum` box to the left inlet of `saw~`.
4. Connect the Hz `flonum` box to the left inlet of `rect~`.
5. Connect the Hz `flonum` box to the left inlet of `tri~`.

**Check:** Four patch cords leave the Hz box. Each goes into a **left** inlet.

### Step 5: Choose the waveform with selector~

`selector~` lets one of its sound inputs through and blocks the others. You tell it which one with a number in its left inlet. The number 0 closes all inputs, which gives silence.

1. Find the "TO DO (step 5)" comment, below the waveform menu.
2. Click the comment once to select it.
3. Press Delete. The comment disappears.
4. Point the mouse at the empty spot where the comment was.
5. Press N. An empty object box appears.
6. Type `selector~ 4 1`. This means "4 inputs, start with input 1 open".
7. Click an empty part of the patch. The box now has five inlets.
8. If the box is narrow, drag its right edge until it reaches under `tri~`.
9. Connect `cycle~` to the second inlet of `selector~` (input 1).
10. Connect `saw~` to the third inlet (input 2).
11. Connect `rect~` to the fourth inlet (input 3).
12. Connect `tri~` to the fifth inlet (input 4).
13. Connect the left outlet of the `umenu` (the waveform menu) to the **left** inlet of `selector~`.
14. Connect the `loadbang` above the waveform menu to the `1` message box.
15. Connect the `1` message box to the `umenu`.

Tip: hover over an inlet to see what it does.

[Screenshot: selector~ with five patch cords coming in]

**Check:** The menu shows "sine". The menu's first item, "off", is item number 0.

### Step 6: Build the volume control with line~

Volume is set in decibels. `dbtoa` (dB to amplitude) turns dB into a number from 0 to 1. `pack f 20` joins the volume and the ramp time into a pair such as `0.1 20`. `line~` reads that pair and glides to 0.1 over 20 milliseconds.

1. Find the "TO DO (step 6)" comment, below `pack f 20`.
2. Click the comment once to select it.
3. Press Delete.
4. Point the mouse at the empty spot where the comment was.
5. Press N.
6. Type `line~`.
7. Click an empty part of the patch.
8. Connect the `loadbang` under "Volume (dB)" to the `-20` message box.
9. Connect the `-20` message box to the dB `flonum` box.
10. Connect the dB `flonum` box to `dbtoa`.
11. Connect `dbtoa` to the **left** inlet of `pack f 20`.
12. Connect the `loadbang` under "Ramp time" to the `20` message box.
13. Connect the `20` message box to the ramp-time `number` box.
14. Connect the ramp-time `number` box to the **right** inlet of `pack f 20`.
15. Connect `pack f 20` to the left inlet of `line~`.

**Check:** Hover over the outlet of `line~`. It says it sends a signal.

### Step 7: Connect the output

`*~` (times) multiplies two signals. Here it multiplies the wave by the volume. `ezdac~` is the speaker button: it sends sound to your speakers.

1. Connect the outlet of `selector~` to the **left** inlet of `*~ 0.`.
2. Connect the left outlet of `line~` to the **right** inlet of `*~ 0.`.
3. Connect the outlet of `*~ 0.` to the left inlet of `ezdac~`.
4. Connect the outlet of `*~ 0.` to the right inlet of `ezdac~`.
5. Connect the outlet of `*~ 0.` to the left inlet of `scope~`.
6. Connect the outlet of `*~ 0.` to the left inlet of `spectroscope~`.

[Screenshot: the output section with all patch cords]

**Check:** Six patch cords leave the top half of the patch and reach the output section. Signal cords look striped.

### Step 8: Test it and keep a copy

1. Turn your speakers or headphones down.
2. Lock the patch.
3. Click each of the five message boxes under a `loadbang`: `60`, `440`, `1`, `-20` and `20`. This sets the starting values. (When the patch opens next time, the `loadbang` objects do this for you.)
4. Click the speaker button (`ezdac~`). Audio turns on.
5. Click a key. You hear a tone. Raise your speaker volume slowly if needed.
6. Choose each item in the waveform menu. Watch `scope~` change shape.
7. Change the dB box from −20 to −30. The tone gets quieter without a click.
8. Choose "off" in the menu. The sound stops.
9. Unlock the patch.
10. Press Cmd-A (Mac) or Ctrl-A (Windows) to select everything.
11. Press Cmd-C or Ctrl-C to copy.
12. Open the tutor, go to **My patch**, and paste.
13. Click **Check my patch**.
14. Click **Save in this browser**.
15. Take a screenshot of your locked patch while it plays.
16. If your copy of Max can save, choose **File → Save As** and save the patch too.

[Screenshot: the finished patch, locked, playing a sine wave]

**Check:** The tutor's patch check shows no red items.

If your copy of Max cannot save, reopen your patch with the tutor's **Download as .maxpat** button. You can also copy the patch text in the tutor, then choose **File → New From Clipboard** in Max.

## Part B: Write the spec sheet

A spec sheet (short for specification) is a plain description of what a tool does. It lists every control, its unit, its range and its starting value. A good spec sheet lets someone build the same tool without seeing your patch.

1. Open `spec-sheet-template.md`, or open the **Spec sheet** section of the tutor.
2. Fill in one row for each control in your patch.
3. Use your patch to find each value. For example, look at the dB box's range, or the message box under `loadbang`.
4. Fill in the parts about behaviour and safety.

**Check:** Every row has a unit, a range and a default.

## Part C: Vibe-code the web version

"Vibe-coding" means describing a tool in plain words and letting an AI tool write the code. You test the result and ask for changes. You do not need to read the code, but you should test everything.

This class uses Claude by default. You may use any AI tool you like.

1. In the tutor's **Spec sheet** section, click **Build prompt**.
2. Click **Copy prompt**.
3. Open Claude (claude.ai) or your chosen AI tool.
4. Paste the prompt and send it.
5. If the AI shows a preview, try it there. If it gives you code instead, copy the code into a plain text file named `tone-generator.html` and open that file in your browser.
6. Click the page's Start Audio button. Browsers stay silent until you click on the page, just like Max stays silent until you turn DSP on.
7. Test each control against your spec sheet.
8. Ask the AI for one fix at a time. Describe what you see and what you expected.

**Check:** Every row of your spec sheet works in the web version.

## Part D: Compare

Open three things side by side: your Max patch, your web app, and the reference web app (`reference-app/index.html`).

Answer in three to five sentences:

1. Which version was easier to build? Why?
2. Which version is easier to change later?
3. Name one thing that works differently in the web version.
4. Did your spec sheet leave anything out? How did the AI fill the gap?

**Try this (optional):** The reference app has a "Just intonation" setting. It tunes notes to simple ratios above C. Play C, E and G one after another in each tuning. Can you hear a difference?

## If something goes wrong

| What happens | Likely cause | Fix |
|--------------|--------------|-----|
| No sound at all | Audio (DSP) is off, or Max is using the wrong output | Click the speaker button. Then check **Options → Audio Status** and choose your speakers or headphones. |
| No sound on the first menu item | Item 0 of the menu is "off" | Choose sine, sawtooth, square or triangle. |
| Pitch jumps or the Hz shows whole numbers | A `number` box is used after `mtof` | Use a `flonum` box for Hz. |
| Clicks when the volume changes | No `line~` ramp | Send the volume through `pack f 20` and `line~`. |
| You cannot move or connect objects | The patch is locked | Press Cmd-E or Ctrl-E. |
| The volume control does nothing | `line~` goes into the left inlet of `*~` | Connect `line~` to the **right** inlet of `*~`. |

The tutor has more fixes, plus hints for every step.
