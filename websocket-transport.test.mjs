import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { WebSocketServer } from '../server/WebSocketServer.mjs';

function maskedFrame(opcode, text = '') {
  const payload = Buffer.from(text);
  const mask = randomBytes(4);
  let header;
  if (payload.length < 126) header = Buffer.from([0x80 | opcode, 0x80 | payload.length]);
  else { header = Buffer.alloc(4); header[0] = 0x80 | opcode; header[1] = 0x80 | 126; header.writeUInt16BE(payload.length, 2); }
  const body = Buffer.from(payload);
  for (let i = 0; i < body.length; i++) body[i] ^= mask[i & 3];
  return Buffer.concat([header, mask, body]);
}

function waitFor(predicate, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const poll = () => {
      try { const value = predicate(); if (value) return resolve(value); }
      catch (error) { return reject(error); }
      if (Date.now() - start > timeoutMs) return reject(new Error('Timed out waiting for WebSocket frame.'));
      setTimeout(poll, 10);
    };
    poll();
  });
}

test('embedded WebSocket transport completes handshake, text messaging and ping/pong', async t => {
  const httpServer = http.createServer();
  const wss = new WebSocketServer({ noServer: true, maxPayload: 40960 });
  let pongSeen = false;
  httpServer.on('upgrade', (req, socket, head) => {
    if (new URL(req.url, 'http://localhost').pathname !== '/coop') return socket.destroy();
    wss.handleUpgrade(req, socket, head, peer => {
      peer.on('message', data => peer.send(`echo:${data.toString()}`));
      peer.on('pong', () => { pongSeen = true; });
      peer.ping('probe');
    });
  });
  await new Promise(resolve => httpServer.listen(0, '127.0.0.1', resolve));
  t.after(() => { for (const peer of wss.clients) peer.terminate(); httpServer.close(); });
  const port = httpServer.address().port;
  const socket = net.createConnection({ host: '127.0.0.1', port });
  t.after(() => socket.destroy());
  await new Promise((resolve, reject) => { socket.once('connect', resolve); socket.once('error', reject); });
  const key = randomBytes(16).toString('base64');
  socket.write([
    'GET /coop HTTP/1.1',
    `Host: 127.0.0.1:${port}`,
    'Upgrade: websocket',
    'Connection: Upgrade',
    `Sec-WebSocket-Key: ${key}`,
    'Sec-WebSocket-Version: 13',
    '\r\n'
  ].join('\r\n'));
  let received = Buffer.alloc(0);
  socket.on('data', chunk => { received = Buffer.concat([received, chunk]); });
  await waitFor(() => received.includes(Buffer.from('101 Switching Protocols')));
  assert.match(received.toString('latin1'), /Sec-WebSocket-Accept:/);
  await waitFor(() => received.includes(Buffer.from('probe')));
  socket.write(maskedFrame(0xA, 'probe'));
  await waitFor(() => pongSeen);
  socket.write(maskedFrame(0x1, 'hello-world'));
  await waitFor(() => received.includes(Buffer.from('echo:hello-world')));
  assert.ok(received.includes(Buffer.from('echo:hello-world')));
});
