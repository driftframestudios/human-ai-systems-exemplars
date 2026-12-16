# Choose what the second reader gets

Ask whether the next caller should continue where the first stopped, read current data or reproduce an accepted result. The [verse lesson](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/audible-patterns/verses.py) makes those choices audible.

| Intent | Representation | Check |
| --- | --- | --- |
| Continue a stream | One iterator with a single owner | Read A with `next()`. The next read starts at C. |
| Read the latest input | A factory that opens or traverses the source anew | Change the ending from A to F. The second pass ends on F. |
| Repeat a bounded take | Save immutable values before the first pass | Edit the source. The saved ending stays A. |

## Try a fresh wrapper over the same input

```py
def verse(source):
    yield from source

line = list("ACDA")
source = iter(line)
assert "".join(verse(source)) == "ACDA"
assert "".join(verse(source)) == ""
take = tuple(verse(line))
line[-1] = "F"
assert "".join(verse(line)) == "ACDF"
assert "".join(take) == "ACDA"
```

The second generator still reads from the exhausted source. Follow the [iterator protocol](https://docs.python.org/3/library/stdtypes.html#iterator-types) through wrappers. For a reusable container, [give each traversal its own iterator](https://treyhunner.com/2018/06/how-to-make-an-iterator-in-python/). For a changing file or query, identify which revision the reader should open.

## Check what the receiver already did

Pair unequal inputs and inspect what reached the receiver before the error. [Strict zip](https://peps.python.org/pep-0618/) checks as the caller iterates. In [the duet](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/audible-patterns/README.md#why-did-the-duet-end-early), four notes reach the player before the fifth request raises `ValueError`. A test that checks only the exception misses those notes.

For a small finite batch that must pass the length check before delivery, build `tuple(zip(left, right, strict=True))` first. This stores each pair and consumes the inputs. Delivery itself can still fail partway through. For a stream, decide which partial deliveries the receiver can accept and where it can resume.

## Check the lifetime and cost

- A tuple retains one reference per item. Freeze the fields that must survive later edits. Mutable children stay shared. See [the mixer example](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/audible-patterns/README.md#who-muted-the-chorus).
- Cache a bounded result by the inputs that determine it. [Caching a generator function](https://docs.python.org/3/library/functools.html#functools.lru_cache) can hand the next caller the same spent generator.
- For overlapping readers, [tee](https://docs.python.org/3/library/itertools.html#itertools.tee) buffers the gap between the fastest and slowest reader. A slow reader can retain the whole stream. Test with one reader paused. Give concurrent threads separate sources or coordinate delivery through a queue. [Free-threaded CPython documents the risk of sharing iterators](https://docs.python.org/3/howto/free-threading-python.html#iterators).
- For an unbounded feed, choose a finite replay window or a durable checkpoint. Agree on a retention limit and what the consumer does when it falls behind.
