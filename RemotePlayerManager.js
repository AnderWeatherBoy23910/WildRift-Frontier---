import * as THREE from 'three';import {PlayerAvatar} from '../entities/PlayerAvatar.js';
export class RemotePlayerManager{
 constructor(scene,library,events){this.scene=scene;this.world=null;this.avatarFactory=new PlayerAvatar(scene,library);this.players=new Map();this.targets=new Map();this.pending=new Set();this.generation=0;this.offUpdate=events.on('player:update',p=>this.upsert(p));this.offLeft=events.on('player:left',id=>this.remove(id));}
 async upsert(p){if(!p?.id)return;this.targets.set(p.id,{x:p.x,z:p.z,yaw:p.yaw,moving:!!p.moving,crouched:!!p.crouched,health:p.health,name:p.name});if(this.players.has(p.id)||this.pending.has(p.id))return;this.pending.add(p.id);const generation=this.generation;let v;try{v=await this.avatarFactory.create(p.id,p.avatar==='female'?'hunterFemale':'hunterMale')}catch(e){this.pending.delete(p.id);return}this.pending.delete(p.id);if(generation!==this.generation||!this.targets.has(p.id)){if(v?.root)this.scene.remove(v.root);return}this.players.set(p.id,v);}
 clear(){this.generation++;for(const id of [...this.players.keys()])this.remove(id);this.targets.clear();this.pending.clear()}
 dispose(){this.clear();this.offUpdate?.();this.offLeft?.()}
 remove(id){const v=this.players.get(id);if(v){this.scene.remove(v.root);this.players.delete(id)}this.targets.delete(id)}
 update(dt){for(const [id,v] of this.players){const t=this.targets.get(id);if(!t)continue;const ground=this.world?.terrain?.heightAt(t.x,t.z)||0;v.position.lerp(new THREE.Vector3(t.x,ground,t.z),Math.min(1,dt*10));v.root.position.copy(v.position);v.yaw+=(t.yaw-v.yaw)*Math.min(1,dt*8);v.root.rotation.y=v.yaw;this.avatarFactory.update(v,dt,t.moving)}}
 loadSnapshot(players=[]){for(const p of players)this.upsert(p)}
}
