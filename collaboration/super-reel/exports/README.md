# Review cuts

| Film | Duration | Portrait | Widescreen |
| --- | --- | --- | --- |
| Social | 0:30 | [Play 4:5](https://vik.guru/v1-cdn/video/super-reel-social-portrait/v0.1.0/movie.mp4) | [Play 16:9](https://vik.guru/v1-cdn/video/super-reel-social-desktop/v0.1.0/movie.mp4) |
| Encore | 2:40 | [Play 4:5](https://vik.guru/v1-cdn/video/super-reel-encore-portrait/v0.1.0/movie.mp4) | [Play 16:9](https://vik.guru/v1-cdn/video/super-reel-encore-desktop/v0.1.1/movie.mp4) |
| First review cut | 1:52 | | [Play 16:9](https://vik.guru/v1-cdn/video/super-reel-long/v0.1.0/movie.mp4) |

[Dimensions, duration and SHA-256 for each film](review.json) · [Opening poster](super-reel-poster.jpg)

## About player

The [About poster](../../../context-canvas-project-surface/img/media/super-reel-encore-plate.webp) shows the full plate at frame zero of desktop Encore. Verify the movie against [review.json](review.json), then extract the first video frame with FFmpeg and encode the 1920×1080 WebP with `cwebp -q 94 -m 6 -sharp_yuv -metadata none`. Compare the result with the [publication manifest](../../../planning/media-publication/video-publication-manifest.v0.1.json).

Run `npm run test:about-media-browser` at the repository root to check the local poster, muted controls, English music cues and GIF fallback. Visitors choose when to play the film and when to hear the score.

## Desktop Encore v0.1.1

The About cut replaces two enlarged plate views in the [original desktop export](https://vik.guru/v1-cdn/video/super-reel-encore-desktop/v0.1.0/movie.mp4). The portrait and Social editions retain their own framing. The original desktop SHA-256 is `b43d55ab2cbb77c9c27b7ed6c2efb76e55c63d256a99f0e3d9f6a741325932b0`. The [review list](review.json) records the delivered revision.

| Desktop frames at 30 fps, end exclusive | Interaction | Capture at 1600 × 900 CSS pixels |
| --- | --- | --- |
| 1296–1392 | C3 opens at frame 1320 (0:44) | Start on Plate. Activate C3 at local frame 24. Capture 96 frames from x 380, y 136. |
| 3601–3702 | B4 opens in Light one frame after the 2:00 downbeat, then High contrast and Dark | Replay [spring-themes](../scripts/capture-life-encore.mjs) from frames 25–125 inclusive. Keep x 380. Set y to `round(218 - 82 × ease((i - 24) / 32))` using the capture clock and source frame index. |

To recreate the shots, use the Life Sciences sample revision in [render inputs](../edit/render-inputs.json). Run the browser at 2.5 device pixels per CSS pixel. Advance JavaScript and Web Animations together at 30 fps. Capture each 960 × 540 CSS pixel region as a 2400 × 1350 PNG. Downsample once with Lanczos to 1920 × 1080, square pixels, BT.709, limited range and yuv420p. Encode each silent shot with libx264, preset fast, CRF 17, three threads and a 30000 video timescale.

Use a scratch directory for assembly. Split the original video at the four keyframe boundaries above. Match the H.264 configuration across all five parts before concatenating with stream copy. Map the original AAC stream and metadata once, then move the MP4 index to the front with `+faststart`. Check decoded frame hashes against the original and compare AAC packet timestamps and hashes. The accepted edit changes 197 of 4800 frames and preserves all 7501 audio packets. Review both joins and the return to mobile at 2:38.5 before selecting a new version.

## Review timing

In Social, B4 opens on the drum hit at **0:20**. At **0:23.2** the cube changes after a question is selected in All areas. At **0:24.7** the axes swap. The complete turn starts at **0:26.2**.

In Encore, check the failure-label comparison at **0:25**, the PODA connections at **0:32**, and the Corridor record at **1:22**. The drums return with plate history at **0:44** and **2:00**. The final resize starts at **2:38.5**. The history folds into the flat mobile 3D plate.
