# Audible Patterns

Watch Python play a phrase, predict the next note and change the code to hear your prediction. Run the commands from `audible-patterns/` with Python 3.12. The lesson tests use the standard library. [uv](https://docs.astral.sh/uv/) prepares an isolated environment for each render.

## Why did the duet end early?

Listen for the high D on beat five. Remove one accent and the lead stops at E. The second instrument answers on all five beats. Follow the notes and accents down to the calls Python makes to `play()`.

```sh
python3 -B -m unittest test_pairing
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_pairing.py renders
```

Open `renders/why-did-the-duet-end-early.mp4` or the `-4x5` cut. Add `--plain` after `renders` to hear just the keys and reed. The [Python on screen](pairing.py) records each call to `play()`. The [mix](pair_music.py) plays those calls back one beat apart.

| Start | What reaches the lead |
| --- | --- |
| 65 s | Ordinary `zip` yields four complete pairs and stops. |
| 70 s | `strict=True` yields the same four pairs. Asking for the fifth raises `ValueError`. The first four calls still stand. |
| 75 s | Building a tuple from the strict iterator catches the mismatch before the first call. The answering part plays alone. |
| 80 s | The loop follows the notes. `next(levels, 1)` gives D a soft accent when the accents run out. |

Try adding a sixth accent. Which version reports it?

```python
from pairing import checked, defaults, record

for method in (checked, defaults):
    take = record(method, "FACED", (2, 1, 1, 2, 1, 2))
    print(take.notes, take.mismatch)
```

Use [strict pairing](https://docs.python.org/3/library/functions.html#zip) when every note needs exactly one accent. For a short score, you can afford to store the pairs before committing to a take. When accents are optional, let the notes set the length. The sixth accent stays unused. [zip_longest](https://docs.python.org/3/library/itertools.html#itertools.zip_longest) would produce a sixth pair with a placeholder for the note.

## Why did the second verse vanish?

The preview plays the melody. The player gets an empty string. Follow the highlighted Python line to see who read the notes first.

```sh
python3 -B -m unittest test_verses
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_verses.py renders
```

Open `renders/why-did-the-second-verse-vanish.mp4` or `renders/why-did-the-second-verse-vanish-4x5.mp4`. Append `--plain` to isolate the mallets and drum pulse. Each pass plays the string that Python produced. An empty string leaves the drums playing alone in the plain mix.

| Start | What to listen for |
| --- | --- |
| 0 s | The preview reads the entire generator. At 3.75 seconds the player has no notes left. |
| 15 s | Each call to `next()` takes one note. The preview gets A. The player gets C. |
| 30 s | Calling `iter()` on a generator returns that same generator at its current position. |
| 37.5 s | A new generator reads the list from the beginning. At 45 seconds, try the same approach with a shared iterator as the input. |
| 60 s | Change the ending after preview. A fresh pass reads F. At 67.5 seconds the saved tuple keeps A through the same edit. |

### Which version should the player hear?

Try both calls with a new list. Each changes the last note in its input.

```python
from verses import live_edit, saved_edit

print(live_edit(list("ACDA")))   # ('ACDA', 'ACDF')
print(saved_edit(list("ACDA")))  # ('ACDA', 'ACDA')
```

Use [a new traversal](verses.py) when the latest edit should play. Save the short phrase before preview when the player needs the same take. Here the tuple holds strings. For mutable notes, [decide which fields to preserve](../.agents/skills/python-decision-and-data-design/references/replay.md).

## Who muted the chorus?

Turn down the melody for a bass solo. Switch back to the original mix. Why is the melody still missing?

```sh
python3 -B -m unittest test_chorus
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_chorus.py renders
```

Open `renders/who-muted-the-chorus.mp4` or `renders/who-muted-the-chorus-4x5.mp4`. Append `--plain` to isolate the melody and bass. The full arrangement keeps the drums and chords on a separate backing track.

| Start | Follow the pink cables |
| --- | --- |
| 10 s | `solo = chorus.copy()` makes a new outer dictionary. Both mixes still use the same lead settings. |
| 20 s | Muting the lead in the solo also mutes the chorus. Listen for the missing melody at 25 seconds. |
| 40 s | [The Python](chorus.py) copies the lead settings before the next edit. The settings have equal values (`==`) and separate identities (`is` returns `False`). |
| 55 s | Mute the solo lead again. At 60 seconds the melody comes back with the chorus. |
| 70 s | Compare both edits over the same backing. The extra line at 75 seconds gives the solo its own lead fader. |

### Predict what happens to the bass

```python
from chorus import new_mix

chorus = new_mix()
solo = chorus.copy()
solo["lead"] = solo["lead"].copy()
solo["bass"]["gain"] = 0
print(chorus["bass"]["gain"])
```

The bass settings still share a dictionary, so Python prints `0`. Give the solo its own bass settings before changing the gain. Try the same check with a list of effects inside a channel. A [shallow copy](https://docs.python.org/3/library/copy.html) of that channel will still refer to the original list.

## Which hit goes first?

Queue two commands for beat 3. One switches on an echo. The other plays the snare. Which sound reaches the listener?

```sh
python3 -B -m unittest test_ties
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_ties.py renders
```

Open `renders/which-hit-goes-first.mp4` or `renders/which-hit-goes-first-4x5.mp4`. Append `--plain` to hear the bass pulse, kick and snare. Each pass starts with a dry snare. Count beats 1 through 8 across two bars.

| Start | What to listen for |
| --- | --- |
| 56 s | [Python](ties.py) compares the tuples by beat, then by action name. On beat 3, `"hit"` sorts before `"switch"`. The snare plays once. |
| 60 s | Put the arrival number between the beat and the name. The switch arrived first, so the snare echoes. |
| 64 s | Reverse the arrivals. Beat 3 plays dry again. Beat 7 still echoes. |
| 72 s | Queue beat 7 first. The heap still gives both beat 3 events priority. |

### Predict the order

Run this in Python. Move the last event to the front. Which pair changes places when you call `by_arrival`?

```python
from ties import by_arrival, by_name, play

events = [(7, "hit"), (3, "hit"), (3, "switch")]
for schedule in (by_name, by_arrival):
    order = list(schedule(events))
    print(order, play(order))
```

The lower row shows the order of successive [heap pops](https://docs.python.org/3/library/heapq.html#priority-queue-implementation-notes). The heap guarantees the smallest item at the root. The rest of its list can be out of order. This example numbers a single batch. For a queue that stays open, keep the counter with the queue so later batches get fresh numbers.

## Why did the drums drift?

Listen for the last snare in each two-bar phrase. The bass keeps a steady pulse. The [Python loop](drift.py) spends 25 ms preparing each drum hit. When should it start counting the next beat?

```sh
python3 -B -m unittest test_drift
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_drift.py renders
```

Open `renders/why-did-the-drums-drift.mp4` or `renders/why-did-the-drums-drift-4x5.mp4`. Append `--plain` to the render command to isolate the bass pulse, kick and snare. Each five-second phrase starts its simulated clock at zero.

| Start | What to listen for |
| --- | --- |
| 40 s | After each job, `relative` waits a full 625 ms. Seven jobs push the last snare 175 ms behind the bass. |
| 45 s | `fixed` counts from the first hit. Each job leaves 600 ms to wait. The snare lands with the bass. |
| 50 s | One job takes 800 ms. The fourth hit plays as soon as it’s ready, 175 ms late. The next job leaves 425 ms to wait. Hit five lands on time. |

### How much time is left for hit four?

Try this in Python. Two long jobs push the third hit to 1400 ms. The fourth hit is due at 1875 ms. How much work can the loop finish in time? Change the last value from 475 to 476 and compare the last two timestamps in each list.

```python
from drift import fixed

print(fixed([800, 600, 475]))
```

## Who edited the old take?

Listen for the bass on slots four and six. Editor A added those notes. Editor B changes the melody from an earlier copy. [Run the Python](revisions.py) to hear what happens when B saves the whole take.

```sh
python3 -B -m unittest test_revisions
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_revisions.py renders
```

Open `renders/who-edited-the-old-take.mp4` or `renders/who-edited-the-old-take-4x5.mp4`. Append `--plain` to hear the same changes with bass, piano and clicks. The cassette plays the saved take. The Python panel shows the draft under discussion.

| Start | What changes |
| --- | --- |
| 18 s | A saves the new bass line as revision 2. |
| 30 s | B saves the old bass with the new melody. The revision number goes up and A’s two extra notes disappear. This is a lost update. |
| 42 s | Replay from revision 2. Both editors can work independently. At save time, Python checks whether the draft started from the current revision. This is optimistic concurrency. |
| 54 s | The draft started at revision 1. The save returns `False`. A’s bass plays and B still has the draft. |
| 72 s | The original and current melodies matched, so B could carry just the melody edit onto revision 2. The save succeeds and both parts play. |
| 78 s | Another submission of that draft finds revision 3. The saved take stays intact. |

### Try a competing melody

Run these lines from `audible-patterns/`. Both editors changed the same part this time.

```python
from dataclasses import replace
from revisions import Deck, Take, reapply, save

first = Take(1, (1,), (2, 5))
deck = Deck(first)
draft = replace(first, lead=(2, 3, 5))
save(deck, replace(first, lead=(3, 6)))
reapply(first, deck.live, draft)
```

The final call raises `ValueError("Compare melodies")`. Compare the two melodies before choosing which one to keep. A fresh revision check at save time also catches an edit that arrived while you were choosing.

The [lock](revisions.py) covers the comparison and replacement for callers using the same deck in one Python process. The film replays a specific order of edits. The [score](../planning/audible-patterns/score.md#play-the-saved-revision-in-68) uses the accepted snapshots to recreate that order.

## Which change survives?

Two edits use the same part name. [Run the lesson](changes.py) to hear which notes survive when Python merges the parts by name, then by beat.

```sh
python3 -B -m unittest test_changes
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_changes.py renders
```

Open `renders/which-change-survives.mp4` or `renders/which-change-survives-4x5.mp4`. Add `--plain` to the command to hear the same edits over bass and clicks. Each row covers seven beats. The gold row plays the result.

| Start | Follow the code | Listen for |
| --- | --- | --- |
| 21 s | `mix.update(b)` replaces the value at `"lead"`. | A’s notes on beats two and five drop out. |
| 35 s | `left \| right` combines the inner dictionaries. | All four notes return in beat order. |
| 49 s | B adds a note after the merge. | The existing result still plays C on beat five. |
| 56 s | Reverse the operands at 63 seconds. | The value on the right wins. Beat five changes from G to C. |
| 70 s | Store both pitches in a tuple. | C and G sound together. |

### Try a different collision

```python
from changes import duet

left = {2: 69, 5: 72}
right = {2: 76, 7: 74}
print((left | right)[2])
print((right | left)[2])
print(duet(left, right)[2])
```

The bar now opens with a different choice on beat two. The [score](../planning/audible-patterns/score.md#merge-the-phrase-in-seven-beats) explains how to compare the results against a steady rhythm.

## Which notes belong together?

Lower E to E-flat in one track. Why do both tracks change? Run [the Python](chords.py) and follow the cables to the lists each track uses.

```sh
python3 -B -m unittest test_chords
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_chords.py renders
```

Open `renders/which-notes-belong-together.mp4` or `renders/which-notes-belong-together-4x5.mp4`. Halo plays by default. Append `--plain` to the command for the same notes on electric piano with bass and clicks.

| Start | Follow the Python | Listen for |
| --- | --- | --- |
| 15 s | `take = base.copy()` gives each track a separate outer list. Both still point to the same first chord. | Both bars start with C, E, G. At 20 s the middle note drops to E-flat in both bars. |
| 35 s | `take[0] = take[0].copy()` gives the second track a separate first chord. The lists still compare equal. | At 45 s the same edit leaves E in the first bar and plays E-flat in the second. |
| 55 s | Predict what `take[1].append(65)` will do. Follow the pink cables. | At 60 s both endings gain F on the last eighth note. |

Try adding `take[1] = take[1].copy()` just before the append in a Python session. Compare `base[1]` with `take[1]`. Which track keeps the shorter ending?

## Does the order matter?

Move a note to the nearest grid mark, then delay it by 100 milliseconds. Reverse those calls. Will the note always play earlier?

```sh
python3 -B -m unittest test_order
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_order.py renders
```

Open `renders/does-the-order-matter.mp4` or `renders/does-the-order-matter-4x5.mp4`. The gold dot marks the second note. Read the rack from left to right on desktop and from top to bottom in 4:5.

| Listen for | Halo · 4/4 | Velvet · 6/8 |
| --- | --- | --- |
| Start at 460 ms. The swap moves the note from 600 to 500 ms. | 12 and 16 s | 13.5 and 18 s |
| Follow each return value through the tuple of functions. | 28 and 32 s | 31.5 and 36 s |
| Start at 560 ms. The same swap moves the note from 600 to 750 ms. | 44 and 48 s | 49.5 and 54 s |

The [arrangements](../planning/audible-patterns/score.md#one-grid-two-meters) share a 250 ms grid. Append `--mix velvet` to the render command for electric piano in 6/8. Add `--plain` to either arrangement for the same motif with keys, bass and clicks. The renderer gives each version a separate filename.

### Play the breakbeat version

Follow the gold hits across the drum grid. The [song](breakbeat_music.py) repeats the same two bars under each pair of calls. Listen for the snare at 12 and 16 seconds, the extra kick at 28 and 32, and the hi-hat fill at 44 and 48.

```sh
python3 -B -m unittest test_breakbeat
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_breakbeat.py renders
```

Open `does-the-order-matter-breakbeat.mp4` or its `-4x5` companion in `renders/`. At 56 seconds [the roll](breakbeat.py) starts at 600 ms and calls `delay()` three more times. At 60 seconds the first hit lands at 500 ms. The other hits move with it. Compare the two rolls in a Python session.

```python
from breakbeat import roll
from order import delay, snap

print(roll(delay(snap(460))))  # (600, 700, 800, 900)
print(roll(snap(delay(460))))  # (500, 600, 700, 800)
```

### Find the point where the result flips

```python
from order import delay, snap, trace

for start in (524, 525):
    print(trace(start, (snap, delay)))
    print(trace(start, (delay, snap)))
```

The [Python loop](order.py) passes each return value to the next function. Delay first and the two inputs become 624 and 625. The second lands exactly halfway between 500 and 750. Our rule rounds ties to the later mark.

## What did the average hide?

Listen from **5 seconds** and again from **10 seconds**. In the first take every note trails the click by 60 milliseconds. In the second, one note takes the entire 240 ms. Which beat was it?

```sh
python3 -B -m unittest test_delays
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_delays.py renders
```

Open `renders/what-did-the-average-hide.mp4` or `renders/what-did-the-average-hide-4x5.mp4`. Add `--mix nylon` after `renders` for a second melody with nylon strings and hand percussion. The alternate filenames end in `-nylon.mp4` and `-nylon-4x5.mp4`.

The squares mark the clicks. The circles mark the notes. Each block in the chart represents 60 ms. The dashed line marks the mean.

| Listen from | What to try |
| --- | --- |
| 20 seconds | Compare the longest wait with the mean. The third note lands 240 ms late. |
| 30 seconds | Follow the same gap to beat two. The mean and maximum both stay the same. |
| 40 seconds | Predict which beat `index()` returns when two delays tie. |
| 45 seconds | Follow `enumerate(delays, 1)` through the phrase. Python keeps beats two and four. |

### Move the wait

Keep the total at 240 ms. Try two different ways to split it. Which beats would you inspect first?

```python
from statistics import mean
from delays import peaks

for delays in [(120, 0, 120, 0), (80, 80, 80, 0)]:
    print(mean(delays), max(delays), peaks(delays))
```

The [Python lesson](delays.py) preserves each delay’s position in a tuple. The [score](delay_music.py) and [animation](delay_picture.py) read the same start times. For a slow request in a service, keep the request ID and elapsed time together. The mean describes the group. An ID gives you a way to find the trace for an individual wait.

## Which take wins?

Listen to A at **8 seconds** and B at **12 seconds**. Would you keep the right note a little late or a different note right on the beat?

```sh
python3 -B -m unittest test_takes
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_takes.py renders
```

Open `renders/which-take-wins.mp4` or `renders/which-take-wins-4x5.mp4`. The inner diamonds mark the target. The outer circles show the take you hear. Each slot lasts a quarter second.

| Play from | What changes | Result |
| --- | --- | --- |
| 32 seconds | Give each pitch match two points and each timing match one. | A leads 11 to 10. |
| 36 seconds | Swap the weights. The audio repeats exactly. | B leads 11 to 10. |
| 44 seconds | Give each match one point. | Both score 7. Python keeps both names. |
| 52 seconds | Give timing double weight again. At 56 seconds, move A’s C from slot 5 to slot 4. | A gains two points and wins 12 to 11. |

### Try your own scoring rule

What happens if you give timing all the weight? Predict the result once with the original A and once with the earlier C.

```python
from takes import A, FIXED, leaders, totals

for take in (A, FIXED):
    points = totals(0, 1, take)
    print(points, leaders(points))
```

The [Python scorer](takes.py) compares the notes in order. It pairs the third pitch with the third pitch, then checks their start slots separately. With `zip(strict=True)`, a missing note raises an error instead of silently shortening the comparison.

The [record and tiles](take_picture.py) and the [music](take_music.py) use the same note and slot tuples. The score measures exact agreement with that grid. If you like the syncopation in A, try making its rhythm the target. Which take would you keep then?

## Are we going in circles?

Start with D F A E. Move the first two notes to the end. Can you ever get E D F A that way?

```sh
python3 -B -m unittest test_circles
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_circles.py renders
```

Open `renders/are-we-going-in-circles.mp4` or `renders/are-we-going-in-circles-4x5.mp4`. Listen for the first note of each bar. The pointer marks the start of the phrase. The bright pad marks the note playing now.

| Play from | Change | Listen for |
| --- | --- | --- |
| 8 seconds | Move two notes per edit | D, then A, then D again at 16 seconds. The whole phrase repeats. |
| 28 seconds | Move one note per edit, with two edits available | D, then F, then A. The last edit uses up the budget. |
| 40 seconds | Allow one more edit | E lands on beat one at 52 seconds. The last allowed edit reached the goal. |

### Can you reach E in one edit?

Try a step of three. Then change it to two and give the loop ten edits. Predict how many calls to `rotate` will actually run.

```python
from circles import START, revise

for check in revise(START, step=3, limit=1):
    print(check.notes, check.action, check.left)
```

The [Python loop](circles.py) keeps a set of phrases it has already rotated. The step and goal stay fixed during each run. Seeing the same phrase again means another rotation would repeat an earlier result. A separate list records the order so the [sequencer](circle_picture.py) can show both visits.

In an agent loop, ask what determines the next tool result. If the step can change, include it in the state you compare. If a tool reads changing data, the same arguments can produce a fresh result. Give the run a call limit and check the result of the last call before stopping. This film uses a local Python function for each edit.

The [score](circle_music.py) plays each phrase twice. Replaying a bar uses the recorded notes and costs zero additional edits.

## Who gets the next beat?

The keyboard part has six notes and the horn part has two. Both are ready when the music starts. Who gets beat two?

```sh
python3 -B -m unittest test_beat
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_beat.py renders
```

Open `renders/who-gets-the-next-beat.mp4` or `renders/who-gets-the-next-beat-4x5.mp4`. Play from **12 seconds** and again from **28 seconds**. Each take gives one note half a second. The backing repeats exactly. Listen for the horn’s high E or watch for its gold tile.

| Take | First horn note | Second keyboard note |
| --- | --- | --- |
| One shared queue, first in, first out | Beat 7, after 3 seconds | Beat 2 |
| One turn per active part, round robin | Beat 2, after half a second | Beat 3 |

The [Python scheduler](beat.py) uses a `deque`, a queue that supports adding and removing items at either end. In the first take, `popleft()` takes the next note. In the second, it takes a name from `ready`, then a note from that part’s queue. If the part has another note, `append()` puts its name at the back.

### Give the bell the first turn

At 48 seconds the bell joins. Predict who gets beat four. Then move the bell to the front of the dictionary and try again.

```python
from beat import rotate

parts = {"Keys": "DABD", "Horn": "ED", "Bell": "BA"}
for beat, strike in enumerate(rotate(parts), start=1):
    print(beat, strike.player, strike.note, strike.ready)
```

Each queue preserves the order of its notes. The dictionary supplies the initial turn order. In the film, the horn finishes on beat five and the bell on six. The keys can take both remaining beats.

A team can use the same rotation to share a worker across queues. Here every turn costs one beat. If one team’s jobs take longer, equal turns can still give that team more worker time. Measure the wait before a job starts and the time it occupies the worker separately.

The [score](beat_music.py) and [stage](beat_picture.py) read the same sequence of strikes. The screen keeps a copy of the ready names after each turn so you can pause and predict the next instrument.

## Whose echo is it?

Ask for B♭–A♭ with a G♭ ending. Keep the opening and ask for D♭. Why does the echo still land on G♭?

```sh
python3 -B -m unittest test_echo
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_echo.py renders
```

Open `renders/whose-echo-is-it.mp4` or `renders/whose-echo-is-it-4x5.mp4`. Compare the replies at **15 and 31 seconds**. The music behind them repeats exactly. The mint speaker plays the call. The gold speaker plays the result of the lookup.

| Time | What to follow in Python |
| --- | --- |
| 0–12 s | The dictionary saves a phrase under `("Bb", "Ab")`. A second request finds the saved value. That’s a cache hit. |
| 12–20 s | The musician changes the requested ending. The opening still matches, so Python returns the earlier G♭. |
| 20–36 s | Start a fresh dictionary. The tuple `(call, home)` includes the requested ending. D♭ now gets its own entry. |
| 36–48 s | Switch between the replies. Then `pop` removes the G♭ entry. D♭ still plays from the cache. |
| 48–64 s | The next request for G♭ misses. The player builds that reply again and can reuse either ending. |

### Try a third ending

The [film](echo.py) passes the dictionary key separately so you can see the mistake. In a reusable function, build the key beside the lookup so callers supply the musical inputs once.

```python
from echo import echo

cache = {}

def answer(call, home):
    return echo(cache, (call, home), call, home)

call = ("Bb", "Ab")
for home in ("Gb", "Db", "Eb", "Gb"):
    print(answer(call, home))
print(cache)
```

Try `cache.pop((call, "Db"))` and inspect the remaining keys. The example stores note names. If you cache rendered audio, a change to the instrument or tempo can also change the result. Include those inputs in the key when the recording depends on them.

The [score](echo_music.py) moves from reversed guitar swells into a sequenced bass line. The [speaker animation](echo_picture.py) reads the same note times as the mixer. See the [chord progressions](../planning/audible-patterns/score.md#compare-two-echoes-in-g-flat-major) to try another arrangement.

## Where did the ending go?

Listen for **G B D E**. The player keeps finding **G B E D**. Follow the moving frame along the tape to see which clips Python can search.

```sh
python3 -B -m unittest test_ending
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_ending.py renders
```

Open `renders/where-did-the-ending-go.mp4` or `renders/where-did-the-ending-go-4x5.mp4`. Compare the phrases at **44 and 48 seconds**. The backing repeats exactly. Listen for the last note to rise from D to E.

| Time | What Python does |
| --- | --- |
| 4–18 s | `tape[6:10]` contains the tune. Cutting every four notes splits it at index 8. Each clip holds only part of the tune or a different ending. |
| 18–32 s | Moving the start by two keeps the clip width at four. The window reaches index 6 with the entire phrase inside. |
| 32–40 s | Set intersection counts shared pitches. Both endings score four. Python’s stable sort keeps the earlier clip first in the tie. |
| 40–52 s | `zip` pairs the clip and the target note by note. With one candidate, the best match has two notes in place. With both, all four can match. |

### Change the cut or change the shortlist?

```python
from ending import aligned, cut, rank

for hop in (4, 2):
    ranked = rank(cut(hop))
    for k in (1, 2):
        pool = ranked[:k]
        print(hop, pool, max(pool, key=aligned))
```

Try a hop of 3. Which starts does `range` visit? Then try a hop of 1. How many extra clips does the search score to find the same tune?

In a document search, **chunking** decides which passages exist as candidates. **Reranking** compares the candidates that reach the second pass. Check whether the answer fits inside a passage, then check whether that passage reached the shortlist. Here the listener knows the exact tune, so the [Python example](ending.py) can compare positions directly. A team evaluating text retrieval needs examples of relevant passages for its questions.

The [music](ending_music.py) and [tape deck](ending_picture.py) read the same sequence of clips. Each letter takes one beat. The highlight follows the sounding note while the next tiles flip into place.

## The late harmony

A musician changes key while an agent writes a second part. Which notes should the player accept? Follow the mint circle for the lead and the gold star for the harmony.

```sh
python3 -B -m unittest test_harmony
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_harmony.py renders
```

Open `renders/the-late-harmony-shoegaze-glitch.mp4` or `renders/the-late-harmony-shoegaze-glitch-4x5.mp4`. For a sliding bass line, append `--mix acid-trance` to the render command. For the first arrangement, use `--mix original`. Each mix gets its own filenames.

Compare bar 5 in the two takes. Each take starts at bar 1.

| Time | What the player hears |
| --- | --- |
| 8 s | C and E together. The musician approved a harmony for version 7 before bar 5 began. |
| 24 s | D alone. The same reply refers to version 7. The musician has saved the new key as version 8. |
| 32 s | The lead continues alone. The new reply matches version 8 and arrives exactly as bar 9 starts. The player has already locked that bar. |
| 40 s | D and F sharp together. The next reply arrives two bars early. The musician approves it for bar 13. |

### Change the key after approval

Run this from the lesson directory. Predict the second result before you try it.

```python
from harmony import Lead, cue, enter, suggest

lead = Lead(7, "C")
queued = cue(lead, suggest(lead, 5), 4, approved=True)
print(enter(lead, queued, 5)[:2])
print(enter(Lead(8, "D"), queued, 5))
```

The first call gives you the first two harmony pitches as MIDI note numbers, `(64, 67)`. The second returns an empty tuple. The musician approved the part for the old score. Checking the version again at playback protects the later edit.

The [Python lesson](harmony.py) simulates the agent locally. `suggest` moves each melody note two steps up the scale and records the source version in a frozen data class. The [animation](harmony_picture.py) and [music](harmony_music.py) read the same bar decisions. You can change the arrival time and hear the effect without waiting for a model.

## Did the hit land?

A player saves a snare on beat 2, but its reply gets lost. If the caller sends the same command again, will you hear a snare on beat 4?

```sh
python3 -B -m unittest test_hits
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_hits.py renders
```

Open `renders/did-the-hit-land.mp4` or `renders/did-the-hit-land-4x5.mp4`. Compare **9.5 seconds** with **25.5 seconds**. Both takes use the same backing track. Watch the right stick and pad 4 if you prefer to follow along silently.

- **0–12 s.** The player pairs the list of sounds with beats 2 and 4 using `zip`. Each `append` takes another spot. A retry adds an extra snare.
- **12–28 s.** Start over with a dictionary. The command ID `K7` names one request. Its value holds the sound and the assigned beat. A retry returns beat 2 and leaves beat 4 open.
- **28–36 s.** Reusing `K7` for a clap raises `ValueError`. The snare stays in place. Predict which beat a new command will get.
- **36–48 s.** `K8` adds the second snare. Even with both spots taken, the player can still answer a retry of `K7`. The lookup runs before the capacity check.

### Try a retry on a full bar

```python
from hits import add

score = {}
add(score, "K7", "snare")
add(score, "K8", "snare")
print(add(score, "K7", "snare"))  # 2
print(score)
```

Change the last sound to `"clap"` and inspect the score after the error. Then try a fresh ID on the full bar. Which check runs first?

Repeating a command leaves the same stored pattern. That property is **idempotency**. The [player](hits.py) models a missing reply by discarding the first return value. One process handles one call at a time and keeps the dictionary in memory. A service that accepts concurrent retries across restarts needs durable coordination between the command record and the effect.

The [camera](hit_picture.py) shows two paths through `add`. Lines 1–6 handle an existing ID. Lines 7–11 handle a new one. The [score](hit_music.py) plays each snapshot twice so you can hear the change and check it against the code.

## One space left

A and B fill two slots. When C arrives, does the producer wait, drop C or let C push A out? Follow the highlighted Python and predict the first and last answers.

```sh
python3 -B -m unittest test_space
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_space.py renders
```

Open `renders/one-space-left.mp4` or `renders/one-space-left-4x5.mp4`. The opening previews each phrase. The cassette shows its notes. **Playback** records only what the player takes out.

| Time | What to listen for |
| --- | --- |
| 8–18 s | The producer waits at `await q.put("C")`. The player takes A at 12 seconds, freeing a slot for C. B plays next and C answers at 16 seconds. |
| 18–28 s | `put_nowait` raises `asyncio.QueueFull`. This producer drops C. A and B sound the same as before. At 26 seconds the lead rests while the drums continue. |
| 28–38 s | Appending C to the right of a full `deque(maxlen=2)` removes A from the left. B plays first at 32 seconds. C follows, then a rest. |
| 38–48 s | The deque starts with B and C. Pause at 40 seconds and predict the order after `append("A")`. |

The [Python rehearsal](space.py) runs the producer and consumer as separate tasks in the waiting take. Run the waiting excerpts together inside an async function. On screen, `await asyncio.sleep(0)` gives the producer a turn. The rehearsal uses an event to signal that the producer started. In both, the player frees a slot before `await task` lets the producer finish. [Sound](space_music.py) and [picture](space_picture.py) replay the recorded changes at one bar per step. The two-second bar gives viewers time to read each operation.

### Try a repeated phrase

Which A survives when the third call enters a full deque?

```python
import asyncio
from space import Policy, take

for turn in asyncio.run(take(Policy.EVICT, "ABA")):
    print(turn.slots, turn.dropped, turn.play)
```

The first A leaves. The new A takes its place behind B. Each call occupies its own slot.

## Who answers first?

A rises, B falls and C repeats a note before it drops. Both players receive the same phrases. Which one will play C first?

```sh
python3 -B -m unittest test_answers
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_answers.py renders
```

Open `renders/who-answers-first.mp4` for desktop or `renders/who-answers-first-4x5.mp4` for a phone. On each removal, compare the collection in the code with the letters left under **Waiting**. The record shows which phrase came out. Each letter carries its [notes and their timing](answer_music.py) together.

| Time | Follow the Python |
| --- | --- |
| 0–8 s | Preview each phrase as `append()` adds its name to the right of both collections. |
| 8–16 s | The queue uses a `deque`. Its `popleft()` gives A, B, C in arrival order. The empty queue is false in an `if` test, so the player rests. |
| 16–24 s | The stack uses a list. Its `pop()` gives C, B, A. Listen for the rising notes inside A. |
| 24–32 s | Replace B with D before loading the players. Both play D in the middle. |
| 32–44 s | Start fresh with A, B, C. Let one phrase leave each collection, then append D. The stack plays D at 38 seconds. The queue plays it at 42 seconds. |
| 44–48 s | Compare both playback orders. The queue plays A B C D. The stack plays C D B A. |

### Give the players a different arrival

From this directory, run the [duet](answers.py) with another A arriving late. Predict how long each player keeps the new A waiting.

```python
from answers import duet

for turn in duet(["A", "B", "C"], arrival="A"):
    print(turn.queue, turn.stack, turn.left, turn.right)
```

The stack plays the new A first and the original A last among the remaining calls. Each occurrence occupies its own position. The [camera](answer_picture.py) reads a snapshot from each turn so later edits leave earlier frames intact.

## When loops split

Which instrument plays the opening note twice in a row? Follow the gold 1 on the reels. The guitar reads a `deque` named `wheel`. The electric piano reads a list named `tape`. Each number identifies a note in the [score](loop_music.py). The bracketed number beside each row gives the index the player reads.

```sh
python3 -B -m unittest test_loops
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_loops.py renders
```

Open `renders/when-loops-split.mp4` or `renders/when-loops-split-4x5.mp4`. Both use the [same sequence of notes](loops.py). Each experiment starts at step 0. Each step lasts a quarter of a second.

| Time | What changes |
| --- | --- |
| 0–8 s | Both tracks start with the same notes. Index 0 plays note 1. |
| 8–16 s | The guitar moves its last note to the front with `wheel.rotate(1)` at each new bar. The piano repeats the original phrase. |
| 16–24 s | The guitar plays the original phrase. The piano adds a note with `tape.append(9)` and reads across bar lines. |
| 24–44 s | Run both edits together. At step 63 both bells ring. At 64 the guitar repeats note 1 while the piano plays note 2. At 72 the piano brings note 1 back on the downbeat. |
| 44–48 s | Rebuild both tracks from the original tuple. |

### Hear the wrap

In [compare](loops.py), the deque turns once per new bar. At the end of the eighth bar, note 1 sits in the last slot. The rotation moves it straight to the front. The list keeps its order and the player wraps the index every nine steps. Try replacing `self.elapsed` with `self.slot` in `Step.index` in a scratch copy. Predict whether the piano will ever reach note 9, then run the lesson test.

## Two parts, one downbeat

Can two instruments start on the same beat? Each turn of the record takes one bar. Follow the guitar circles and the pluck diamonds. At 32 seconds, each pluck moves one eighth note earlier. Watch which lines light up together.

```sh
python3 -B -m unittest test_duet
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_duet.py renders
```

Open `renders/two-parts-one-downbeat.mp4` for desktop or `renders/two-parts-one-downbeat-4x5.mp4` for a phone. Both play the same 40-second [stereo mix](duet_music.py). The [portrait layout](duet_picture.py) puts the code below the record. Skia uses Avenir Next, Georgia and Menlo on macOS and looks for DejaVu Sans, Serif and Sans Mono as alternatives.

| Time | Listen for |
| --- | --- |
| 0–8 s | Short guitar chords on slots 0, 3 and 6. Each bar has eight slots. |
| 8–16 s | A glassy pluck answers on 1, 4 and 7. |
| 16–24 s | The rim gives way to a snare on beat three. The kick keeps four steady beats. |
| 24–32 s | The guitar and plucks take turns. Each `if` checks the current slot. |
| 32–40 s | Both instruments enter on 0, 3 and 6. They land together one last time at 38 seconds. |

### Let one instrument take priority

In a scratch copy of [duet.py](duet.py), change `if slot in plucks:` to `elif slot in plucks:` inside `voices`. Run the test and render into another directory. At 24 seconds the phrases still alternate. At 32 seconds the guitar takes every slot the plucks need. Python skips the second test whenever the first succeeds. The diamonds disappear and the test reports the missing answer.

## One note early

**One note early** is a 36-second film about two names for one Python list. After you shorten the melody, will the player reach its eighth note or start again? Follow the filled dot above the drum grid, then listen for the high F♯.

### Make the film

Choose a fresh output file for each experiment.

```sh
python3 -B -m unittest test_lesson
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 -- python render.py renders/wide.mp4
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 -- python render.py --portrait renders/portrait.mp4
```

The camera uses Avenir Next and Menlo on macOS. On other systems install DejaVu Sans, DejaVu Sans Bold and DejaVu Sans Mono where Pillow can find them. Check the longest line after a font change. The encoder needs a PyAV build with libx264 and AAC. The [movie writer](../collaboration/impact-map-visual-variants/movie/movie_writer.py) stages each file and checks the streams before replacement. If a render stops, correct the reported input and rerun the same command.

### Follow the edit with or without sound

Each scene starts with a fresh list. The highlighted line marks the operation under discussion. The changing index shows what the player reads after that operation.

| Time | What happens |
| --- | --- |
| 0–8 s | The first high F♯ lands on beat one. Each bar holds eight notes. |
| 8–16 s | Reassigning `take` leaves `player` pointing to the original list. You still hear E♯ at 9.75 seconds. |
| 16–30 s | `take.pop()` changes the shared list. At 17.75 seconds F♯ comes back one eighth early. The next downbeat lands on C♯. The snare moves to half-time while the kick keeps four beats. |
| 30–36 s | Slice assignment restores all eight notes. Listen for E♯ at 31.75 seconds. The two cycles would have met at 30 seconds even with a note missing. |

### Try another ending

In a scratch copy of [lesson.py](lesson.py), replace `take[:] = theme` with `take = list(theme)`. Predict the last note of the first restored bar. Run the test to see where the prediction diverges, then render to a separate file. The lesson captions describe the original experiment. Update them if you keep a variation.

[Music](music.py) and [picture](camera.py) consume the same ordered cues. The two formats share the score. Keep renders local. Use [the film plan](../planning/audible-patterns/README.md) to choose the next comparison or [return to the examples](../README.md).
