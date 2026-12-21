# UTSAVLY Original Cinematic Video Assets

This directory holds the 6 curated, seamless-looping commercial-film video scenes rendered behind the UTSAVLY homepage hero (`<CinematicVideoReel />` in `apps/web/src/components/CinematicVideoReel.tsx`).

> **Environment Note:** Antigravity does not currently have an AI video-generation tool in this workspace (only static image generation is available). Therefore, these `.mp4` / `.webm` files are not pre-generated here. Until the production AI-generated video files are placed at the paths below, `<CinematicVideoReel />` automatically renders each scene's high-resolution poster fallback (`apps/web/public/images/*`) with subtle slow-motion cinema framing and respects `prefers-reduced-motion`.

## Expected Local Video Files

| #   | Scene                                | Primary MP4 (`1080p`, H.264, no audio)      | Optional WebM (VP9)                          | Poster Fallback                 |
| --- | ------------------------------------ | ------------------------------------------- | -------------------------------------------- | ------------------------------- |
| 1   | Luxury Weddings & Grand Celebrations | `public/videos/scene-luxury-wedding.mp4`    | `public/videos/scene-luxury-wedding.webm`    | `/images/hero-celebration.jpg`  |
| 2   | Concerts & Music Festivals           | `public/videos/scene-concert-festival.mp4`  | `public/videos/scene-concert-festival.webm`  | `/images/celebrity-stage.jpg`   |
| 3   | Corporate Events & Conferences       | `public/videos/scene-corporate-gala.mp4`    | `public/videos/scene-corporate-gala.webm`    | `/images/corporate-gala.jpg`    |
| 4   | Cultural Celebrations & Festivals    | `public/videos/scene-cultural-festival.mp4` | `public/videos/scene-cultural-festival.webm` | `/images/cultural-festival.jpg` |
| 5   | Luxury Private Parties               | `public/videos/scene-private-soiree.mp4`    | `public/videos/scene-private-soiree.webm`    | `/images/private-soiree.jpg`    |
| 6   | Luxury Venues & Special Experiences  | `public/videos/scene-luxury-venue.mp4`      | `public/videos/scene-luxury-venue.webm`      | `/images/decor-mandap.jpg`      |

## Encoding & Loop Guidelines

- **Duration:** 6–10 seconds per clip, seamless ping-pong or matched first/last frame loop.
- **Specs:** `1920x1080` (desktop) / `1280x720` mobile-friendly bitrate (`<= 4 MB` per clip, `-an` strip audio track, `-movflags +faststart`).
- **Behavior:** Muted, `autoPlay`, `loop`, `playsInline`, no browser playback controls, crossfaded automatically by `<CinematicVideoReel />`.
