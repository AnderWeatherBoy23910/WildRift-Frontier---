# WILDRIFT 3.2.1 — Render deployment fix

This build removes the external `ws` npm dependency. The co-op WebSocket server is included in `server/WebSocketServer.mjs`, so a Render build no longer needs to download any runtime package from npm. The empty-dependency `package-lock.json` is committed for deterministic installation.

## Correct GitHub layout

The **contents** of this ZIP must be at the repository root. When you open the repository on GitHub, you should immediately see:

- `package.json`
- `package-lock.json`
- `server.mjs`
- `render.yaml`
- `.node-version`
- `public/`
- `server/`
- `data/`
- `scripts/`
- `tests/`

If you see only one folder named `WILDRIFT-FRONTIER-RENDER-FIX-3.2.1`, open it and move its **contents** to the repository root. Do not configure Render's Root Directory to a folder that is not the one containing `package.json`.

## Render service settings

- Service type: **Web Service** (not Static Site)
- Runtime: **Node**
- Root Directory: repository root / blank
- Build Command: `npm ci --ignore-scripts --no-audit --no-fund`
- Start Command: `npm start`
- Health Check Path: `/health`
- Node: `24.22.1` (pinned in `.node-version`)

The included `render.yaml` sets these values. If you are editing an existing Render service manually, check Settings → Build & Deploy and replace the commands with the values above. Then deploy the latest commit.

## How to check deployment

After Render says **Live**, open `https://YOUR-SERVICE.onrender.com/health`. You should see JSON similar to:

```json
{
  "ok": true,
  "game": "WILDRIFT FRONTIER FINAL EDITION 3.2.1",
  "rooms": 0
}
```

Then open the normal site URL. Use Host Shared World on one browser and Join World from another browser/device. Both must use the same public URL. The WebSocket endpoint is `/coop` and upgrades automatically to secure WebSocket on HTTPS.

## Notes

- This WebSocket transport implements the text JSON messages, ping/pong and close frames used by this game's browser client. It is included and tested in this package.
- Render free services can sleep when idle. That affects first-load time, not the build itself.
- This prototype holds active room state in memory and local snapshots; Render's ephemeral disk does not provide permanent shared-world saves.
