# Scoring a code change

Give the listener a phrase they can sing back. Keep a pulse under it. When
the code changes, let the listener hear what happened to the phrase before
adding a fill or moving the camera.

In [the lesson](../../audible-patterns/lesson.py), the eight-note theme is
F♯5 C♯5 A♯4 G♯4 F♯4 A♯4 C♯5 E♯5. [The mix](../../audible-patterns/music.py)
accents the first note by raising its gain. Count from step 0. In the
seven-note take, the lead returns to F♯5 at step 71 (17.75 seconds). The
half-time drum pattern starts at step 72. For a listening test, keep the
original drums and chord rhythm throughout. Can someone tap each return
of the high F♯?

## Try two solos, a drum switch and a duet

[Two parts, one downbeat](../../audible-patterns/README.md#two-parts-one-downbeat) stretches this sketch to 20 bars. Each solo gets four bars, the kits get two bars each and the duet gets four bars of alternating entries. The bass moves through D♯, B, F♯ and C♯ under the duet. At bar 17 the plucks move back one slot. Hold that rhythm for three bars and let the last chord ring through bar 20. At 48 fps the camera has 12 frames per eighth note.

The original eight-bar study takes 16 seconds at 120 quarter notes per
minute in 4/4. Count the eight slots in each bar from 0 through 7. Aim for
a mix that feels nostalgic in the solos and hopeful when the parts meet.

| Bars | Play | Show |
| --- | --- | --- |
| 1–2 | Play short bossa guitar chords on slots 0, 3 and 6. Put C♯5, A♯4 and E♯5 on top of successive F♯maj7 voicings. | Follow the three entries in order. |
| 3–4 | Hold a low D♯. Answer with high trap plucks F♯5, C♯5 and A♯4 on 1, 4 and 7. | Follow the second phrase as each pluck comes due. |
| 5–6 | Keep D♯ and add a quiet quarter-note kick. Play rim and shaker for one bar, then snare on beat 3 and rolling hats for one bar. | Hold on the drum selection. Compare the two patterns against identical beat marks. |
| 7–8 | Combine the kick, shaker and half-time snare. Bring both phrases back. Give the bass to D♯ alone. | Show both branches on the same playhead. Mark the first answer on slot 1. |

The duet spells **D♯m9**. F♯maj7 supplies F♯ A♯ C♯ E♯ above D♯.
Keep the guitar in the middle register under its top line. If the parts blur,
shorten the chords or thin the hats. Mute each part in turn and listen for
the space where its answer belonged.

## Compare two echoes in G flat major

Play [Whose echo is it?](../../audible-patterns/README.md#whose-echo-is-it) from 12 seconds and again from 28. Each passage gives the same accompaniment to a request for D♭. The [arrangement](../../audible-patterns/echo_music.py) restarts the drum noise and synth envelopes so only the ending changes.

| Listen from | Progression | Arrangement |
| --- | --- | --- |
| 0 s | G♭ – D♭ – E♭m – C♭ | Hold each chord for a bar. Reverse the guitar and repeat a short grain before the reply. |
| 8 s | E♭m7 – A♭m7 – D♭7 – G♭maj7 | Move through vi7, ii7, V7 and Imaj7 in half bars. Keep the upper notes close as the bass moves. |
| 12 s | E♭m – C♭ – G♭ – D♭ | Drive the comparison with four kicks per bar. Hold the last chord under the requested note. |
| 36 s | G♭maj7 – C♭m7 – F♭maj7 – G♭maj7 | Borrow the minor iv7 and flat VIImaj7. Return to the same chords at 60 seconds and leave the last reply open over the guitar. |

The synthesizer uses MIDI pitches. C♭ sounds like B and F♭ sounds like E here. The flat spellings show how the chords relate to G♭.

## Play the same delay pattern in two arrangements

[What did the average hide?](../../audible-patterns/README.md#what-did-the-average-hide) runs at 96 BPM. Keep the click, the four delays and the picture cues fixed when switching ensembles. Listen within one arrangement to isolate the timing change. Switching arrangements changes the melody, harmony, rhythm and timbre together.

| Arrangement | Four-note motif | First listening comparison | Later change |
| --- | --- | --- | --- |
| Dub | E4 B4 D5 F♯4 | Em9 → Cmaj7(♯11), with bass and offbeat chord echoes | Dmaj9 → A6/9 under double-time breaks, then Gmaj9 → E9 |
| Nylon | G4 D5 A4 B4 | G6/9 → Bm7, with guitar accents grouped 3 + 3 + 2 across eight eighth notes | Cmaj9 → Cm6/9, then F13 → Gmaj9 |

To try a new motif, copy a [mix](../../audible-patterns/delay_music.py) with `dataclasses.replace`. Keep four MIDI pitches and preserve the ensemble. The chord rows put the bass first. Register a new mix name in `MIXES` to render a separate pair of files.

At 10 seconds the second example begins. Beat three falls at 11.250 seconds. The note starts at 11.490 seconds, sample 551520 at 48 kHz. The first frame at or after that instant is frame 552 at 48 fps, counting from zero. Compare it with frame 551. At 30 seconds the same delay moves to beat two.

## Give the answer its own clock

In [the duet](../../audible-patterns/pair_music.py), accent beats one and four of a five-beat bar at 60 BPM. Play F4 A4 C5 E5 D5 over D minor, B♭, F, C and D minor. Answer each attack half a beat later with A3 D4 C4 B♭3 F3. Schedule that answer separately so it keeps its place even when the lead loses a note.

Keep the sawtooth roots short enough to leave space for the octave jumps. Thin out the drums as the strict check arrives. Bring the arpeggios in at 40 seconds when the last accent returns. At 65 seconds, repeat the backing for each [pairing choice](../../audible-patterns/pairing.py). The first two passes should sound identical. Listen for the answer alone at 75 seconds and the high D at 84 seconds.

## Keep the drums running through an empty verse

[Why did the second verse vanish?](../../audible-patterns/README.md#why-did-the-second-verse-vanish) gives the preview and player two bars each at 128 BPM in 4/4. [Python](../../audible-patterns/verses.py) finishes each read before the instrument plays the resulting string. A single note lands at the start of a pass. The player fits any remaining notes to the same pattern from its first slot.

[The score](../../audible-patterns/verse_music.py) starts with a swung garage beat. A filtered sawtooth bass jumps from root to fifth to octave. At 15 seconds, longer bass notes and a half-time trap rhythm leave room for A and C. The kick moves to every quarter note at 52.5 seconds. Keep this backing fixed through the ending change. At 75 seconds, the breakbeat continues even when the generator runs out. At 82.5 seconds, both readers get the saved phrase.

At 48 kHz each sixteenth lasts 5,625 samples. The final attack lands 26 sixteenths into a pass. Compare [the mallet and the score](../../.agents/skills/python-media-timing/references/cues.md#listen-for-an-absent-part) at the first frame after that attack. Accompaniment can hide a lost melody in a whole-mix check.

## Split the lead fader in 3/4

[Who muted the chorus?](../../audible-patterns/README.md#who-muted-the-chorus) plays four bars in five seconds at 144 quarter notes per minute. Each eighth note takes 10,000 samples at 48 kHz and ten frames at 48 fps. The piano roll leaves the melody in outline when its gain drops to zero.

[The arrangement](../../audible-patterns/chorus_music.py) puts the lead, its guitar double and its echoes on one track. A low synth and electric piano carry the bass on another. The drums and chords play underneath both. Listen for Amaj9, Emaj9, C♯m9 and B9 in the chorus. In the last phrase, A major turns to A minor before B9 resolves to E.

[The mixer](../../audible-patterns/chorus.py) saves gains and the result of the identity check when each scene starts. Later edits can change a shared dictionary while the earlier scenes keep their original sound. Compare the chorus at 70 and 75 seconds. Subtracting the first pass from the second before encoding should leave the lead track at the master gain.

## Let a tie switch the echo

[Which hit goes first?](../../audible-patterns/README.md#which-hit-goes-first) plays a half-time dub groove in 4/4 at 120 quarter notes per minute. Count straight through two bars. The snare lands on beats 3 and 7. A muted string doubles the horn over Cm9 and F9. A♭maj9 and G7♭9 lead back toward C minor.

[The queue](../../audible-patterns/ties.py) gives each strike its sound at the instant it plays. A later switch affects the next strike. [The score](../../audible-patterns/tie_music.py) spaces the returns a dotted sixteenth apart. Each 187.5 ms interval spans 9,000 samples at 48 kHz and nine frames at 48 fps. Smooth the noise and lower the pitch a little more on each return.

Play from 56 seconds. The dry hit lands at 57 seconds. At 61 seconds the same backing carries the same hit with its echo. Compare the returns starting at 61.1875 seconds. The second snare in each pass keeps its repeats. On mute, follow the gold number through the queue and the smaller dots after each strike.

## Keep the bass steady in 12/8

[Why did the drums drift?](../../audible-patterns/README.md#why-did-the-drums-drift) groups twelve eighth notes into four beats. At 96 dotted quarters per minute, a beat lasts 625 ms. At 48 fps that gives each beat 30 frames and each eighth note 10 frames. Count the lights from frames so the fractional milliseconds in each subdivision stay intact.

The [arrangement](../../audible-patterns/drift_music.py) doubles the bass attack an octave up on electric piano. A reed and muted guitar share the tune. Listen for G major turning to G minor before the return to D. At 40, 45 and 50 seconds, keep the same G and A backing. Move the kick, snare and their shuffle fills together according to the [Python schedule](../../audible-patterns/drift.py).

The two hands count live hits. The gold number on the timeline marks the hit under discussion. Hold its times beside the code for both bars so the viewer can compare them while the hands move.

## Play the saved revision in 6/8

[Who edited the old take?](../../audible-patterns/README.md#who-edited-the-old-take) uses Velvet at 80 dotted quarters per minute. Each bar has six eighth notes of 250 ms each. Count three plus three. Four bars fill each six-second scene.

[The score](../../audible-patterns/revision_music.py) gives each slot a pitch within the current chord. The tuples in [the take](../../audible-patterns/revisions.py) choose which slots play. The electric piano rolls through the chord tones. The shaker leans back, and the edited notes stay on the grid. A quiet plucked octave helps the bass carry on smaller speakers.

| Compare | Keep fixed | Listen for |
| --- | --- | --- |
| 12 and 18 seconds | A♭maj9, Cm9, Fm9, D♭maj9 | The new bass answers on slots four and six. |
| 24, 30 and 54 seconds | Fm9, D♭maj9, A♭maj9, E♭13sus4 | The unchecked save at 30 seconds loses the bass reply. The checked save at 54 seconds preserves the passage from 24 seconds. |
| 66 and 72 seconds | The same chorus with an extra layer of strings | Only the melody pickup enters, half a second into each bar. |

The cassette follows the saved revision. The two columns beside it in 4:5 trace recent bass and melody triggers. The center strip responds to the stereo mix. To check the retry, replay the earlier bar with the plain arrangement and compare the same slots.

## Merge the phrase in seven beats

[Which change survives?](../../audible-patterns/README.md#which-change-survives) groups seven quarter notes into two, two and three. At 120 quarter notes per minute each bar lasts 3.5 seconds. The kick marks the start of each group. Muted strings answer the lead between beats. Each scene plays two bars.

Keep the same [backing](../../audible-patterns/change_music.py) under the three choices for beat five. At 58 seconds the second edit wins with G5. At 65 seconds the first wins with C5. At 72 seconds the tuple carries both notes. Compare these moments with the plain piano take. The additional voices enter on the same sample.

[The lesson](../../audible-patterns/changes.py) stores the key order separately from the seven playback slots. Iterating the dictionary gives insertion order. Reading each beat in sequence preserves the rests and puts the notes in time order.

## Hear a shallow copy in five beats

[Which notes belong together?](../../audible-patterns/README.md#which-notes-belong-together) gives each track a bar of 5/4 at 120 quarter notes per minute. Count three beats for the first chord and two for the second. The records play in turn. The green cables show who uses the first chord and the pink cables show who uses the ending.

- At 20.5 and 23 seconds both tracks play E-flat. At 45.5 seconds the first plays E. At 48 seconds the second answers with E-flat.
- At 62.25 and 64.75 seconds listen for F. Appending MIDI note 65 fills the last eighth of each bar.
- [Capture the references](../../audible-patterns/chords.py) while the lists are live. Record the result of `is` before freezing each track as tuples. Those snapshots let the film replay an earlier edit after the next one changes a list.

[Halo in 5/4](../../audible-patterns/chord_music.py) layers a plucked octave over the reed and keys. Leave E and E-flat out of the pad so the lead supplies the third. The kick accents beats one and four. A high string answers between the slower notes. Keep the backing fixed across each edit. Use the plain take to check the last eighth against the preceding rest in the earlier version.

## Put the delay on the drums

For [the breakbeat cut](../../audible-patterns/README.md#play-the-breakbeat-version), give the hook its own clock. The bass and keys move from B minor to G, then D to A. E minor and F♯ minor lead into a new section. Reuse the same two-bar phrase when the calls trade places. Keep the pitched instruments at a fixed gain so moving the kick changes only the drum part.

[The hit list](../../audible-patterns/breakbeat.py) drives both the drum audio and the moving grid. Retain simultaneous hits. At 32.5 seconds the extra kick and the snare share a timestamp. The gold hits follow Python. The colored hits keep the groove.

## One grid, two meters

[Does the order matter?](../../audible-patterns/README.md#does-the-order-matter) keeps the edited note centered and gives the accompaniment most of the stereo width. Choose a sound by listening for the second note against the click. The [arrangements](../../audible-patterns/arrangements.py) carry the motifs and voicings. The [mixer](../../audible-patterns/order_music.py) turns them into sound.

| Choice | Pulse and motif | Sound and harmony |
| --- | --- | --- |
| Halo, the pilot default | 4/4 at 120 quarter notes per minute. F♯4 E5 A4 B4 A4. | A half-time snare, detuned pads and a short synthesized reed with vowel-like harmonics. Dadd9 alternates with A/C♯ at the opening. Bm7(add11) and Gmaj9 back the first swap. |
| Velvet | 6/8 at 80 dotted quarters per minute. E♭4 C5 G4 F4. | Electric piano, muted strings and a loose shaker. A♭maj9, Cm9 and Fm9 open the phrase. D♭maj9 resolves to A♭6/9 at the close. |
| Plain, available in either meter | Keep the chosen motif, pitch register and timing. | The existing electric piano, bass and click carry the comparison. Use this take to check an onset that feels buried. |

**What to keep across future scores.** Start with a soft attack, one clear melody and a pulse a listener can tap. Give the chords more space than the edited note. Keep the timing cue dry. Audition one effect at a time before choosing a default.

**What to vary.** Halo changes the strength of individual harmonics four or eight times per second. Kick events briefly lower the backing gain. Two delayed copies of the accompaniment trade sides. Velvet groups the same eighth notes in threes and puts the shaker’s second subdivision 57.5% of the way through each eighth. The click and the edited note keep their written times. The voices use synthesis throughout.

**Replay the comparison.** Two bars of Halo take four seconds. Three bars of Velvet take four and a half. Listen within the same meter to judge a timing edit. Use [audition-a-palette](../../.agents/skills/audition-a-palette/SKILL.md) to compare a fuller mix with its plain version. Keep the plain version available when a listener prefers it.

## Nine arrangements to audition

These are starting points for separate takes. BPM counts quarter notes in
simple meters and dotted quarters in 6/8 and 12/8. For a shared passage,
arrange both parts at one tempo. F♯ major and D♯ natural minor share seven
notes. Try changing the bass first to hear the shift in focus.

### Bossa nova · 2/4 or 4/4 · 124–132 BPM

Build a nylon guitar or electric piano vamp around F♯maj7. Repeat the
syncopated figure above, then take the bridge to Bmaj7 and G♯m7. Leave a
beat of space in the bass. Slide through C♯7(♯5) back to F♯maj9 for the tag.
Keep the shaker steady as a Composite repeats a phrase.

### Deep or ambient trap · 4/4 · 120–140 BPM, felt at 60–70

Start with a pad. Answer D♯m9 plucks with a sliding 808 bass and a snare
on 3. As a bounded queue fills, tighten a hat roll from sixteenths to
thirty-seconds. Cut the drums for one beat, land the sub on the next
downbeat, then strip back to the pad.

### Lo-fi chillhop · swung 4/4 · 75–85 BPM

Fade from tape hiss into a soft kick and bell-like G♯m7 electric piano.
Delay each offbeat eighth. Answer on F♯maj7 with a ninth above
the chord. Close the low-pass filter for a loop back or pitch down into a
tape stop. Swap swing and quantization decorators and listen for the late notes.

### Dream pop or shoegaze · 4/4 or 6/8 · 100–120 BPM

Pick B D♯ F♯ A♯ through a chorus effect. Double the line an octave up
as a Visitor reaches a second branch. Open into a full chorus on F♯maj7,
swell through the bridge and leave a long reverb tail. The E♯ in F♯maj7
raises the fourth of B major for a moment.

### UK garage or 2-step · 4/4 · 128–134 BPM

Slice a D♯ minor hook into short answers over shuffled hats. Keep snares on
2 and 4. Let the groove state skip a kick and place the next one offbeat.
Break down to F♯ major stabs, leave a bar empty and bring the bass back.
Try a rewind when the phrase index resets.

### Neo-soul · 4/4 or 12/8 · 80–95 BPM

Hold a C♯ bass under a C♯ Mixolydian call that leans on B natural. Play
the keys just behind the beat. Walk the bass up chromatically into a fuller
F♯ major chorus. Keep the rimshots and keyboard sound fixed as two melody
strategies answer the call on successive turnarounds.

### Synthwave or retrowave · 4/4 · 105–124 BPM

Loop D♯ F♯ A♯ C♯ in sixteenths over octave bass. Build a snare roll and
open the filter into Bmaj7 and C♯ major. Let a Factory supply a detuned saw
lead, wide pads and gated snare for the chorus. Duck the pads on each kick.
End on the original arpeggio.

### Post-rock or ambient guitar · 4/4, 6/8 or 5/4 · 70–110 BPM

Over F♯, raise the fourth from B to **B♯** for F♯ Lydian. Keep E♯.
Swell through F♯ G♯ B♯ C♯ on clean guitar. Queue the figure to return two
bars later under a higher line. Build to a peak, then cut back to a single
delayed chime.

### Dub or dub techno · 4/4 · 115–126 BPM

Strike a short G♯ minor chord offbeat, then answer in D♯ minor over deep
bass. Have an Observer send just the last chord to a tape echo. Mute bass
and kick, let the echoes decay through spring reverb, then bring the groove
back. Unsubscribe and repeat to hear the dry ending.

## Keep the count audible

- At 120 BPM in 4/4 a beat lasts 500 ms, an eighth 250 ms and a sixteenth
  125 ms. Here half-time puts the snare on beat 3 once per bar. The tempo stays
  fixed. For double-time, double the rate of the backbeat.
- For compound time, group eighths in threes. **6/8 has two** dotted-quarter
  beats and **12/8 has four**. Match a dotted quarter to the old quarter and
  two bars of 6/8 or one of 12/8 fit a bar of 4/4.
- For a meter change, move the downbeat. Try 5/4 grouped 3 + 2 or 7/8 grouped
  2 + 2 + 3. For a polyrhythm, space three hits evenly against four in the
  same span. For polymeter, give two parts their own recurring bar accents.
  In the lesson the melody cycles every seven eighths over eight steady slots.
  Their starts meet again after 56 steps, at the return to eight notes.
- At a new tempo, compute each onset from its absolute beat offset within the
  section. Add `beats * 60 / BPM` seconds to the section start. Round that
  position separately to a sample and a frame. The lesson's 12,000 samples
  and six frames per eighth are exact at 120 BPM, 48 kHz and 24 fps. At
  124 BPM, repeating a rounded step would drift.

## Give one control a sound

The current `tone()` shapes a phase-modulated sine and a fading upper
partial with an attack, exponential decay and final fade. For another
voice, compare the same phrase at matched loudness.

| Source | What to listen for |
| --- | --- |
| Sine or triangle | A sine has one frequency. A triangle adds odd harmonics whose amplitudes fall as 1/n² for harmonic number n. Try both on the bass. |
| Sawtooth | Odd and even harmonics fall as 1/n. Open a low-pass filter to bring out the lead. |
| Square or pulse | A square wave at 50% duty cycle has only odd harmonics. Vary the pulse width away from 50% to introduce even harmonics and change the tone. |
| White or pink noise | White noise has equal power per hertz, pink per octave. Shape a short burst for a hat or fade it in for a riser. |

These are ideal spectra. Band-limit bright oscillators to keep harmonics
above half the sample rate from folding back as false pitches. Detune two voices
by +5 and −5 cents and listen for beating. Check the sum in mono for cancellation.
When pitch glides, advance phase by `2 * pi * frequency / sample_rate` radians per
sample so the wave continues smoothly.

**Shape a note.** An ADSR envelope rises during attack, decays to a sustain
level while the key stays down and releases from its current level at key-up.
Try a pluck with 5 ms attack, 100 ms decay, 0.1 sustain and 60 ms release.
For a swell try 400 ms, 250 ms, 0.8 and 800 ms. Give the filter a shorter
envelope to soften the tone while the note still rings.

**Show the control.** Use a stream of numbers like a control voltage. For
a queue with positive capacity, set `x = depth / capacity`. Sweep a low-pass
cutoff from 500 to 4,000 Hz with `500 * 2 ** (3 * x)`. Smooth the steps
over 10 ms and show the depth beside the cutoff. For one octave of
pitch movement, use `base_hz * 2 ** x`. Try a low-frequency oscillator
(LFO) at 0.2 Hz on pan or 5 Hz on pitch for vibrato. Test each separately.

Play the encoded passage with the picture hidden. Ask where the change
happened. Replay with sound muted and ask which operation caused it. If the
answers diverge, check the cue, its audible attack and the adjacent frames
before changing the arrangement.
