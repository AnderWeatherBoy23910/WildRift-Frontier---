# RIFTBREAK: WILD FRONTIER — Remastered

A 3D action-exploration prototype with real, rigged CC0 models and active combat.

## Combined gameplay
- Wildlife tracking and harvesting with a rigged roe deer
- A 42k-triangle CC0 motocross bike and long collapsing hex bridge
- A tiny hidden micro-relic in a cluttered scrapyard
- A generated research-facility maze with data chips and a stalker
- Animated alien enemies and a large Tyrannosaurus Rift Titan
- Outpost relays, rescue crew, ammo / med caches, sentry turret and armored vehicle
- First-person mouse-look plus third-person view; WebSocket squad presence

## Controls
WASD move/steer · mouse aim · left click fire · Q tracker pulse · E interact/loot/activate · B bike · Shift sprint/boost · Space jump bike · V camera · R heal · Escape releases mouse; click the game again to recapture.

## Code.ai Web Lab
Open `index.html`, use the Raw view, copy the full HTML document, and paste it into a blank HTML project. It uses CDN-loaded Three.js and remote CC0 GLB models, so the browser must be online.

## Render
Root directory: `riftbreak-remastered`
Build command: `npm install`
Start command: `npm start`
Runtime: Node. The server also exposes a WebSocket endpoint at `/multiplayer`.

## Model credits / licensing
The astronaut, roe deer, European beech, dirt bike, military guard tower, tracked infantry vehicle and sentry turret are CC0 models from Tevy. The alien, T-Rex, P90 and supporting buildings / props are Quaternius CC0 GLBs packaged by CodePawl. All model URLs and licenses are included in the HTML project. These are stylized real game assets, not photorealistic AAA models.
