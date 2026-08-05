# Page media

Everything here is published to <https://mlaraibkhan.github.io/fragflow-releases/> with the
rest of `site/`.

## Already here

| File | What it is |
| --- | --- |
| `app-dashboard.png` | Dashboard screen |
| `app-matches.png` | Matches screen, with the detected moments |
| `app-videos.png` | Videos screen, mid-render |
| `app-settings.png` | Settings, dependency check |
| `walkthrough.mp4` | Captioned tour of the four screens |
| `walkthrough-poster.jpg` | First frame, used as the video poster |

The screenshots are of the real interface running against fixture data, so no real Steam
account, nickname or folder path appears on the page.

## Slots waiting for your footage

The Pacing section reserves a player for each timing mode. Render **the same round** three
times, once per mode, and drop the files in with these exact names:

| File | Timing mode |
| --- | --- |
| `pacing-cut.mp4` | Cut to kills |
| `pacing-full.mp4` | Full moment |
| `pacing-ramp.mp4` | Speed up the quiet bits (default) |

`app.js` asks for each file before it builds a player, so a slot with no file behind it
removes itself. Add one, all three, or none — the page holds together either way. H.264 in
an `.mp4` container plays everywhere; keep each one under a few megabytes so the page stays
quick.
