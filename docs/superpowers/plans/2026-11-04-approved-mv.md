# 已确认角色完整MV Implementation Plan

> Execute inline using executing-plans. User explicitly authorized video generation after approving character05; do not add another proposal gate or automatically commit.

Goal: deliver a full-source approximately59s lyric-driven editable animated MV and phone-compatible MP4, retaining approved orange/pink block mascots.

Architecture: preserve existing still-storyboard art.js; add movie.js for continuous frame-based layered Canvas animation, approved character anatomy, causally moving props, camera and transient effects. Existing Remotion renderer drives deterministic PNG export; FFmpeg encodes H.264/yuv420p and copies the full original AAC without trimming or speed changes.

Spec: docs/knowledge/requests/2026-11-04-character-approved-make-video.md, full-redesign-and-study.md and full-v3/storyboard.md.

- [ ] Copy approved reference; implement continuous characters and18shot story in full-v3/src/movie.js, movie.html. Scene-table times are caption-based working ranges; never claim unverified word accuracy.
- [ ] Render key states and all cut neighborhoods with new tool; inspect actual PNGs and correct contacts, silhouette and pacing.
- [ ] Render all1416frames at24fps, retain complete AAC, export1280×720 H.264 yuv420p faststart MP4. No generic added sound effects, no TTS.
- [ ] Decode final MP4 fully; verify frame count, duration, phone-compatible stream metadata, original AAC packet hash, silence/black-frame signals and sampled joins. Listening and actual phone playback remain explicitly separate if unavailable.
- [ ] Deliver inline playable MP4 and editable source/review paths; update CURRENT with actual evidence and remaining limitations.
