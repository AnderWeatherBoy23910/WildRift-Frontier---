import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReadStream, existsSync } from 'node:fs';
import { WebSocketServer } from './server/WebSocketServer.mjs';
import { RoomManager } from './server/RoomManager.mjs';
import { FreeAnimalModelResolver } from './server/FreeAnimalModelResolver.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary'
};
const manager = new RoomManager(path.join(ROOT, 'server', 'data', 'rooms'));
const modelResolver = new FreeAnimalModelResolver();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/health') {
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify({ ok: true, game: 'WILDRIFT FRONTIER FINAL EDITION 3.2.1', rooms: manager.rooms.size }));
      return;
    }
    if (url.pathname === '/api/models/animal') {
      const id = url.searchParams.get('id') || '';
      if (!/^[a-z0-9_]{2,80}$/i.test(id)) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'A valid animal species id is required.' }));
        return;
      }
      const model = await modelResolver.resolve(id);
      if (!model) {
        res.writeHead(404, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unknown species id.' }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' });
      res.end(JSON.stringify(model));
      return;
    }

    const target = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.resolve(PUBLIC, `.${target}`);
    if (!file.startsWith(PUBLIC + path.sep) && file !== path.join(PUBLIC, 'index.html')) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    if (!existsSync(file)) { res.writeHead(404); res.end('Not found'); return; }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
    });
    createReadStream(file).pipe(res);
  } catch (error) {
    console.error('HTTP request failed:', error);
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error.' }));
  }
});

const wss = new WebSocketServer({ noServer: true, maxPayload: 40 * 1024 });
server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (url.pathname !== '/coop') { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
});
wss.on('connection', ws => manager.attach(ws));
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false; ws.ping();
  }
}, 25000).unref();
server.listen(PORT, '0.0.0.0', () => console.log(`WILDRIFT FRONTIER 3.2.1 running at http://localhost:${PORT} · co-op WebSocket /coop`));
