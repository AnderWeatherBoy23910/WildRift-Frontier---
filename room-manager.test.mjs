import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {RoomManager} from '../server/RoomManager.mjs';

class MockSocket extends EventEmitter{
  constructor(){super();this.readyState=1;this.sent=[];}
  send(raw){this.sent.push(JSON.parse(raw));}
  ping(){}
  close(){this.readyState=3;this.emit('close');}
  latest(type){return [...this.sent].reverse().find(m=>m.type===type)}
}
const send=(ws,message)=>ws.emit('message',Buffer.from(JSON.stringify(message)));

test('four-player rooms share wildlife and clock state, and migrate host on disconnect',async t=>{
  const store=await mkdtemp(path.join(os.tmpdir(),'wildrift-room-'));
  t.after(()=>rm(store,{recursive:true,force:true}));
  const manager=new RoomManager(store);
  const sockets=Array.from({length:5},()=>new MockSocket());
  sockets.forEach(ws=>manager.attach(ws));
  send(sockets[0],{type:'room:create',name:'Host',region:'North America',seed:77});
  const joined=sockets[0].latest('room:joined');
  assert.ok(joined?.room);
  for(let i=1;i<4;i++)send(sockets[i],{type:'room:join',name:`Guest${i}`,code:joined.room});
  assert.equal(manager.rooms.get(joined.room).players.size,4);
  send(sockets[4],{type:'room:join',name:'Extra',code:joined.room});
  assert.match(sockets[4].latest('room:error').message,/four hunters/i);

  send(sockets[0],{type:'wildlife:state',animals:[{id:'deer-1',species:'white_tailed_deer',region:'North America',x:12,y:0,z:34,health:100,state:'GRAZE'}]});
  assert.equal(sockets[1].latest('wildlife:state').animals[0].id,'deer-1');
  send(sockets[1],{type:'player:state',player:{x:25,z:42,yaw:1.2,health:87,moving:true}});
  assert.equal(sockets[0].latest('player:update').player.x,25);
  send(sockets[1],{type:'chat',text:'Watch the ridge'});
  assert.equal(sockets[0].latest('chat').text,'Watch the ridge');
  send(sockets[1],{type:'world:place',object:{id:'deploy-camera-abc123',type:'trailCamera',x:30,z:50,y:8}});
  assert.equal(sockets[0].latest('world:placed').object.id,'deploy-camera-abc123');
  assert.equal(manager.rooms.get(joined.room).placements.length,1);
  send(sockets[1],{type:'wildlife:hit',animalId:'deer-1',amount:70});
  assert.equal(sockets[0].latest('wildlife:hit-request').animalId,'deer-1');
  send(sockets[0],{type:'world:clock',hour:13.5,day:4});
  assert.equal(sockets[1].latest('world:clock').hour,13.5);
  assert.equal(manager.rooms.get(joined.room).worldHour,13.5);

  const previousHost=manager.rooms.get(joined.room).hostId;
  sockets[0].close();
  const room=manager.rooms.get(joined.room);
  assert.notEqual(room.hostId,previousHost);
  assert.equal(room.players.size,3);
  assert.equal(sockets[1].latest('room:host-changed').playerId,room.hostId);
});
