# Code to Score on the Showcase

I kept the studio’s original instrumental audio with the pictures. The English captions describe the changes in timing and pitch. Each transcript also identifies the edit on screen.

| Comparison | Timing | What to check |
| --- | --- | --- |
| Tour | 16 seconds, poster at 3.5 seconds | The plucks catch up with the guitar before the melody, drum roll and arpeggio comparisons. |
| Deadline | 8 seconds, poster at 7.65 seconds | The second group of notes leaves the last beat open. The arrival times are simulated. |

Both exports use 1920 × 1080 frames at 40 fps with 48 kHz stereo. The two families use separate versioned paths. On December 14, 2026, the public route checks matched the movie, poster and English WebVTT digests. The player checks cover seeking and the change between takes. The Showcase page is awaiting publication. A physical iPhone check remains open.

## Five musical comparisons, December 15, 2026

Each film lasts 32 seconds. The cloud arrangement begins at 8 seconds and the local Qwen3 arrangement at 12. I kept the accompaniment and gain fixed across the two takes. At 16 seconds the full band returns. The comparison at 24 seconds adds the decisions from Qwen3 and Gemma 3 in Ollama to the picture. The original instrumental continues.

| Film | What to listen for | Integrated loudness (LUFS) | True peak (dBTP) |
| --- | --- | ---: | ---: |
| Slow glass | Both answers leave a single glass note at the end of each bar. | −14.1 | −3.4 |
| Night dye | The same rising keyboard line shifts from half-time to a kick on every beat. | −14.0 | −3.6 |
| Cirrus | Four guitar plucks become ten over two bars. | −14.1 | −3.4 |
| Slipstream | Eight falling plucks stay in place while the backbeat slows down. | −14.0 | −3.6 |
| Violet hour | The first response contains eight notes and the second contains two. | −14.0 | −3.6 |

The five MP4s use 1,280 × 720 frames at 24 fps and 48 kHz stereo. FFmpeg measured the decoded audio with its EBU R128 meter. Each WebP poster comes from the movie at 1 second, before the title slides aside. FFmpeg 9.0.2 decoded the frame. cwebp 1.6.0 encoded it at quality 92 with method 6, sharp YUV and metadata stripped.

The public R2 route checks matched the SHA-256 digests of all five movies, five posters and five English caption files. Each movie answered a byte-range request with 206, an out-of-range request with 416 and a conditional request with 304.

I used the local article at the site’s origin in headless Chromium and WebKit. Both browsers fetched the 15 public files and played each film muted at a 390-pixel viewport. I checked the active English cue after seeking into the sections at 8, 12 and 24 seconds, then expanded each seven-step transcript. Separate layout checks covered 320, 390, 768 and 1,440 pixels. The timing chart fit at every width. The owner will review the page before publication. Physical iPhone playback remains a separate check.

## Five engineering comparisons, December 15, 2026

I used the v0.4.0 studio for the screen captures. Each film pairs two four-second passages at 8 and 12 seconds. The score and captions follow the music. The timing of a screen edit in a film is independent of the time a model took to respond.

| Film | What changed | True peak (dBTP) |
| --- | --- | ---: |
| Split time | Both local routes returned the same glass part. The second pass adds a guitar written for the film. | −3.0 |
| Hold the line | The live checks returned 403 and 200. I used a simulated reply in Free Play to show the Echo choice and scored a 375 ms repeat. | −2.5 |
| Last gap | Ripple fills five gaps. Space uses one. A call that takes seven steps gives all three rules the same ending. | −3.3 |
| First pick | I played two Window Seat excerpts. The second has a pickup at 13.75 and 15.75 seconds. The index comparison uses a separate set of queries. | −3.7 |
| Crossfade | The browser played Llama’s Fake-out and Clef Flash’s Air from the saved evaluation. Both transitions lead into the same chord. | −2.3 |

The five 32-second masters use 1280 × 720 H.264 at 24 fps and 48 kHz stereo AAC. Each measured −14.0 LUFS integrated after encoding. The WebP posters come from the one-second frame. Each film has nine English music cues and a transcript that describes the picture and sound.

I verified the five movies, posters and caption files against the public route and checked range requests. A local copy of the article played the live files in Chromium and WebKit. Seeking to the passages at 8, 12 and 24 seconds activated the expected captions. I checked the 45 cues separately in both engines. The offline review also included the earlier seven films. Browser playback checks ran muted. The article awaits a separate release and a physical phone check.
