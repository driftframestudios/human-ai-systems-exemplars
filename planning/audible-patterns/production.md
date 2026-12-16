# Direct a short code film

## Set the clock before moving the camera

[The current film](../../audible-patterns/render.py) schedules a complete take offline. Each cue has a scene, absolute step, local step and immutable phrase. The mixer reads its pitch. The camera reads the same index and extracts the actual function with `inspect.getsource`. Highlighting marks the operation being taught. A debugger view would need a record of which lines ran and when.

At 120 BPM the clock advances 12,000 stereo sample positions and six frames per eighth note. The first altered pitch is due at sample 852,000 and on zero-based frame 426. Check frame 425 for the last C♯ and frame 426 for the returning F♯. Decode a short window from the movie as well. The pitch takes a few cycles to hear. A waveform starting at zero can still have an onset at the scheduled sample.

For a different tempo, compute each sample boundary from absolute musical time. Choose the first frame at or after the onset if a highlight must never lead. For a deliberate camera pickup, record the lead separately. Keep source time, cut time, gesture and beat distinct. Start a retimed clip at its selected source offset and map the elapsed source interval through the playback rate. Keep the existing writer for integral samples per frame.

## Give the eye a place to land

- Start with one short function and one visible result. Hold the highlighted operation while the playhead moves. Keep the beat row stable and mark the selected voice by shape as well as color. Use a silent transcript to explain why a listener hears the difference.
- Pan to a caller when it changes the next note. Zoom toward the changed expression, then settle before the attack. At 120 BPM, try a 250 ms move with a half-beat hold. Let a long identifier wrap at a meaningful boundary or use a closer crop.
- Split the view for independent voices. Keep the same time scale in both panes. Stack them on a phone. Show a queue at capacity beside its waiting item, a chord beside its simultaneous attacks or an envelope beside its gate. Prefer a still change when movement competes with the code.
- For a reel, save the clean phrase, the contrasting take and the convergence point. Recheck the actual edit in both crops. A sound that lands inside a shot can survive a trim yet miss the action. The [Super Reel](../../collaboration/super-reel/README.md) shows how to check selected inputs and reuse a segment.

## Choose an output path

Keep Pillow and PyAV for repeatable films. Try a local code viewer when syntax spans, scrolling or an interactive diagram improve comprehension. Load the source once, wait for its fonts and visible scene, then seek to explicit frame times with Playwright. A browser screenshot is compressed image data. Decode it before sending raw pixels to a single FFmpeg encoder, or use an image pipe. Drain diagnostics, close the input, check the exit status and decode the result before replacing a take.

For a live experiment, schedule sound from an audio buffer clock. Prepare notes off the callback thread. A bounded visual channel can coalesce obsolete playhead positions while preserving edit events in order. Send revision, sequence number and target time. On reconnect, send the current snapshot. Measure drift with a shared marker. A WebSocket transports events. It cannot promise sample-accurate delivery. Start with a recorded timeline and add a live bridge only if improvisation improves the lesson.

## Let another player answer

Begin with a person suggesting a change to one track. Save an immutable starting phrase. Offer a typed move such as `transpose` with a target, semitone offset, base revision, operation ID and earliest bar. Validate the size, operation, pitch bounds, target and revision before allocating audio. Render the candidate separately. Let the editor accept it on a future boundary, reject it or restore the previous take.

An optional local model can propose the same data. Keep the trusted scheduler responsible for every operation. Model text stays data. Send the smallest musical context, with stable voice labels and explicit mood choices. Use recorded responses for tests. Compare live adapters only if people want improvisation. Measure cold start, warm response, valid suggestions, memory use and missed entries on the same phrase. At 120 BPM two bars in 4/4 allow four seconds **including** validation and scheduling. Keep the groove playing when a reply misses the cutoff.

Try a duplicated reply, an interrupted preview and a late reply after another edit. One accepted ID should produce a single change. An earlier revision should prompt a new comparison. A silent or offline agent should leave the manual lesson intact. Keep raw prompts, machine details and model files local.
