---
name: python-decision-and-data-design
description: Select Python records, collections and control flow for edits where ordering, simultaneous actions, validation or shared mutation can change what a caller receives.
---

# Python decisions and data

## Contract

- **What:** Trace an edit from input to branch, mutation and observable result. Choose the smallest Python representation that preserves the caller’s intent.
- **When:** An agent is separating planning from execution, adding a variant, or fixing lost events, shared edits or ambiguous defaults.
- **Boundaries:** The existing consumer defines compatibility. A local constant change usually needs only a direct edit. Keep the caller’s units, output and recovery behavior unless the owner requests a change.
- **Result:** A reviewer can change one input, predict the affected output and replay the accepted state.

## Start with the caller

Find the input, its first consumer and the effect that costs time or changes state. Write down an ordinary edit and a nearby mistake that would look plausible. In a score, a chord change can land a step late while the total duration stays exact.

## Rules

### Choose the collection by the operation

| Caller needs | Starting point | Check |
| --- | --- | --- |
| Look up a named pattern | Mapping keyed by stable name | Decide what an unknown key means |
| Preserve repeated or simultaneous events | Sequence of records | Check both voices at the shared onset and their order |
| Find the active interval repeatedly | Sorted starts computed once, then binary search | Check just before and at the boundary |
| Change part of an accepted plan | Frozen records with immutable children and selective replacement | Replay the original after the edit |

Pair fields that move together. A pattern of step and strength pairs can move a note without losing its accent. Keep the timing unit in the field name when seconds, samples and beats meet. Use a typed dictionary to describe an external mapping and validate its actual values before allocating, encoding or writing. Type annotations describe expectations. For costly inputs, follow [bounded representation admission](https://github.com/driftframestudios/gist-registry/blob/main/.agents/skills/bounded-representation-admission/SKILL.md). A parser can distinguish zero from omission, reject a non-finite value and name the field to fix.

### Decide what the next reader should receive

For a preview and a second pass, choose the remaining items, the latest input or the exact take. Trace the input all the way to its owner. A fresh generator can wrap a spent iterator. Try one partial read and one source edit using [the replay check](references/replay.md).

### Choose control flow by the relationship

A stable key can select a value. A closed choice can use a direct branch. Independent contributions can all apply, so schedule each in turn. Give priority an explicit order. Use a state transition when a previous action changes which action is legal. Keep resource acquisition and release beside the owner of the effect.

### Make replay deliberate

State which inputs an operation may mutate. A frozen dataclass protects field assignment while a list inside it remains mutable. Prefer immutable pattern values for replay. Copy only the branch an editor can change. When a seed drives variation, preserve draw order as well as the seed. When a cached value is mutable, specify who can write to it and how long the cache lives.

## Try the change

1. Inspect the existing result and identify the smallest behavior that a new representation could lose.
2. Change a scratch input, inspect the planned actions, then repeat with the original. Compare the part that should change and a neighboring part that should remain stable.
3. Use an executable docstring for a stable example with an independently known answer. Exercise file, process and interruption behavior through the receiving operation.

Read [Editing a motif](references/motif.md) when a mapping edit can alter later playback. Use [Python execution](../uv-backed-python-execution/SKILL.md) for the environment and [test design](../evidence-bearing-test-design/SKILL.md) when the expected answer shares the implementation’s logic.

## Recovery and completion

If the replay changes, inspect the first divergent event, the ownership of its values and the order of random draws. Restore the accepted input before trying a narrower edit. Finish when the caller can explain the change and repeat the original result. Revisit the design when a new caller needs a different operation or lifetime.
