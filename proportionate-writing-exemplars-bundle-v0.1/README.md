# Writing for the Reader

Choose a profile by the reader's task. Profiles can combine within one artifact: a README can carry a concise introduction, a worked command, and a route to a deeper technical explanation.

| Profile | Meaning | Fitting use |
| --- | --- | --- |
| Terse | A compact statement for readers who already have the needed context | Commit title, familiar status, table label |
| Concise | A complete account whose details serve the reader's decision or action | README introduction, issue outcome, handoff |
| Instructional | Steps with prerequisites and an observable result | Setup, recovery, reproduction |
| Reference | Accurate fields, relationships, units, and limits for lookup | Schema, API, configuration |
| Explanatory | Mechanism, reasons, tradeoffs, and evidence at the depth a decision needs | Architecture or research decision |

## Worked examples

**Change title.** “Preserve drafts when a session closes” gives an informed reviewer the action and consequence. The diff supplies the implementation details.

**First run.** “From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1`. Open the About page at `http://127.0.0.1:8000/` followed by its repository path.” The working directory, command, and receiving URL form one usable instruction.

**Technical decision.** Explain how an accepted snapshot differs from a draft, then include a small example and recovery route. Those details matter when a developer decides whether an earlier edit can still apply.

**Handoff.** “The import preview failed. The accepted plan and unfinished draft remain available. Choose a new file, then review the preview.” The receiver can identify the state and next action without reconstructing the prior session.

**Comprehensive review.** When a reader asks for every route to be reviewed, inspect the declared set and record which items were addressed, intentionally held, or remain open. Apply deeper source and behavior checks where a consequential claim needs them. A link-check total establishes navigation rather than completing the editorial review.

**Moved detail.** Keep an existing README section anchor as a descriptive link to its new guide. Verify the old entry and the guide’s return path, so a reader following an established reference reaches the same topic.

**Related checks.** Give a long check guide subheadings for distinct evidence questions, such as reading layout, image delivery, and graph behavior. Keep the commands and their coverage boundaries with the same overall route. A reader can scan the headings to find the relevant proof without losing the surrounding context.

**Current and historical coordinates.** When an older installation example remains useful, label it as a historical handoff and link the current consumer binding. Check the dependency and release record before naming either version.

**Command boundary.** When a guide promises a loopback-only preview, use a command that binds to loopback and exercise the resulting local route. The HTTP response establishes that preview; broader browser behavior remains with its own checks.

**Pull request.** A template can ask every author for the result, the evidence actually run, its coverage, and the review decision. Conditional prompts retain material domain, security, compatibility, and recovery questions while letting a documentation-only change name its narrower scope. A checklist records an observation only when the author has made it.

**Change history.** “Version 2.1 adds a scoped approval record. Existing 2.0 documents retain their schema identifier.” A reader choosing an upgrade learns the change and compatibility. The current schema reference supplies the complete field contract.

**Reader route.** “Run the focused validator from the repository root. It checks the example against the schema. The configured service and accountable reviewer establish the environment-specific result.” The command, observed claim, and next authority stay together.

**Architecture decision.** A service with multiple writers may need a version check, transaction, and retry receipt. Explain the competing choices, the chosen boundary, and a concrete concurrent-write observation. Those details let the receiver evaluate the proposal and its recovery behavior.

## Review the result

Read as the intended recipient. Identify the desired action, its necessary context, and the source for deeper questions. Keep decision-changing uncertainty and boundaries beside the relevant action. A link check establishes navigation; a reader's completed task can establish whether the wording and order helped.

The [skill contract](../.agents/skills/proportionate-writing/SKILL.md) owns the reusable method. [Structure and collaboration routes](../.agents/skills/proportionate-writing/references/structure-and-collaboration.md) helps select headings, tables, diagrams, and collaboration carriers. [Evidence and transfer](evidence.md) records the external guidance. [Supportive change writing](../supportive-change-writing-exemplars-bundle-v0.1/tone-goals/README.md) supplies the related tone goals.
