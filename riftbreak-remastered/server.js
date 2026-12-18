import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

const root = path.dirname(fileURLToPath(import.meta.url));
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server = http.createServer(async (req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const safe = path.normalize(pathname).replace(/^([.][.][/\\\\])+/, '').replace(/^[/\\\\]+/,'');
  const requested = safe || 'index.html';
  const file = path.resolve(root, requested);
  if (!file.startsWith(root + path.sep) && file !== path.join(root,'index.html')) { res.writeHead(403); res.end('Forbidden'); return; }
  try { const data = await readFile(file); res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data); }
  catch { try { const data=await readFile(path.join(root,'index.html'));res.writeHead(200,{'Content-Type':mime['.html']});res.end(data); } catch { res.writeHead(404);res.end('Not found'); } }
});
const wss = new WebSocketServer({noServer:true,perMessageDeflate:false});
const rooms = new Map();
function roomPlayers(room){return [...(rooms.get(room)?.values()||[])].map(p=>({id:p.id,name:p.name,color:p.color,x:p.x,y:p.y,z:p.z,yaw:p.yaw,bike:p.bike}));}
function broadcast(room){const payload=JSON.stringify({type:'players',players:roomPlayers(room)});for(const p of rooms.get(room)?.values()||[])if(p.ws.readyState===1)p.ws.send(payload);}
server.on('upgrade',(req,socket,head)=>{if(new URL(req.url,'http://localhost').pathname!=='/multiplayer'){socket.destroy();return;}wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));});
wss.on('connection',ws=>{
  let player=null;
  ws.on('message',raw=>{
    if(raw.length>2048)return;let d;try{d=JSON.parse(raw.toString());}catch{return;}
    if(d.type==='join'){
      const room=String(d.room||'FRONTIER').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10)||'FRONTIER';
      const id=String(d.id||Math.random().toString(36).slice(2));
      player={id,name:String(d.name||'RANGER').slice(0,14),color:Number(d.color)||0x69eaff,x:0,y:0,z:0,yaw:0,bike:false,ws};
      if(!rooms.has(room))rooms.set(room,new Map());rooms.get(room).set(id,player);player.room=room;broadcast(room);return;
    }
    if(d.type==='move'&&player){
      const n=v=>Number.isFinite(Number(v))?Math.max(-140,Math.min(140,Number(v))):0;
      player.x=n(d.x);player.y=n(d.y);player.z=n(d.z);player.yaw=n(d.yaw);player.bike=Boolean(d.bike);broadcast(player.room);
    }
  });
  ws.on('close',()=>{if(player){const r=rooms.get(player.room);r?.delete(player.id);if(r?.size===0)rooms.delete(player.room);else broadcast(player.room);}});
});
const port=Number(process.env.PORT)||10000;
server.listen(port,'0.0.0.0',()=>console.log('RIFTBREAK listening on '+port));
