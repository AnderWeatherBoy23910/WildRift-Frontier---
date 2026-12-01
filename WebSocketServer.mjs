import { EventEmitter } from 'node:events';
import { createHash } from 'node:crypto';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const OPEN = 1;
const CLOSING = 2;
const CLOSED = 3;

/**
 * Small RFC 6455 server transport for this game's JSON-only co-op protocol.
 * It supports masked client text frames, continuation frames, ping/pong and close.
 * It deliberately avoids a third-party runtime dependency so Render can build
 * this project without reaching the npm registry.
 */
class WebSocketPeer extends EventEmitter {
  constructor(socket, maxPayload) {
    super();
    this.socket = socket;
    this.maxPayload = maxPayload;
    this.readyState = OPEN;
    this.isAlive = true;
    this.buffer = Buffer.alloc(0);
    this.fragments = [];
    this.fragmentBytes = 0;
    this.fragmentOpcode = 0;
    socket.on('data', chunk => this.#consume(chunk));
    socket.on('error', error => this.emit('error', error));
    socket.on('end', () => this.#finish());
    socket.on('close', () => this.#finish());
  }

  acceptInitial(data) { if (data?.length) this.#consume(data); }

  send(value) {
    if (this.readyState !== OPEN) return;
    const payload = Buffer.isBuffer(value) ? value : Buffer.from(String(value));
    this.#writeFrame(0x1, payload);
  }

  ping(data = Buffer.alloc(0)) {
    if (this.readyState !== OPEN) return;
    const payload = Buffer.isBuffer(data) ? data : Buffer.from(String(data));
    if (payload.length > 125) throw new RangeError('WebSocket ping payload exceeds 125 bytes.');
    this.#writeFrame(0x9, payload);
  }

  close(code = 1000, reason = '') {
    if (this.readyState >= CLOSING) return;
    this.readyState = CLOSING;
    const reasonBytes = Buffer.from(String(reason));
    const body = Buffer.alloc(Math.min(125, 2 + reasonBytes.length));
    body.writeUInt16BE(code, 0);
    reasonBytes.copy(body, 2, 0, body.length - 2);
    this.#writeFrame(0x8, body, () => this.socket.end());
    const forceClose = setTimeout(() => this.socket.destroy(), 1000);
    forceClose.unref?.();
  }

  terminate() {
    if (this.readyState === CLOSED) return;
    this.readyState = CLOSING;
    this.socket.destroy();
    this.#finish();
  }

  #writeFrame(opcode, payload, callback) {
    if (this.socket.destroyed) return;
    const length = payload.length;
    let header;
    if (length < 126) {
      header = Buffer.from([0x80 | opcode, length]);
    } else if (length <= 0xffff) {
      header = Buffer.alloc(4);
      header[0] = 0x80 | opcode;
      header[1] = 126;
      header.writeUInt16BE(length, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x80 | opcode;
      header[1] = 127;
      header.writeBigUInt64BE(BigInt(length), 2);
    }
    this.socket.write(Buffer.concat([header, payload]), callback);
  }

  #consume(chunk) {
    if (this.readyState === CLOSED) return;
    this.buffer = this.buffer.length ? Buffer.concat([this.buffer, chunk]) : chunk;
    while (this.buffer.length >= 2) {
      const first = this.buffer[0];
      const second = this.buffer[1];
      const fin = Boolean(first & 0x80);
      const opcode = first & 0x0f;
      const masked = Boolean(second & 0x80);
      let length = second & 0x7f;
      let offset = 2;
      if (length === 126) {
        if (this.buffer.length < 4) return;
        length = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (length === 127) {
        if (this.buffer.length < 10) return;
        const bigLength = this.buffer.readBigUInt64BE(2);
        if (bigLength > BigInt(this.maxPayload)) return this.#protocolError('Payload too large.');
        length = Number(bigLength);
        offset = 10;
      }
      if (!masked) return this.#protocolError('Client frames must be masked.');
      if (length > this.maxPayload) return this.#protocolError('Payload too large.');
      if (opcode >= 0x8 && (!fin || length > 125)) return this.#protocolError('Invalid control frame.');
      const frameLength = offset + 4 + length;
      if (this.buffer.length < frameLength) return;
      const mask = this.buffer.subarray(offset, offset + 4);
      const payload = Buffer.from(this.buffer.subarray(offset + 4, frameLength));
      for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
      this.buffer = this.buffer.subarray(frameLength);
      this.#handleFrame(opcode, fin, payload);
      if (this.readyState === CLOSED) return;
    }
  }

  #handleFrame(opcode, fin, payload) {
    if (opcode === 0x8) {
      if (this.readyState === OPEN) {
        this.readyState = CLOSING;
        this.#writeFrame(0x8, payload, () => this.socket.end());
      }
      this.#finish();
      return;
    }
    if (opcode === 0x9) {
      this.#writeFrame(0xA, payload);
      this.emit('ping', payload);
      return;
    }
    if (opcode === 0xA) { this.emit('pong', payload); return; }
    if (opcode === 0x1 || opcode === 0x2) {
      if (this.fragmentOpcode) return this.#protocolError('Unexpected new data frame.');
      if (fin) {
        if (opcode !== 0x1) return this.#protocolError('Only JSON text messages are supported.');
        this.emit('message', payload);
      } else {
        this.fragmentOpcode = opcode;
        this.fragments = [payload];
        this.fragmentBytes = payload.length;
      }
      return;
    }
    if (opcode === 0x0) {
      if (!this.fragmentOpcode) return this.#protocolError('Unexpected continuation frame.');
      this.fragmentBytes += payload.length;
      if (this.fragmentBytes > this.maxPayload) return this.#protocolError('Payload too large.');
      this.fragments.push(payload);
      if (fin) {
        const message = Buffer.concat(this.fragments, this.fragmentBytes);
        const messageOpcode = this.fragmentOpcode;
        this.fragments = [];
        this.fragmentBytes = 0;
        this.fragmentOpcode = 0;
        if (messageOpcode !== 0x1) return this.#protocolError('Only JSON text messages are supported.');
        this.emit('message', message);
      }
      return;
    }
    this.#protocolError('Unsupported frame opcode.');
  }

  #protocolError(reason) {
    if (this.readyState === OPEN) this.close(1002, reason);
    this.socket.destroy();
    this.#finish();
  }

  #finish() {
    if (this.readyState === CLOSED) return;
    this.readyState = CLOSED;
    this.emit('close');
  }
}

export class WebSocketServer extends EventEmitter {
  constructor({ noServer = true, maxPayload = 40 * 1024 } = {}) {
    super();
    if (!noServer) throw new Error('This embedded WebSocket server requires noServer mode.');
    this.maxPayload = maxPayload;
    this.clients = new Set();
  }

  handleUpgrade(request, socket, head, callback) {
    const key = request.headers['sec-websocket-key'];
    const version = request.headers['sec-websocket-version'];
    const upgrade = String(request.headers.upgrade || '').toLowerCase();
    const connection = String(request.headers.connection || '').toLowerCase().split(',').map(x => x.trim());
    if (upgrade !== 'websocket' || !connection.includes('upgrade') || version !== '13' || typeof key !== 'string') {
      socket.write('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }
    const accept = createHash('sha1').update(key + GUID).digest('base64');
    socket.write([
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${accept}`,
      '\r\n'
    ].join('\r\n'));
    const peer = new WebSocketPeer(socket, this.maxPayload);
    this.clients.add(peer);
    peer.once('close', () => this.clients.delete(peer));
    callback(peer, request);
    if (head?.length) peer.acceptInitial(head);
    return peer;
  }
}
