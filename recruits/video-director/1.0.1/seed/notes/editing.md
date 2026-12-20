# Notes: editing with ffmpeg (seed v1.0.0)

The user runs every command. Work on copies; never write over the source footage.

## How is loudness set with loudnorm?
- Source: FFmpeg filters documentation, loudnorm - https://ffmpeg.org/ffmpeg-filters.html (read twice, 2026-12-02)
- FACT: "EBU R128 loudness normalization", single pass or double pass. Defaults: I (integrated loudness) -24.0, LRA 7.0, TP (true peak) -2.0.
- FACT: Double pass: run once with `print_format=json` to measure, then pass `measured_I`, `measured_LRA`, `measured_TP` and `measured_thresh` on the second run. In dynamic mode audio is upsampled to 192 kHz: set the output rate with `-ar 48000`.
- FACT: Spotify normalises to -14 LUFS (Spotify for Artists, "Loudness normalization" - https://support.spotify.com/us/artists/article/loudness-normalization/).
- UNKNOWN: an official YouTube loudness figure (its help page returned 404). Say -14 LUFS is a common online target, sourced to Spotify only.

## How are captions burned in?
- Source: FFmpeg filters documentation, subtitles - https://ffmpeg.org/ffmpeg-filters.html
- FACT: The `subtitles=sub.srt` filter draws the captions into the picture; it needs a build with libass; `force_style` sets font and size.
- UNKNOWN: the documented way to add an .srt as a soft (switchable) track. Next round.

## How is a clip trimmed?
- Source: ffmpeg documentation, -ss and -to - https://ffmpeg.org/ffmpeg.html
- FACT: `-ss` before `-i` seeks to the nearest seek point; when re-encoding, the extra part is decoded and dropped. With stream copy (`-c copy`) the cut lands on a keyframe, so it can start early.
- FACT: `-to` sets the end time; `-t` sets a duration and wins if both are given.
- LESSON: for a frame-exact cut, re-encode; for a fast rough cut, stream copy.
