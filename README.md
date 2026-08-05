# fragflow — downloads

**[Download fragflow for Windows →](https://mlaraibkhan.github.io/fragflow-releases/)**

fragflow turns your Counter-Strike 2 demos into highlight videos. Point it at the folder
your demos land in and it finds the aces, clutches and multi-kills on its own, then
renders them using the copy of CS2 you already own — so the headshot pings and body hits
are the real thing rather than an approximation.

Free, local, no subscription. Your demos and your renders never leave your machine.

## What is in this repository

Only the built Windows installer and the download page. **This is not where fragflow's
source lives** — the source is in a separate private repository.

That split exists for a practical reason: the in-app updater runs unauthenticated on
your machine, so it has to be able to read the release feed. A token that could read a
private repository would have to ship inside the app, where anyone could extract it.

The **Source code (zip)** and **Source code (tar.gz)** files attached to every release
are generated automatically by GitHub and cannot be turned off. They contain only this
README and the licence.

## Installing

Download the installer from the page above and run it.

Windows will show a **"Windows protected your PC"** warning on first run, because the
installer is not code-signed yet. Choose **More info → Run anyway**. Nothing is wrong;
a signing certificate is simply something this project does not have yet.

Once installed, fragflow updates itself in the background and asks before restarting,
so a render is never cut short without warning.

## Requirements

To find your moments: Windows, and your demos in a folder. Nothing else — the demo
parser ships inside the app.

To render video: CS2 installed through Steam, a GPU, and
[CS Demo Manager](https://cs-demo-manager.com/), which brings HLAE and FFmpeg with it.

## Licence

MIT. Third-party notices for everything bundled in the app are installed alongside it as
`THIRD-PARTY-NOTICES.md`.

Not affiliated with Valve. Counter-Strike is a trademark of Valve Corporation.
