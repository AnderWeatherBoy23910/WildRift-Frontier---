# WILDRIFT FRONTIER — Render Fixed Edition 3.2.1

A connected-world hunting and survival prototype with ten geographic regions, species-specific habitat rules, equipment placement, wildlife detection, hardcore survival meters, vehicles and four-player online co-op.

## What this build contains

- One continuous world coordinate system with ten land regions connected by ocean crossings.
- A roster of 182 animal species, each assigned a continent and permitted biomes.
- Wildlife routines for grazing, resting, alerting, fleeing, stalking and defending. Animals react to sight, movement noise, scent direction, close threats and nearby herd alarms.
- A free-model registry for animals, player/NPC characters, vegetation, vehicles, camp objects, weapons and survival gear.
- Host/join co-op rooms for up to four players, team chat, shared placements, harvest events, player state and host-authoritative wildlife snapshots.
- Survival meters for health, stamina, food, water, warmth and rest, plus day/night, weather and wind.
- Trail-camera interaction and detection logs, scoped aiming, binoculars, map waypoints, inventory and buildable field equipment.
- Keyboard, gamepad and touchscreen control paths.

## Important model truth

All model sources referenced by this project are intended to be free to use under **CC0 1.0** or **CC BY 4.0**. CC BY models require creator attribution; the credit is included in `CREDITS-AND-ASSETS.md`.

The animal registry assigns male and female GLB sources to all **182** species. In the static registry for this build:

- **57 species** have an exact species source assigned for both male and female slots.
- **58 male slots** and **57 female slots** are marked species-specific (some species are exact for only one sex).
- **125 species** still use a related-species visual fallback in at least one slot.
- **80 unique animal model URLs** are referenced.
- **172 assignments** are marked as animated sources and **10** as static sources, based on the source pack metadata.

These numbers are source assignments, not an assertion that 182 finished, photorealistic, individually animated animals are already included. When an animal uses a related model, the Wildlife Index marks that fact. The game also searches two public catalogues for exact-name CC0 models and verifies both the species title and licence before accepting a match. A dynamic search can find extra models, but it cannot guarantee that every one of the 182 species exists in those public libraries.

The actual GLB files are **not bundled in the ZIP**. They stream from their model hosts and require an internet connection. The resolver caches metadata in memory for 24 hours; the browser caches confirmed catalogue results during play. If a remote host is unavailable, the current assigned source or visible safety fallback remains in use. Static models can be positioned and moved by the game, but they do not gain real skeletal animation simply because the character moves.

Other registered categories include 20 player/NPC model variants, 23 vegetation models, 11 vehicle models, 22 field/camp props, 8 additional world props, 7 weapon/optic models, 11 survival-gear models and 15 future aquatic model sources. Some are adapted props rather than dedicated hunting-specific equipment (for example, the trail-camera housing and elevated blind). The fish models are registered for future gameplay and are not currently spawned as live fish.

## Run locally on Windows

1. Install Node.js 20 or newer from <https://nodejs.org/>.
2. Extract the ZIP into a normal folder; do not run it from inside the ZIP.
3. Double-click `START-WILDRIFT.bat`.
4. The first launch installs the `ws` server dependency, then starts the game.
5. Keep the black server window open while playing.

For a manual launch, open a terminal in the project folder and run:

```bash
npm install
npm start
```

Open <http://localhost:4173> if the browser does not open automatically. No `ws` package install is needed in this edition.

## Co-op and publishing

Choose **Host Shared World**, enter a name and create a room. Share the five-character room code. Friends must open the same public game URL and choose **Join World**. There are four player slots total. The server synchronizes room membership, player state, team chat, placements, harvest records, world clock and wildlife snapshots. It can promote another player to host when the host disconnects.

The server includes a small built-in RFC 6455 WebSocket transport (no runtime npm dependencies) for the four-player co-op foundation. It is **not** a large-scale MMO service or production anti-cheat. Room/player state is held in server memory with local snapshot files; a free cloud service with an ephemeral filesystem or a service restart can lose active room state. Use persistent storage/database infrastructure before promising persistent shared worlds.

### GitHub

Upload the contents of this project folder to the repository root so `package.json`, `server.mjs`, `render.yaml` and `public/` are directly at the top level. GitHub's web uploader has a per-upload file-count limit; if a later build has more than 100 files, split the upload into batches. Do not commit large GLB binaries as ordinary Git files. Keep a copy of the corresponding asset credits and license information.

### Render

The included `render.yaml` defines a Node Web Service using the free plan to avoid an unexpected paid Starter selection. The dashboard settings should be:

- Service type: **Web Service**
- Runtime: **Node**
- Root directory: repository root (leave blank in the Render dashboard; `render.yaml` sets `.`)
- Build command: `npm ci --ignore-scripts --no-audit --no-fund`
- Start command: `npm start`
- Node version: `24.22.1` (pinned in `.node-version`)
- Health check path: `/health`

The WebSocket endpoint is `/coop`; HTTPS pages use secure WebSockets. Render's free Web Services can spin down when idle and use an ephemeral filesystem. That is suitable for an inexpensive preview, not dependable persistent multiplayer. Check the plan and current pricing in Render before deploying; use persistent infrastructure for a serious public release.

## Controls

- WASD move; mouse look; Shift sprint; Ctrl crouch; Space jump.
- V switch first/third person; right mouse aim; left mouse fire; R reload; Z cycle zero.
- E interact, harvest, enter/exit vehicle or open a trail camera; I inventory; M world map; J journal.
- B binoculars; Q team ping; Enter team chat; P build menu; Esc pause.
- 1/2/3 quick-use water, food and medical supplies.
- Gamepad: left stick move, right stick look, A jump, B crouch, RT fire, RB/LT aim, X use, Y reload, LB camera, LS sprint, R3 binoculars, Start pause.
- Touch: left directional pad, drag to look, and on-screen run/jump/crouch/aim/fire/use/view controls.

## World limitations

The ten regions occupy a shared world coordinate system. The current prototype uses one global generated terrain mesh rather than production-grade terrain streaming or hand-authored AAA environments. Ocean crossings, terrain, weather and survival are playable systems but remain a prototype; vehicle handling and some prop interactions need further balancing. The game's visual quality is not equivalent to *theHunter: Call of the Wild*.

## Checks

Run:

```bash
npm test
npm run check
```

`npm test` exercises the animal roster, biome spawning, model accuracy/licence filtering and co-op room flow. `npm run check` syntax-checks JavaScript modules and verifies local imports and browser entry assets. Automated tests do not replace a full visual browser test or a live four-computer multiplayer test.


## Render deploy repair notes (3.2.1)

This edition removes the external `ws` package from the server. The game server now uses its included `server/WebSocketServer.mjs` transport, and `package.json` has no runtime dependencies. A `package-lock.json` is included so Render can run `npm ci` deterministically.

**Important GitHub layout:** the repository root must contain `package.json`, `package-lock.json`, `server.mjs`, `render.yaml`, `.node-version`, and the `public/`, `server/`, `data/`, `scripts/`, and `tests/` folders. Do not upload the enclosing `WILDRIFT-FRONTIER...` folder as a nested directory.

**Render dashboard:** create a Web Service (not a Static Site), set Root Directory to blank/repository root, Build Command to `npm ci --ignore-scripts --no-audit --no-fund`, Start Command to `npm start`, and Health Check Path to `/health`. The included `render.yaml` sets the same configuration.

The `/health` endpoint returns the app version and room count. The co-op WebSocket endpoint is `/coop`; it uses `wss://` automatically when the site is served over HTTPS.
