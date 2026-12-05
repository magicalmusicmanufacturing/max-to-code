# Spec sheet: Tone generator

A spec sheet (specification) describes what a tool does in plain words. Fill it in from your finished Max patch. When it is done, someone could build the same tool without seeing your patch. That is exactly what an AI tool will do in Part C.

You can also fill in this sheet in the tutor (**Spec sheet** section). The tutor turns it into a prompt for you.

**Name:** ____________________ **Date:** ____________

## 1. What the tool does

In one or two sentences, say what the tool does and who it is for.

> Example start: "A web page that plays one steady tone. The player picks …"

______________________________________________________________________

______________________________________________________________________

## 2. Controls

One row per control. The first row is done for you.

- **Unit**: what the number measures, such as Hz, dB, ms or "MIDI note number".
- **Range**: the lowest and highest allowed values.
- **Default**: the value when the tool starts.
- **Max object**: the object in your patch that holds or uses this value.
- **On the web page**: what the control should look like, such as a slider, a menu, a number field or keyboard buttons.

| Parameter | Unit | Range | Default | Max object | On the web page |
|-----------|------|-------|---------|------------|-----------------|
| Note | MIDI note number (whole number) | 0 to 127 | 60 | `kslider`, `number` | On-screen keyboard and a number field |
| Frequency | | | | | |
| Waveform | | | | | |
| Volume (gain) | | | | | |
| Volume ramp time | | | | | |
| Reference pitch (A4) | | | | | |

## 3. How the sound is made

Describe the path of the sound, from the note to the speakers, in your own words. Use your patch as a guide.

______________________________________________________________________

______________________________________________________________________

## 4. Rules the tool must follow

Tick each rule you want, and add your own.

- [ ] The frequency is worked out from the note number and the reference pitch.
- [ ] Waveform choice 0 (or "off") is silence.
- [ ] Volume changes glide over the ramp time, so there are no clicks.
- [ ] The frequency is shown in Hz with two decimal places.
- [ ] ______________________________________________
- [ ] ______________________________________________

## 5. Safety

- [ ] Volume starts at −20 dB.
- [ ] Volume changes are always ramped.
- [ ] Sound only starts after a Start Audio button is clicked.
- [ ] The page shows a short headphone warning.

## 6. Display

What should the page show besides the controls? (For example: a picture of the wave, like `scope~`.)

______________________________________________________________________

## 7. Technical limits

- [ ] One HTML file that opens in a web browser.
- [ ] No extra software to install.
- [ ] Works on a phone as well as a computer.
- [ ] ______________________________________________
