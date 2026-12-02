# Notes: tools shortlist (seed v1.0.0)

Read only: repos were read through the GitHub API on 2026-12-02. Nothing was cloned, installed or run. Check that each tool is still maintained before use: last release, open security advisories, licence.

| Tool | Repo | Licence | Activity seen |
|---|---|---|---|
| FFmpeg | https://github.com/FFmpeg/FFmpeg (a mirror of the project's own git) | LGPL 2.1+; GPL 2+ parts only when built with --enable-gpl | pushed 2026-12-02; no GitHub releases: read ffmpeg.org for the current version |
| auto-editor (cuts silence and still parts) | https://github.com/WyattBlue/auto-editor | Unlicense | release 31.11.0 (2026-11-28) |
| Shotcut (GUI editor) | https://github.com/mltframework/shotcut | GPL-3.0 | pushed 2026-12-01 |
| editly (videos from clips and titles) | https://github.com/mifi/editly | MIT | last push 2025-05-12: treat as not maintained |

- FACT: auto-editor cuts by audio level by default; `--margin` keeps padding around each cut (default 0.2 s); `--edit motion:threshold=0.02` cuts parts with under 2% motion (README).
- FACT: FFmpeg's LICENSE.md: GPL parts are off by default and are switched on only with `--enable-gpl`, which makes the build GPL.
- LESSON: a scripted edit is a draft: the user watches the result before anything is published.
