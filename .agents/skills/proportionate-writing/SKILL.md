---
name: proportionate-writing
description: Selects the detail and form a reader needs to act, decide, understand, or resume work. Applies when a README, handoff, technical explanation, or other artifact needs a complete and concise route.
---

# Proportionate writing

## Contract

- **What:** A reader-centered selection of content, form, and disclosure depth.
- **When:** An artifact needs a fitted amount of context for a particular reader and task.
- **Boundaries:** User intent, source authority, governed terms, and consequential safety, compatibility, and evidence boundaries retain their meaning. Length is an observation rather than a quality target.
- **Result:** The reader can complete the intended task, interpret its consequence, and reach deeper material when needed.

## Fit and attention

- **Useful when:** A reader must find a first action, make a decision, recover work, or understand a technical relationship.
- **Poor fit when:** A fixed legal, contractual, or executable form already governs the exact wording. Preserve that form and improve its surrounding orientation.
- **Smallest useful dose:** Revise the smallest passage whose missing context, repeated detail, or ordering obstructs the reader.
- **Interactions:** `supportive-change-writing` supplies the negation-aware register; `agency-and-action-writing` restores truthful actors and actions; `repository-orientation-stewardship` owns the README graph. Each retains its own completion boundary.

## Rules

### Rule: Reader and consequence set the depth

Identify the audience, task, starting knowledge, and consequence of a mistaken interpretation. A terse state change fits familiar, narrow context. Concise writing carries all information needed for its receiving job. Preserve a longer explanation when the reader needs the mechanism or tradeoff.

### Rule: Declared scope stays complete

When the task names a complete set or asks for comprehensive coverage, account for every item in that set. Fit the depth and order to its reader, consequence, source standing, and uncertainty. A concise treatment can complete an item; an unreviewed item remains visibly open. An inventory, link check, or progress count supports navigation without substituting for the requested editorial or behavioral work.

### Rule: Form follows the information

Use a sentence for one change, steps for a task, a table for comparison, an example for behavior, and explanation for mechanisms and tradeoffs. Combine forms when the reader needs them. Apply a word count or fixed template when the receiving task explicitly requires it.

### Rule: Counts require the human's selection

Counts are prohibited in README prose, Issue bodies, and pull-request descriptions unless the human explicitly selects a particular count for that use. This includes test totals, file inventories, link totals, route totals, and progress or coverage counts. Link to the owning test, report, or platform view when a reader needs the result. Preserve exact versions, identifiers, command arguments, measurements, limits, and other technical values that define behavior; these are not aggregate progress counts. Preserve immutable source artifacts and governed quotations in their owning form. When a count appears necessary to express a contract, keep the exact contract with its existing owner and ask the human to select the count before adding it to these prose surfaces.

### Rule: Platform fields and current records own their facts

An Issue's type, milestone, state, relationships, and a PR's review or check state belong to their existing platform fields. Let those fields carry facts visible there. The body states the outcome, current action, material boundary, and receiving route; Git history, linked PRs, checks, and release records preserve their own history. Remove superseded progress narration from the body. A bounded comment earns its place when a reviewer needs a distinct decision or discussion; a routine status update can remain in its existing owner.

Repeating platform metadata or prohibited counts in these bodies is prohibited. Remove duplicate prose at its owner instead of creating recurring string searches, synchronization tasks, or validation gates to maintain the duplicate. An existing executable contract retains its own authority; a prose cleanup alone does not justify a new checker.

### Rule: Structure follows reader questions

Introduce a descriptive subheading when a reader can usefully enter, locate, or return to a distinct task, topic, decision, or evidence boundary. Group related material under it and nest headings in order. Keep an uninterrupted explanation together when splitting would hide its argument. A table supports parallel lookup or comparison; a diagram supports relationships or flow when its labels and a text route retain the same essential meaning. Preserve existing links and anchors when reorganizing.

### Rule: Anticipated utility remains a judgment

Consider the reader's likely next question, consequence of omission, navigation and maintenance costs, and uncertainty when choosing detail or a new section. Preserve required scope and consequential boundaries regardless of expected frequency. Treat likelihood as qualitative unless a defined event, relevant observations, assumptions, and a fitting model warrant a numerical forecast. A predicted benefit remains a hypothesis until observed in the receiving task.

### Rule: Routes carry their own meaning

An entry states purpose, a useful starting action, and descriptive links to deeper owners. A linked guide names its task, prerequisites, evidence boundary, and return. Preserve established entry anchors or supply an intentional compatibility route when detail moves. Prefer a stable heading or document link over a fragment derived from a mutable count; preserve existing inbound fragments when changing an owner. Keep the next action reachable without requiring the reader to reconstruct the document's history. When separately reviewed edits share a publication or digest-bound manifest, exercise their composed receiving artifact as well as the individual routes; release authority remains with its named owner.

### Rule: Consequential context stays reachable

Keep prerequisites, units, authority, recovery, uncertainty, and compatibility beside the decisions they change. Route mutable status to its living owner. A changelog earns its place when a reader needs an ordered account of released changes; a current reference owns present behavior, and a decision record owns rationale.

### Rule: Evidence follows the receiving task

Inspect source and authoritative records before compressing a claim. Exercise links, commands, examples, and recovery as appropriate, including whether a command produces its stated boundary and result. A link check establishes navigation; a reader's completed task can establish whether the route and wording support use. Name the remaining evidence boundary.

## Operating sequence

1. Identify the reader, task, expected knowledge, and decision-changing context.
2. Locate source authority, existing routes, and current status.
3. Select the smallest complete form and lead with the first useful action.
4. Place supporting detail with its owner and make the route back legible.
5. Review for accurate agency, negation-aware language, claim strength, and repetition; preserve useful work and repair the smallest mismatched layer.
6. Exercise the receiving path and record the observation and its scope.

## Representative scenarios

### Scenario: A first-time reader needs a preview

- Given a README contains a working server command beneath extensive release history
- When its orientation is revised
- Then the reader can find the command, working directory, and resulting URL near the start
- And the release history remains reachable through its authoritative owner.

### Scenario: A pull-request template serves different changes

- Given a template supports both small documentation changes and material contract changes
- When its prompts are revised
- Then shared prompts request the outcome, fitting evidence, its limit, and the reviewer’s next decision
- And domain-specific prompts remain explicit when their triggering conditions apply
- And a contributor can explain an inapplicable field without inventing evidence.

### Scenario: A short status hides a recovery boundary

- Given a handoff describes a failed import and retains an unfinished draft
- When the handoff is condensed
- Then the accepted state, retained draft, and next recovery action remain explicit
- And the receiver can distinguish an observed outcome from an open question.

## Conditional context

Use [Writing for the Reader](../../../proportionate-writing-exemplars-bundle-v0.1/README.md) to select a profile and review worked examples. Load [Structure and collaboration routes](references/structure-and-collaboration.md) when selecting headings, tables, diagrams, PR discussion, or linked Issues. The [evidence notes](../../../proportionate-writing-exemplars-bundle-v0.1/evidence.md) distinguish platform guidance, practitioner advice, and local observations.

## Completion

The reader can find the next action, understand its consequence, and reach supporting sources. Each item in a declared comprehensive scope has its requested treatment or an explicit open status; open items remain unfinished work. Reader feedback, a missed boundary, or changed source can reopen the choice.
