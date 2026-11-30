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

**First run.** “From the repository root, run `python3 -m http.server 8000`. Open the About page at `http://localhost:8000/` followed by its repository path.” The working directory, command, and receiving URL form one usable instruction.

**Technical decision.** Explain how an accepted snapshot differs from a draft, then include a small example and recovery route. Those details matter when a developer decides whether an earlier edit can still apply.

**Handoff.** “The import preview failed. The accepted plan and unfinished draft remain available. Choose a new file, then review the preview.” The receiver can identify the state and next action without reconstructing the prior session.

## Review the result

Read as the intended recipient. Identify the desired action, its necessary context, and the source for deeper questions. Keep decision-changing uncertainty and boundaries beside the relevant action. A link check establishes navigation; a reader's completed task can establish whether the wording and order helped.

The [skill contract](../.agents/skills/proportionate-writing/SKILL.md) owns the reusable method. [Evidence and transfer](evidence.md) records the external guidance. [Supportive change writing](../supportive-change-writing-exemplars-bundle-v0.1/tone-goals/README.md) supplies the related tone goals.
