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
| **Millisecond (ms)** | One thousandth of a second. 20 ms is a very short moment, too short to notice. |
| **DSP** | Short for digital signal processing. In Max it means "audio on". The speaker button turns it on and off. |

### Box names used in this handout

The patch has a label next to each box you change while it plays. This handout uses the same names.

| Name | What it is | Where it is |
|------|-----------|-------------|
| **MIDI note box** | A `number` box that shows the note number of the key you click | Section 1, under the keyboard |
| **Hz box** | A `flonum` (decimal number box) that shows the frequency | Section 1, under `mtof` |
| **A4 box** | A `flonum` that sets the reference pitch | Section 1, left column |
| **Waveform menu** | A `umenu` (drop-down menu) that chooses the wave shape | Section 3 |
| **Volume (dB) box** | A `flonum` that sets the volume in decibels | Section 4, top left |
| **Ramp time box** | A `number` box that sets how long volume changes take, in ms | Section 4, top right |

Each numbered section sits on its own shaded background, so you can tell where one section ends and the next begins.

## The plan

Here is the path the sound takes. Read it from top to bottom. Plain lines carry numbers. Striped lines carry sound.

![Signal flow: keyboard to mtof to four oscillators, through selector~, multiplied by the ramped volume, out to the speakers and scopes](signal-flow.svg)

The same plan in words:

1. **Pitch.** Click a key on the keyboard (`kslider`). Its note number appears in the MIDI note box. `mtof` turns the note number into a frequency in Hz, which appears in the Hz box.
2. **Wave shapes.** The Hz box sends the frequency to four oscillators. All four play the same note, each with a different wave shape.
3. **Choosing a wave.** The Waveform menu tells `selector~` which one of the four waves to let through. "off" lets none through.
4. **Volume.** Type a volume into the Volume (dB) box. Three objects then work in order:
   - `dbtoa` turns decibels into a plain number from 0 to 1. For example, −20 dB becomes 0.1.
   - `pack f 20` joins two numbers into one message: the new volume and a ramp time. The ramp time starts at 20 ms. For example, `0.1 20` means "go to 0.1, and take 20 milliseconds to get there".
   - `line~` reads that message and slides smoothly to the new volume. A slide instead of a jump means no click.
5. **Output.** `*~` multiplies the chosen wave by the volume. The result goes to the speakers (`ezdac~`) and to two pictures: `scope~` shows the wave's shape, and `spectroscope~` shows its frequencies.

## Part A: Build it in Max

Do one step at a time. Each step ends with a check. If the check fails, use the tutor's "Something's wrong" section.

### Step 1: Open the starter patch

1. Open Max.
2. Choose **File → Open**.
3. Select `starter.maxpat` and click **Open**.
4. Read the comments in the patch. Comments are the plain text without a box around it.
5. Press Cmd-E (Mac) or Ctrl-E (Windows) to unlock the patch. The objects now show their inlets and outlets.

![The starter patch in Max, unlocked: five shaded sections, every object placed, no patch cords](images/step1-starter-unlocked.jpg) The starter patch, unlocked. Nothing is connected yet.

**Check:** You can see five numbered sections, from "1. PITCH" to "5. OUTPUT", on shaded backgrounds. Two places say "TO DO".

### Step 2: Connect the keyboard to mtof

`kslider` is an on-screen keyboard. It sends the MIDI note number of the key you click. `mtof` (MIDI to frequency) turns a note number into Hz.

1. Hover over the left outlet of `kslider`. A small circle appears.
2. Drag from that outlet to the inlet of the MIDI note box. Let go. A patch cord appears. (The MIDI note box is the small `number` box below the keyboard, with the label "MIDI note box" to its right.)
3. Connect the left outlet of the MIDI note box to the inlet of `mtof @base 440`.
4. Connect the outlet of `mtof` to the inlet of the Hz box. (The Hz box is the `flonum` box below `mtof`, with the label "Hz box" to its right.)
5. Connect the `loadbang` above the `60` message box to the `60` message box.
6. Connect the `60` message box to the MIDI note box.
7. Lock the patch (Cmd-E or Ctrl-E).
8. Click a key on the keyboard.

![Section 1, PITCH, in the finished patch, with patch cords from the keyboard and the 60 box down to the Hz box](images/step2-pitch-section.jpg) Section 1 in the finished patch. After step 2 you have the cords from the keyboard and the `60` box down through `mtof` to the Hz box. The cords on the left, from the A4 box, come in step 3.

**Check:** The MIDI note box shows the note number. The Hz box shows the frequency. Middle C (60) shows 261.63.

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
2. Connect the Hz box to the left inlet of `cycle~`.
3. Connect the Hz box to the left inlet of `saw~`.
4. Connect the Hz box to the left inlet of `rect~`.
5. Connect the Hz box to the left inlet of `tri~`.

**Check:** Four patch cords leave the Hz box. Each goes into a **left** inlet.

### Step 5: Choose the waveform with selector~

`selector~` lets one of its sound inputs through and blocks the others. You tell it which one with a number in its left inlet. The number 0 closes all inputs, which gives silence.

1. Find the "TO DO (step 5)" comment, below the Waveform menu.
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
13. Connect the left outlet of the Waveform menu (the `umenu`) to the **left** inlet of `selector~`.
14. Connect the `loadbang` above the Waveform menu to the `1` message box.
15. Connect the `1` message box to the Waveform menu.

Tip: hover over an inlet to see what it does.

![Sections 2 and 3 in the finished patch: four oscillators and the Waveform menu connected to selector~ 4 1](images/step5-selector.jpg) Five patch cords go into `selector~ 4 1`: the Waveform menu on the far left, then `cycle~`, `saw~`, `rect~` and `tri~`. The four striped cords carry sound.

**Check:** The Waveform menu shows "sine". Its first item, "off", is item number 0.

### Step 6: Build the volume control with line~

Volume is set in decibels (dB). Three objects turn a dB number into a smooth volume change:

- `dbtoa` (dB to amplitude) turns dB into a plain number from 0 to 1. For example, −20 dB becomes 0.1.
- `pack f 20` joins two numbers into one message. The left number is the new volume. The right number is the ramp time from the Ramp time box: how many milliseconds the change should take. It starts at 20. For example, `0.1 20` means "go to 0.1, and take 20 ms to get there". (The `f` means the first number can have decimals.)
- `line~` reads that message and slides smoothly to the new volume over that time.

1. Find the "TO DO (step 6)" comment, below `pack f 20`.
2. Click the comment once to select it.
3. Press Delete.
4. Point the mouse at the empty spot where the comment was.
5. Press N.
6. Type `line~`.
7. Click an empty part of the patch.
8. Connect the `loadbang` under the "Volume (dB) box" label to the `-20` message box.
9. Connect the `-20` message box to the Volume (dB) box.
10. Connect the Volume (dB) box to `dbtoa`.
11. Connect `dbtoa` to the **left** inlet of `pack f 20`.
12. Connect the `loadbang` under the "Ramp time box" label to the `20` message box.
13. Connect the `20` message box to the Ramp time box.
14. Connect the Ramp time box to the **right** inlet of `pack f 20`.
15. Connect `pack f 20` to the left inlet of `line~`.

![Section 4, VOLUME, in the finished patch: loadbang boxes, the Volume and Ramp time boxes, dbtoa, pack f 20 and line~ connected](images/step6-volume-section.jpg) Section 4 in the finished patch. The cord from `line~` runs down to section 5.

**Check:** Hover over the outlet of `line~`. It says it sends a signal.

### Step 7: Connect the output

`*~` (times) multiplies two signals. Here it multiplies the wave by the volume. `ezdac~` is the speaker button: it sends sound to your speakers.

All the objects for this step are in section 5, "5. OUTPUT", on the shaded background at the bottom of the patch. `*~ 0.` is at the top right of that section.

1. Connect the outlet of `selector~` to the **left** inlet of `*~ 0.`.
2. Connect the left outlet of `line~` to the **right** inlet of `*~ 0.`.
3. Connect the outlet of `*~ 0.` to the left inlet of `ezdac~`.
4. Connect the outlet of `*~ 0.` to the right inlet of `ezdac~`.
5. Connect the outlet of `*~ 0.` to the left inlet of `scope~`.
6. Connect the outlet of `*~ 0.` to the left inlet of `spectroscope~`.

![Section 5, OUTPUT, in the finished patch: *~ connected to both ezdac~ inlets, scope~ and spectroscope~](images/step7-output-section.jpg) Section 5 in the finished patch. Two cords come in from above (from `selector~` and `line~`). Four go out of `*~ 0.`.

**Check:** Two patch cords go **into** `*~ 0.`: one from `selector~` (left inlet) and one from `line~` (right inlet). Four patch cords come **out** of `*~ 0.`: two to `ezdac~`, one to `scope~` and one to `spectroscope~`. All six look striped, because they carry sound.

### Step 8: Test it and keep a copy

1. Turn your speakers or headphones down.
2. Lock the patch.
3. Click each of the five message boxes under a `loadbang`: `60`, `440`, `1`, `-20` and `20`. This sets the starting values. (When the patch opens next time, the `loadbang` objects do this for you.)
4. Click the speaker button (`ezdac~`, in section 5). Audio turns on.
5. Click a key on the keyboard. You hear a tone. Raise your speaker volume slowly if needed.
6. Click the Waveform menu and choose each wave in turn. Watch `scope~` change shape.
7. Change the Volume (dB) box from −20 to −30. The tone gets quieter without a click.
8. Click the Waveform menu and choose "off". The sound stops.
9. Unlock the patch.
10. Press Cmd-A (Mac) or Ctrl-A (Windows) to select everything.
11. Press Cmd-C or Ctrl-C to copy.
12. Open the tutor in your web browser and click **My patch**.
13. Click in the large text box and press Cmd-V (Mac) or Ctrl-V (Windows) to paste.
14. Click **Check my patch**.
15. Click **Save in this browser**.
16. Take a screenshot of your locked patch while it plays. On a Mac, press Cmd-Shift-4, then press Space and click the Max window. On Windows, press Windows-Shift-S.
17. If your copy of Max can save, choose **File → Save As** and save the patch too.

![The finished patch, locked, with audio on: scope~ shows a sine wave and spectroscope~ shows one peak](images/step8-finished-playing.jpg) The finished patch, locked, playing middle C as a sine wave at −20 dB. The speaker button is blue, `scope~` shows the wave, and `spectroscope~` shows a single peak.

**Check:** The tutor's patch check shows no red items.

If your copy of Max cannot save, reopen your patch with the tutor's **Download as .maxpat** button. You can also copy the patch text in the tutor, then choose **File → New From Clipboard** in Max.

## Part B: Write the spec sheet

A spec sheet (short for specification) is a plain description of what a tool does. It lists every control, its unit, its range and its starting value. A good spec sheet lets someone build the same tool without seeing your patch.

1. Open `spec-sheet-template.md`, or open the **Spec sheet** section of the tutor.
2. Fill in one row for each control in your patch.
3. Use your patch to find each value. For example, look at the Volume (dB) box's range, or the message box under `loadbang`.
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
| No sound when the Waveform menu shows "off" | Item 0 of the menu is "off" | Choose sine, sawtooth, square or triangle in the Waveform menu. |
| Notes are slightly out of tune, or the Hz box shows whole numbers | The Hz box is a `number` box | Replace it with a `flonum` (decimal number box). |
| Clicks when the volume changes | No `line~` ramp | Send the volume through `pack f 20` and `line~`. |
| You cannot move or connect objects | The patch is locked | Press Cmd-E or Ctrl-E. |
| The Volume (dB) box does nothing | `line~` goes into the left inlet of `*~` | Connect `line~` to the **right** inlet of `*~`. |

The tutor has more fixes, plus hints for every step.
