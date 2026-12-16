# Plan an Audible Patterns film

Start with a prediction. Which note will play next? Which voice will wait? What will someone hear twice if a retry goes wrong? Make the difference audible against a steady reference and visible with the sound off.

[Plan a larger Code to Score study](code-to-score-study.md) to compare what played on time, which takes people kept and what they learned from the code.

## Replay the films

[One note early](../../audible-patterns/README.md) compares two edits that leave a variable with seven notes. Only one changes the list the player reads. Play the eighth note at 9.75 seconds and again at 17.75 seconds. A listener can identify the early return before the snare pattern changes. Try the alternate ending in the lesson before extending the renderer.

[Two parts, one downbeat](../../audible-patterns/README.md#two-parts-one-downbeat) moves a pluck onto a guitar chord. Compare two independent conditions with an `elif` chain. Listen at 24 seconds when both approaches agree and at 32 seconds when one drops the answer.

[When loops split](../../audible-patterns/README.md#when-loops-split) compares moving a note with extending a loop. Play from 24 seconds. At 39.75 seconds both players strike note 1. At 40 seconds the guitar repeats it. Ask which note the list player reads next and follow its index across the bar line.

[Who answers first?](../../audible-patterns/README.md#who-answers-first) gives a queue and a stack the same musical phrases. Pause at 36 seconds. D has just arrived. Ask which player takes it next and which letters stay behind. Listen at 38 and 42 seconds to check the prediction.

[One space left](../../audible-patterns/README.md#one-space-left) gives three phrases two slots. Compare the last answer at 16 and 26 seconds, then the first answer at 32 seconds. At 40 seconds, predict what happens when A arrives last.

[Did the hit land?](../../audible-patterns/README.md#did-the-hit-land) compares a list append with a retry keyed by command ID. Listen for beat 4 at 9.5 and 25.5 seconds. At 37.5 seconds a new ID puts a snare there on purpose.

[The late harmony](../../audible-patterns/README.md#the-late-harmony) replays one recorded suggestion before and after a key change. Compare bar 5 at 8 and 24 seconds. Pause at 28 seconds. If a new reply arrives on the downbeat it asks to play, does the musician still have time to approve it?

[Where did the ending go?](../../audible-patterns/README.md#where-did-the-ending-go) follows a phrase across a cut and into a tied search result. Compare the ending at 44 seconds with the one at 48. Which edit gave the second pass a chance to pick the right phrase?

[Whose echo is it?](../../audible-patterns/README.md#whose-echo-is-it) changes the requested ending while the opening stays the same. Compare the final notes at 15 and 31 seconds. At 44 seconds, predict which reply survives when the musician removes one dictionary entry.

[Who gets the next beat?](../../audible-patterns/README.md#who-gets-the-next-beat) gives each active part one note per turn. Compare the shared queue at 12 seconds with round robin at 28. Listen again from 40 seconds for the cost of the earlier horn entrance. Which keyboard note moves back?

[Are we going in circles?](../../audible-patterns/README.md#are-we-going-in-circles) rotates a four-note phrase. At 16 seconds the original order returns. Compare the two-edit run at 28 seconds with the three-edit run at 40. What should the loop check when the last allowed edit puts E first?

[Which take wins?](../../audible-patterns/README.md#which-take-wins) scores pitch and timing separately. Compare 32 and 36 seconds. The same music earns a different ranking. At 56 seconds the scoring rule stays fixed and one note moves. Ask which side of the comparison changed each time.

[What did the average hide?](../../audible-patterns/README.md#what-did-the-average-hide) gives four notes a shared delay budget. Listen from 5 and 10 seconds in either [arrangement](score.md#play-the-same-delay-pattern-in-two-arrangements). At 40 seconds, ask which late beat a first-match lookup would miss.

[Does the order matter?](../../audible-patterns/README.md#does-the-order-matter) reverses two Python calls. Compare the 460 ms and 560 ms inputs in [either meter](score.md#one-grid-two-meters). Ask which input crosses the midpoint after the delay.

[Which notes belong together?](../../audible-patterns/README.md#which-notes-belong-together) plays each track in [five beats](score.md#hear-a-shallow-copy-in-five-beats). Predict which lists still share a chord at 35 seconds. Watch how a later append tests that prediction.

[Which change survives?](../../audible-patterns/README.md#which-change-survives) gives two edits the same part name and eventually the same beat. Compare the [three endings](score.md#merge-the-phrase-in-seven-beats) at 58, 65 and 72 seconds.

[Who edited the old take?](../../audible-patterns/README.md#who-edited-the-old-take) compares two saves of a melody draft over the [same four bars](score.md#play-the-saved-revision-in-68). At 30 and 54 seconds, listen for the bass on slots four and six. At 72 seconds, listen for the pickup on slot three.

[Why did the drums drift?](../../audible-patterns/README.md#why-did-the-drums-drift) plays the [same shuffle](score.md#keep-the-bass-steady-in-128) at 40, 45 and 50 seconds. Follow the gap between bass and snare. When one job runs long, which hit gets back on time?

[Which hit goes first?](../../audible-patterns/README.md#which-hit-goes-first) follows two commands through a priority queue. Compare the snare at 57 and 61 seconds. At 64 seconds reverse the arrivals. Can the listener predict which hit will lose its [tape echo](score.md#let-a-tie-switch-the-echo)?

[Who muted the chorus?](../../audible-patterns/README.md#who-muted-the-chorus) puts a shallow copy on a mixer. Trace both pink cables to the lead fader at 15 seconds. Predict what happens when the chorus returns at 25 and 60 seconds. The [synth waltz](score.md#split-the-lead-fader-in-34) keeps the bass in both passes.

[Why did the second verse vanish?](../../audible-patterns/README.md#why-did-the-second-verse-vanish) sends a generator through a preview and a player. Listen to the [mallet line](score.md#keep-the-drums-running-through-an-empty-verse) at 60 and 67.5 seconds. The last note in the list changes both times. Which player hears the edit?

[Why did the duet end early?](../../audible-patterns/README.md#why-did-the-duet-end-early) plays the same four notes at 65 and 70 seconds. [Follow the answer](score.md#give-the-answer-its-own-clock) at 75 seconds. Which line moved the error ahead of the first call to `play()`?

| You want to | Start here | Leave the next editor |
| --- | --- | --- |
| Teach one Python behavior | [Patterns and counterexamples](patterns.md) | A prediction, an edit and an observation that distinguishes it from a plausible mistake |
| Choose a groove or a transition | [Score and synthesis](score.md) | A named phrase, pulse, accents and one parameter to vary |
| Move between code, instruments and the beat | [Camera and timing](production.md) | A source operation, a sound and the adjacent frames where the action lands |
| Try a second musician or a local model | [Rehearsal rules](production.md#let-another-player-answer) | A bounded proposal, an audible preview and a way back to the accepted take |

## Pick the next cut

**Who changed the tempo?** Save a callback for each tempo in a loop. Play them after the loop finishes. Predict which tempo each callback reads, then capture the current value with a default argument. Keep a steady click under both takes.

Film one comparison at a time. Preserve a plain take when adding a flourish. Ask a fresh listener to point to the first difference and a silent viewer to name its cause. If both miss it, simplify the arrangement or hold the shot longer. Decide whether the lesson needs another take before building a new tool.

## Hand off a lesson

Keep the reviewed source revision, license and notices, a synthetic input, the ordered cues, the intended musical offset, the camera framing and a replay command together. A second implementation should reproduce the counterexample as well as the original. Keep source recordings and generated masters with their owner. Share a cleared excerpt only through the [media publication route](../media-publication/README.md).

Use [Python decisions and data](../../.agents/skills/python-decision-and-data-design/SKILL.md) for ownership and replay. Use [media timing](../../.agents/skills/python-media-timing/SKILL.md) to follow an onset through a trim. The [planning index](../README.md) leads back to other projects.
