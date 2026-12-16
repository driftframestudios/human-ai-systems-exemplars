# Hear what the code changes

Can you predict where the first note will come back? Tap four beats and follow the accented note across the bar line. Then follow the name that the player reads. That gives the camera a reason to stay on one line of Python.

## The first comparison in the source

[The lesson](../../audible-patterns/lesson.py) starts each scene with a fresh list of eight MIDI pitches. Each action returns the list named by `player`. The planner takes a tuple of that result **once per scene**. [The score](../../audible-patterns/music.py) uses the cue's phrase index for the lead accent and the bar position for the drums. The [camera](../../audible-patterns/camera.py) highlights the edit and follows the player against eight drum slots. The arrows below are an optional overlay.

| Action | What the player receives | What to hold in view |
| --- | --- | --- |
| `share` | `player = take` gives both names the same eight notes. | Draw two arrows to one row. Keep the last pitch, 77, visible. |
| `rebind` | `take = take[:-1]` moves only the `take` arrow. The eighth note still sounds. | Follow `player` back to the row of eight as the new row of seven appears. |
| `remove` | `take.pop()` removes 77 from the shared row. The opening 78 returns one eighth early. | Keep both arrows still. Mark the shortened row and the eight drum slots together. |
| `restore` | After a fresh removal, `take[:] = theme` refills the shared row before playback. | Hold on the brackets as the eighth cell returns. Let the next downbeat confirm the alignment. |

Run this small prediction from the directory containing `lesson.py`. All positions are zero-based.

```python
from lesson import plan

cues = plan()
assert [cues[i].pitch for i in (7, 39, 71, 127)] == [77, 77, 78, 77]
assert [cues[i].index for i in (70, 71, 72)] == [6, 0, 1]
assert [cues[i].index for i in range(64, 120, 8)] == [0, 1, 2, 3, 4, 5, 6]
```

At 120 BPM, step 71 starts at 17.75 seconds, sample 852000 and frame 426. The lead returns with a gain of 0.24 before mix normalization. On the next downbeat, step 72 carries pitch 73 at 0.145. Resetting the phrase each bar would give index 0 on that beat. The kick keeps quarter notes in 4/4. Half-time snare placement begins in the second bar of the shortened take. The seven-note cycle and eight-slot bar would meet again after 56 steps. At that boundary the lesson begins a fresh restored scene.

Compare steps 32–39 and 64–71 first. Both bars use the same drum placements. For a closer comparison, isolate the dry lead and the kick. Ask a listener to tap the return with the code hidden, then use the arrows to explain it.

## Which edit reaches the player?

The remaining examples are proposed experiments. Start each pair from the same input. Keep one tick audible, change one operation, and replay the original. Show a short label such as A or B for each live object. Use `is` while both references are available. Equal contents can belong to separate lists, and an integer from `id()` can be reused after an object's lifetime.

- **Live read or snapshot.** Start with pitches 66, 70, 73. After playing 66, remove 73. A player indexing the shared list afresh with `step % len(notes)` plays 66 at step 2. Iterating over `list(notes)` captured before the edit still yields 73. Show the read line and both lengths. Rebinding reaches a player when it next looks up the changed name. Give an empty list an explicit rest or reject the edit before modulo.
- **Shallow or deep copy.** Give a scratch track a nested motif `[[66, 70]]`. Copy the outer list and change the copy's inner 70 to 73. Both tracks now rise to 73. With a fresh original and `deepcopy`, only the copy reaches 73. Split the two parts and draw the shared inner row. A shallow list snapshot also shares mutable note objects. A tuple of integer pitches and replacement of the edited phrase suffice for independent replay.

## Which event comes next?

Use short, distinct calls A, B, C and D at pitches 66, 70, 73 and 77. Keep each call intact when moving it. To catch a reversal inside a call, try A again with a second note.

| Structure and choice | Listen and look | A check that separates two outcomes |
| --- | --- | --- |
| Ordered list or array. Read by index and wrap. | Compare `append(77)` with `insert(0, 77)`. Track the cursor across a four-cell loop. | Starting from A B C, step 0 is A or 77 respectively. Both wrap at step 4. Length alone misses the edit. |
| Dictionary of responses. Map a trigger to a sequence of events. | Highlight the matched key and let two voices answer together. Mark a missing key with a quiet rim. | For key A expect 66 and 73 on the same step. A dictionary keyed only by onset would lose one. With `rules.get(key, fallback)`, an explicit empty sequence stays silent. Only an absent key takes the fallback. Replace A and replay B to catch a global edit. |
| Stack (LIFO) and queue (FIFO). Append A B C, then release one call per beat. | A stack answers C B A with `pop()`. A `deque` answers A B C with `popleft()`. Frame the end that drains. | At the fourth release show an empty rest. Clearing the pending calls leaves silence. A rewind also needs an explicit reset of the source cursor. |
| Priority queue. Use `heapq` to push `(due_step, rank, serial, call)` into a min-heap. Lower rank wins a tie. | Show each due call leaving the heap. Give rank 0 a sharper attack. | Insert A at (4, 1), B at (5, 0), C at (4, 1), then D at (4, 0). Dispatch D, A, C at 4 and B at 5. Ranking first could fire B early. Serial preserves A before C. For audible staggering, assign separate offsets explicitly. |
| Delayed queue. Keep an immutable phrase and its release step. | Let a two-bar answer ring across a new chord. Join the earlier call to its echo with a line. | A sent at 3 returns at 19 even if the current phrase changes to B at 4. Check silence from the echo at 18 and both parts at 19. A fixed offset suffices for one echo. |

For a fixed score, a sorted sequence can carry all the calls. A heap earns its place when new arrivals can change the next due item.

## When one part falls behind

Rehearse these cases on numbered steps before trying live tasks. Mark the moment each item arrives, becomes eligible and actually plays. A musical rest can represent a wait while the clock continues.

- **Bounded queue and backpressure.** With `asyncio.Queue(maxsize=2)`, offer A, B, C before the first read. The third `await put` waits. After the consumer takes A and the producer resumes, the queue holds B, C. Show C waiting outside the two slots. With the [filter sweep](score.md#give-one-control-a-sound), depths 0, 1, 2 target 500, about 1414 and 4000 Hz. For a different lesson, catch `asyncio.QueueFull` from `put_nowait` and explicitly discard C or route it to percussion. Check the final two calls and the percussion count. A bounded `deque` that evicts A teaches a different policy.
- **Publish and subscribe with async fan-out.** Give bass and pad separate queues. Deliver A and B to each, delay the pad by one step, and let it play late. Split the panes by voice. Expect the same two IDs in each lane, bass on steps 0 and 1, pad on 1 and 2. Two workers drawing from one queue would divide the calls. A fixed canon needs only two scheduled parts.
- **Barrier.** Let two branches finish at steps 3 and 5. Keep a fill under the waiting branch and reunite both panes at 5. Starting the next phrase at 3 exposes a join that released on the first completion. For known lengths, the longer duration gives the answer directly.

## Which rule changes the arrangement?

### Observer and event bus

Subscribe a pad and an echo send to a kick. On each notification, halve the pad gain for one eighth and send one echo. Remove the send before the second kick. Follow the two connections out of the publisher, then dim only the removed one. Expect two dips and one send. Counting sends distinguishes a stale subscription from a tail that keeps ringing. Fixed voices can simply call two functions. Independent listeners that come and go make subscriptions useful.

### State

Give the same trigger to a verse and a breakdown. In the verse it opens a pad. After a `break` event accepted on step 8, it plays a short stab until `resume`. Keep the incoming trigger visible and pan to the current handler. Test steps 7, 8 and 9 with transitions processed first. Expect pad, stab, stab. A one-step accent would revert on 9. A simple flag works for two fixed sections. Separate state handlers help when history changes which transitions are legal.

### Strategy

Ask each generator for eight slots of notes and rests. Keep the voice, pitch set and clock fixed. Switch only the generating function. Show the call site beside the returned row. A, B and C still label the three calls.

- A Euclidean rhythm with three hits, eight slots and a chosen rotation starting at 0, 3, 6 gives gaps of 3, 3, 2. Check the wrap gap to distinguish three clustered hits.
- A Markov chain chooses the next pitch from a row keyed by the previous pitch. Set the only transitions to A → C and C → A. From A expect A C A C. Ignoring the current pitch loses the alternation.
- A random walk moves one position in the pitch set per draw. At the top, clamp an upward move. Starting at C in the set A B C, draws +1, −1 give C C B. Wrapping would give C A B.

Record the seed and draw order for variations. A literal row is enough when playback always uses the same phrase.

### Decorator

Wrap a note generator in successive transformations. At 120 BPM place a hit at 125 ms, quantize to the nearest 125 ms and add a fixed 30 ms timing offset. Quantize then shift gives 155 ms. Shift then quantize gives 125 ms. Keep a tick at zero and move the highlight through the wrappers in application order. A reversed chain can look identical with two pitch shifts. Use this timing pair to expose the reversal before trying swing, octave doubling, echo, glide or a filter envelope. A direct expression suffices for a single effect.

## When sound and picture share a structure

**Composite** gives a note, motif, track or whole section the same scheduling operation. Let a leaf carry a duration in steps, a sound and a source span. A sequence adds durations. Parallel children share a start and finish as a group at the latest end. A loop repeats its child at successive offsets.

Try two passes of a two-step call followed by parallel answers lasting three and four steps. Mark starts at 0, 2, 2 and 6, 8, 8. The passage ends at 12. Split the screen for each pair of answers and zoom one level closer on the second pass as both answers rise two semitones. Flattening the parallel pair into a sequence would delay the second call until 9. A flat cue list works until nested groups need to repeat or move together.

**Visitor** gives several operations the same walk through a stable tree. Have a score visitor and a camera visitor emit the same ordered occurrence keys, including loop pass and child path. For the example above expect six keys, even when both passes share a leaf. Deduplicating by object identity would erase the return. Try a transpose visitor on two occurrences of a shared 66. Both should sound 68 and replay should still give 66. Mutating the shared note twice could leave 70. An arpeggiator or rhythm visitor can similarly change the scheduled copies. For one transformation, a function over notes is enough.

For a separate film about syntax, walk a Python syntax tree in source order. A function can cue a bass note, a loop a repeated figure, a conditional two harmonies and nesting a brighter filter. Highlight the corresponding source span. Both arms of a conditional appear in the tree even when one runs. Use recorded execution events for a claim about the branch taken.

**Factory and Abstract Factory** separate choosing a profile from constructing its parts. A drum factory might build a rim and shaker or a half-time kit. A family of factories can also pair a soft triangle and 300 ms attack with a slow pan, or a detuned saw and 5 ms attack with a split view. Switch at step 8. Check the last old onset and first new one for matching instrument and camera profiles, unchanged pitch and onset, and an allowed old release tail. A cached camera can lag a kit change. A table of presets suffices when only values vary.

## A candidate for a second film

Try FIFO against LIFO first. Record A B C, pause before release, and ask which one answers first. Let the viewer hear both orders over the same pulse before revealing the two removal operations. A useful final check is to change B alone. The middle answer should change in both versions while the first and last still trade places.
