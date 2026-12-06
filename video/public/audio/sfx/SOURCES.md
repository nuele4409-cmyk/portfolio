# Sound effects

Every file in this folder is synthesised by `scripts/make-sfx.mjs` (run `npm run sfx`).
No recordings or third-party samples are used, so there is nothing to license: treat them as CC0.

| File | What it is | How it's made |
| --- | --- | --- |
| whoosh.wav | soft transition whoosh (0.5s) | white noise through a band-pass sweeping 350 Hz → ~2.9 kHz, panned left to right |
| click.wav | cursor click, press + release | two high-passed noise taps with short damped sines (2.6 / 3.4 kHz) |
| rustle.wav | paper rustle for page turns | 70 band-passed noise grains over a soft filtered-noise bed |
| pencil.wav | pencil scratch for handwritten labels | high band-passed noise in a stroke rhythm, plus grit impulses |
| pencil-tick.wav | short pencil scratch for checkbox ticks | as pencil.wav, 0.28s |
| thud.wav | rubber-stamp slam | 48 Hz sine with a pitch drop, low-passed thump and a band-passed paper slap |
| tick.wav | soft tick for number count-ups | 1.85 kHz sine + octave, 9 ms decay |
