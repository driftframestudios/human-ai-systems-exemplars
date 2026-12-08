# Structure and collaboration routes

Use this reference when a reader needs to find, compare, review, or continue
part of a longer artifact. The primary writing skill owns the final result;
these choices can be revisited independently as the reader or task changes.

## Choose a section boundary

1. Name the reader's distinct questions and the actions or decisions they serve.
2. Add a subheading where a reader may need to locate or revisit a coherent
   answer independently. State its subject or action in concrete words and use
   the next heading level. A long heading can remain useful; split the material
   when it actually contains separable jobs.
3. Keep prerequisites, results, caveats, and recovery beside the content they
   qualify. Preserve an existing fragment when moving or renaming a heading.
4. Scan the headings alone, then read through the section: the outline should
   predict its contents and the continuous argument should still make sense.

Check heading names against the whole document: duplicate generated fragments
can change suffixes for an existing inbound link even when its heading remains
in place. Keep a command with its prerequisites and evidence boundary, and
place new headings outside fenced examples and continuous numbered procedures.

Length and paragraph count can prompt inspection; neither dictates a split.
A short warning with a required decision can earn a heading, while a long
continuous proof can remain one section. Add a route to a separate guide when
it has a distinct task and can carry its own prerequisites and return path.

## Select a form

- **Prose** explains one idea or a causal argument; **steps** show ordered work.
- **Tables** fit parallel fields or comparisons; name their columns and keep
  cell content usable in reading order. `semantic-table-design` owns complex
  table semantics and detached-record questions.
- **Diagrams** fit a relationship, sequence, or boundary that is hard to follow
  in prose. Name the question and preserve the essential nodes, direction,
  conditions, and limitations in nearby text. Check the target renderer and a
  non-diagram route. GitHub supports Mermaid in Markdown; other receivers may
  differ. For quantitative plots, `data-visualization-foundations` owns the
  source, measures, and form contract. A simple relationship diagram needs no
  separate visualization skill when direct reasoning suffices.

## Choose a collaboration carrier

A PR body is the durable first review: state the problem, result, change
boundary, fitting evidence and limit, related work, and reviewer decision. An
inline review thread fits a resolvable question tied to a specific diff; a
conversation comment fits a bounded update or question across the change.
A decision or observation needed by later reviewers returns to the body or
its source owner. A comment can be resolved independently only when its own
receiver and completion are clear; a general PR comment is not a resolvable
inline thread.

A separate Issue earns its coordination cost when it has a distinct outcome,
owner or acceptance, decision, dependency, or release event. Link its relation
and retain enough context for each receiver. Keep tightly coupled steps inside
one Issue when separate tracking would obscure their shared result. GitHub
sub-issues can express a genuine parent/child relationship; ordinary links can
express other relationships. `issue-chain-stewardship` owns a changing sequence
of decision-bearing Issues. Authorization to write a document does not itself
supply permission to message people.

## Consider uncertain future utility

Ask what a reader may need later, what harm or delay an omission could cause,
and what a heading, extra explanation, or another carrier costs to navigate and
maintain. Compare plausible situations qualitatively and keep rare but
consequential requirements visible. Do not turn intuition into a percentage.
A quantitative prediction needs a named event and horizon, defensible data,
explicit assumptions and sensitivity, and a decision that would change with the
result. Missing or selected observations remain unknown; a forecast cannot waive
required checks or human authority. A small reader task or independent review
can test the selected structure before a stronger effectiveness claim is made.

[Evidence and transfer](../../../../proportionate-writing-exemplars-bundle-v0.1/evidence.md)
records the research and the limits of applying it here.
